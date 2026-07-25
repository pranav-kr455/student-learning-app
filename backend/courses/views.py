from rest_framework import views, viewsets, response, permissions, status
from django.db.models import Prefetch, Exists, OuterRef
from .models import Course, Enrollment, Material, MaterialCompletion
from .serializers import (
    CourseSerializer,
    CourseListSerializer,
    ModuleSerializer, 
    LiveSessionSerializer, 
    AssignmentSerializer
)


class IsFacultyOrAdmin(permissions.BasePermission):
    """
    Custom permission to allow staff members OR users with role='FACULTY' to manage courses.
    """
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        
        user_role = getattr(request.user, 'role', '')
        # Allow if user is Django staff/superuser OR has role equal to FACULTY
        return request.user.is_staff or str(user_role).upper() == 'FACULTY'


class CourseViewSet(viewsets.ModelViewSet):
    """
    CRUD endpoint for Courses.
    - Students (IsAuthenticated) have read-only access (GET).
    - Faculty/Admins (IsFacultyOrAdmin) can Create, Update, and Delete courses.
    """
    queryset = Course.objects.select_related('faculty').all()
    serializer_class = CourseSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsFacultyOrAdmin()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        # Automatically attach the authenticated faculty/admin user as instructor
        serializer.save(faculty=self.request.user)


class StudentCourseListView(views.APIView):
    """
    Returns courses for the authenticated user.
    - Faculty/Staff users see all courses.
    - Students see only their enrolled courses.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        user_role = getattr(user, 'role', '')

        # 1. Faculty/Admin View: Return all available courses
        if user.is_staff or str(user_role).upper() == 'FACULTY':
            courses = Course.objects.select_related('faculty').all()
            serializer = CourseListSerializer(courses, many=True, context={'request': request})
            return response.Response(serializer.data)

        # 2. Student View: Return only enrolled courses
        enrollments = Enrollment.objects.filter(student=user).select_related(
            'course', 'course__faculty', 'classroom'
        )
        
        courses = []
        for enrollment in enrollments:
            course = enrollment.course
            course.student_enrollment = enrollment  # Attach enrollment context
            courses.append(course)

        serializer = CourseListSerializer(courses, many=True, context={'request': request})
        return response.Response(serializer.data)


class CourseDetailView(views.APIView):
    """
    Returns full details for a single course including modules, study materials, 
    live sessions, and assignments with completion status.
    Prevents IDOR vulnerabilities by verifying student enrollment or staff access.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        user = request.user
        user_role = getattr(user, 'role', '')
        is_faculty = user.is_staff or str(user_role).upper() == 'FACULTY'

        # 1. Check Enrollment to prevent IDOR vulnerabilities (Skip enrollment check for Faculty)
        enrollment = None
        if not is_faculty:
            enrollment = Enrollment.objects.filter(student=user, course_id=pk).select_related('classroom').first()
            if not enrollment:
                return response.Response(
                    {"detail": "Course not found or access denied."}, 
                    status=status.HTTP_404_NOT_FOUND
                )

        # 2. Optimized Query Execution (Avoids N+1 Query Problem)
        completed_materials = MaterialCompletion.objects.filter(
            student=user, material=OuterRef('pk')
        )

        course = Course.objects.prefetch_related(
            Prefetch(
                'modules__materials',
                queryset=Material.objects.annotate(is_completed=Exists(completed_materials))
            ),
            'live_sessions',
            'assignments__submissions'
        ).select_related('faculty').filter(pk=pk).first()

        if not course:
            return response.Response(
                {"detail": "Course not found."}, 
                status=status.HTTP_404_NOT_FOUND
            )

        # 3. Assemble Response Object
        serializer_context = {'request': request}

        classroom_name = None
        if enrollment and enrollment.classroom:
            classroom_name = enrollment.classroom.name

        data = {
            "id": course.id,
            "code": course.code,
            "title": course.title,
            "description": course.description,
            "faculty": {
                "name": (
                    course.faculty.get_full_name() 
                    if course.faculty and course.faculty.get_full_name() 
                    else (course.faculty.username if course.faculty else "Unassigned")
                ),
                "email": course.faculty.email if course.faculty else None
            },
            "classroom": classroom_name,
            "modules": ModuleSerializer(course.modules.all(), many=True, context=serializer_context).data,
            "live_sessions": LiveSessionSerializer(course.live_sessions.all(), many=True, context=serializer_context).data,
            "assignments": AssignmentSerializer(course.assignments.all(), many=True, context=serializer_context).data,
        }

        return response.Response(data)


class ToggleMaterialCompletionView(views.APIView):
    """
    Idempotent endpoint to toggle completion state of a material for the current student.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, material_id):
        user = request.user
        user_role = getattr(user, 'role', '')

        # Ensure material exists and student is enrolled in the course
        try:
            material = Material.objects.select_related('module__course').get(pk=material_id)
        except Material.DoesNotExist:
            return response.Response(
                {"detail": "Material not found."}, 
                status=status.HTTP_404_NOT_FOUND
            )

        is_enrolled = Enrollment.objects.filter(student=user, course=material.module.course).exists()
        is_faculty = user.is_staff or str(user_role).upper() == 'FACULTY'

        if not is_enrolled and not is_faculty:
            return response.Response(
                {"detail": "Unauthorized to access this material."}, 
                status=status.HTTP_403_FORBIDDEN
            )

        # Idempotent toggle logic
        completion, created = MaterialCompletion.objects.get_or_create(student=user, material=material)
        
        if not created:
            completion.delete()
            is_completed = False
        else:
            is_completed = True

        return response.Response(
            {"material_id": material.id, "is_completed": is_completed}, 
            status=status.HTTP_200_OK
        )
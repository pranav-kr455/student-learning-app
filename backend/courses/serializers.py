from rest_framework import serializers
from django.utils import timezone
from .models import (
    User, Course, Enrollment, Module, Material, 
    LiveSession, Assignment, AssignmentSubmission
)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'role']


class CourseSerializer(serializers.ModelSerializer):
    """
    Serializer used by CourseViewSet for Faculty/Admin operations 
    (creating, reading, and updating courses via POST /api/courses-manage/).
    """
    faculty_name = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Course
        # Removed 'created_at' to prevent model field validation crash
        fields = ['id', 'code', 'title', 'description', 'faculty', 'faculty_name']
        read_only_fields = ['id', 'faculty']

    def get_faculty_name(self, obj):
        if obj.faculty and obj.faculty.get_full_name():
            return obj.faculty.get_full_name()
        elif obj.faculty:
            return obj.faculty.username
        return "Unassigned"


class MaterialSerializer(serializers.ModelSerializer):
    is_completed = serializers.BooleanField(read_only=True, default=False)

    class Meta:
        model = Material
        fields = ['id', 'title', 'file_type', 'url', 'is_completed']


class ModuleSerializer(serializers.ModelSerializer):
    materials = MaterialSerializer(many=True, read_only=True)

    class Meta:
        model = Module
        fields = ['id', 'title', 'order', 'materials']


class LiveSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = LiveSession
        fields = ['id', 'title', 'scheduled_at', 'meeting_link']


class AssignmentSerializer(serializers.ModelSerializer):
    status = serializers.SerializerMethodField()

    class Meta:
        model = Assignment
        fields = ['id', 'title', 'due_date', 'status']

    def get_status(self, obj):
        # Compute student-facing status label server-side (Requirement B2)
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return "PENDING"

        submission = obj.submissions.filter(student=request.user).first()
        if submission:
            return "GRADED" if submission.grade is not None else "SUBMITTED"
        
        if obj.due_date < timezone.now():
            return "OVERDUE"
        
        return "PENDING"


class CourseListSerializer(serializers.ModelSerializer):
    faculty_name = serializers.SerializerMethodField()
    classroom_name = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = ['id', 'code', 'title', 'description', 'faculty_name', 'classroom_name']

    def get_faculty_name(self, obj):
        if obj.faculty and obj.faculty.get_full_name():
            return obj.faculty.get_full_name()
        elif obj.faculty:
            return obj.faculty.username
        return "Unassigned"

    def get_classroom_name(self, obj):
        # Reads classroom name directly from the pre-filtered enrollment
        enrollment = getattr(obj, 'student_enrollment', None)
        if enrollment and enrollment.classroom:
            return enrollment.classroom.name
        return None
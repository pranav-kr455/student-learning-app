from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    CourseViewSet,
    StudentCourseListView, 
    CourseDetailView, 
    ToggleMaterialCompletionView
)

# Router for ViewSets (Faculty/Admin CRUD operations)
router = DefaultRouter()
router.register(r'courses-manage', CourseViewSet, basename='course-manage')

urlpatterns = [
    # JWT Authentication
    path('auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Student LMS Endpoints
    # GET /courses/ -> Lists courses based on role
    # POST /courses/ -> Handled by CourseViewSet for creating courses
    path('courses/', StudentCourseListView.as_view(), name='course-list'),
    path('courses/create/', CourseViewSet.as_view({'post': 'create'}), name='course-create'),
    path('courses/<int:pk>/', CourseDetailView.as_view(), name='course-detail'),
    path('materials/<int:material_id>/toggle/', ToggleMaterialCompletionView.as_view(), name='toggle-material'),

    # Router URLs (Keep for /courses-manage/)
    path('', include(router.urls)),
]
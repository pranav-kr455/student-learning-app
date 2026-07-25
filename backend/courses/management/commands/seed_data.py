from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from courses.models import (
    User, Course, Classroom, Enrollment, 
    Module, Material, LiveSession, Assignment, 
    AssignmentSubmission, MaterialCompletion
)

class Command(BaseCommand):
    help = "Seeds initial sample data for the LMS application including edge cases."

    def handle(self, *args, **options):
        self.stdout.write("Clearing existing data...")
        User.objects.all().delete()
        Course.objects.all().delete()
        Classroom.objects.all().delete()

        self.stdout.write("Creating Users...")
        # Create Demo Student & Faculty
        student_user = User.objects.create_user(
            username="student1",
            email="student@example.com",
            password="password123",
            first_name="Alex",
            last_name="Rivera",
            role=User.Role.STUDENT
        )

        faculty_user = User.objects.create_user(
            username="faculty1",
            email="faculty@example.com",
            password="password123",
            first_name="Dr. Sarah",
            last_name="Jenkins",
            role=User.Role.FACULTY,
            is_staff=True  # Grants staff permissions to manage and create courses
        )

        classroom_a = Classroom.objects.create(name="Section A - Morning")

        # -------------------------------------------------------------
        # Course 1: Fully Active Course (Standard Case)
        # -------------------------------------------------------------
        course1 = Course.objects.create(
            title="Full-Stack Web Development with Django & React",
            code="CS301",
            description="Master full-stack application development using Python, DRF, and modern React.",
            faculty=faculty_user
        )

        Enrollment.objects.create(
            student=student_user,
            course=course1,
            classroom=classroom_a
        )

        mod1 = Module.objects.create(course=course1, title="Module 1: Django Architecture & REST APIs", order=1)
        mat1 = Material.objects.create(module=mod1, title="DRF Serializers Cheatsheet", file_type="PDF", url="https://example.com/drf.pdf")
        mat2 = Material.objects.create(module=mod1, title="Building REST Endpoints Video", file_type="VIDEO", url="https://example.com/video1")

        mod2 = Module.objects.create(course=course1, title="Module 2: React State & React Query", order=2)
        mat3 = Material.objects.create(module=mod2, title="React Hooks Deep Dive", file_type="PDF", url="https://example.com/react.pdf")

        # Mark mat1 as completed by student
        MaterialCompletion.objects.create(student=student_user, material=mat1)

        LiveSession.objects.create(
            course=course1,
            title="Q&A & API Integration Review",
            scheduled_at=timezone.now() + timedelta(days=1),
            meeting_link="https://zoom.us/j/123456789"
        )

        assign1 = Assignment.objects.create(
            course=course1,
            title="Build a REST API with DRF",
            due_date=timezone.now() + timedelta(days=5)
        )
        # Student submitted this assignment
        AssignmentSubmission.objects.create(assignment=assign1, student=student_user)

        # -------------------------------------------------------------
        # Course 2: Edge Case 1 - Empty State (No Materials / Assignments)
        # -------------------------------------------------------------
        course2 = Course.objects.create(
            title="Introduction to Machine Learning",
            code="CS405",
            description="A comprehensive introduction to machine learning algorithms and data pipelines.",
            faculty=faculty_user
        )

        Enrollment.objects.create(
            student=student_user,
            course=course2,
            classroom=classroom_a
        )

        # -------------------------------------------------------------
        # Course 3: Edge Case 2 - Unassigned Classroom (Classroom is None)
        # -------------------------------------------------------------
        course3 = Course.objects.create(
            title="Database Systems & PostgreSQL Tuning",
            code="CS204",
            description="Learn relational model concepts, index optimization, and transaction handling.",
            faculty=faculty_user
        )

        Enrollment.objects.create(
            student=student_user,
            course=course3,
            classroom=None  # Enrolled, but classroom section is not assigned yet!
        )

        mod3_1 = Module.objects.create(course=course3, title="Module 1: Relational Algebra", order=1)
        Material.objects.create(module=mod3_1, title="DB Indexing Lecture Notes", file_type="PDF", url="https://example.com/db.pdf")

        self.stdout.write(self.style.SUCCESS("Database seeded successfully!"))
        self.stdout.write(self.style.SUCCESS("Demo Credentials -> Student: student1 | Faculty: faculty1 | Password: password123"))
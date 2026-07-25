# Approach & Architecture Decisions

## Track Chosen
**Full-Stack Track (Track A + Track B)**
- **Frontend:** React + Vite, Tailwind CSS, Axios, Context / Hooks
- **Backend:** Django, Django REST Framework (DRF), SimpleJWT, SQLite/PostgreSQL

## 1. Domain Modeling & Architecture
- **User Models:** Extended `AbstractUser` with a `Role` field (`STUDENT`, `FACULTY`) to enforce role-based permissions across APIs.
- **Hierarchical Content Structure:** `Course` ➔ `Module` ➔ `Material`.
- **Enrolment & Classrooms:** `Enrollment` bridges `User` and `Course` with an optional foreign key to `Classroom` to handle the unassigned classroom edge case seamlessly.
- **Completions & Submissions:** Decoupled student progress into `MaterialCompletion` and `AssignmentSubmission` tables for clean relational querying.

## 2. Key Decisions & Trade-Offs
- **Server-Derived Status:** Assignment and completion statuses are computed dynamically on the server rather than hardcoded in the database, avoiding stale state.
- **Role-Based Access Control:** Configured explicit viewsets (`IsFacultyOrAdmin` for course management, custom student querysets for read operations) to eliminate IDOR risks.
- **Optimistic UI Updates:** Material completions update immediately in the UI to give students an instant interactive experience.

## 3. What Was Left Out (Trade-offs)
- **Celery / Async Task Queues:** Notifications for new assignments or live classes were kept synchronous for simple local deployment.
- **File Uploads (AWS S3):** Used URL fields for study materials instead of heavy media file hosting.

## 4. Next Steps with More Time
- Implement WebSocket/Server-Sent Events for real-time live class notifications.
- Add full end-to-end testing with Playwright / Cypress for student flow validation.
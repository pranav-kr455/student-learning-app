# Full-Stack LMS — "My Courses" Application

A full-stack Learning Management System (LMS) built with React, Django REST Framework, and JWT authentication.

## 🚀 Live Demo & Track Info
- **Track:** Track A & B (Full-Stack)
- **Frontend Live URL:** https://student-learning-app-gamma.vercel.app
- **Backend API URL:** https://student-learning-api.onrender.com

### Test Credentials
| Role | Username | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Student** | `student1` | `password123` | Enrolled in courses, can track completion & assignments |
| **Faculty** | `faculty1` | `password123` | Can create new courses & manage content |

---

## 🛠 Local Setup Instructions

### 1. Backend Setup (Django / DRF)
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
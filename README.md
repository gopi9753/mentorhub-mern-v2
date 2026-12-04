# MentorHub – Full-Stack MERN Mentorship & Learning Management Platform (v2)

Complete 7-collection MERN architecture with **Admin, Mentor, and Student** dashboards inspired by modern SaaS learning & booking interfaces.

## 7 MongoDB Collections (`server/models/`)
1. `Users` — Admin, Mentor, and Student accounts (`role`, `specialty`, `experienceYears`, `streakDays`)
2. `Courses` — Course metadata (`title`, `category`, `level`, `mentorId`, `status`)
3. `Lessons` — Course modules and lessons (`courseId`, `title`, `duration`, `codeSnippet`, `keyTakeaway`)
4. `Enrollments` — Student course registrations and progress percentage (`studentId`, `courseId`, `progress`)
5. `Assignments` — Mentor-created tasks (`courseId`, `mentorId`, `title`, `dueDate`, `maxScore`)
6. `Submissions` — Student assignment submissions & mentor grading (`assignmentId`, `studentId`, `repoOrLink`, `notes`, `score`, `feedback`, `status`)
7. `Sessions` — Mentor-student 1-on-1 bookings (`studentId`, `mentorId`, `topic`, `date`, `timeSlot`, `status`)

## Exact REST API Endpoints (`server/routes/`)
- `POST /api/auth/register` — Register user (Admin / Mentor / Student)
- `POST /api/auth/login` — Login with email & password (plus `/api/auth/demo-login` for 1-click role switch)
- `GET /api/users/profile` — Get authenticated user profile & mentors directory
- `POST /api/courses` — Create course (`mentor` / `admin` only)
- `GET /api/courses` — Get courses (includes lessons, assignments, and enrollment status)
- `PUT /api/courses/:id` — Update course (`mentor` / `admin` only)
- `DELETE /api/courses/:id` — Delete course (`mentor` / `admin` only)
- `POST /api/courses/:id/enroll` — Student course enrollment
- `POST /api/courses/:id/lessons` — Add lesson to course (`mentor` / `admin` only)
- `POST /api/assignments` — Create assignment (`mentor` / `admin` only)
- `POST /api/submissions` — Submit assignment (`student`) & `PATCH /api/submissions/:id/grade` (`mentor`)
- `GET /api/dashboard` — Role-aware analytics & dashboard data (`admin`, `mentor`, `student`)
- `POST /api/sessions` — Book mentoring session & `PATCH /api/sessions/:id/status` (Accept / Reject)

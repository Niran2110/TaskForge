# TaskForge — Project Memory & Development Log

**Last Updated:** 24 November 2026  
**Project Status:** Backend completed and verified; React frontend not yet created.  
**Current Goal:** Complete frontend integration and deploy the full-stack application within 2 days.

---

## 1. Project Overview

- **Project Name:** TaskForge
- **Project Type:** Multi-tenant SaaS Project & Task Management System
- **Purpose:** An enterprise-style application where users can manage organizations, projects, tasks, assignments and task workflows.
- **GitHub Repository:** https://github.com/Niran2110/TaskForge.git
- **Local Project Directory:** `D:\Seven Mentor\taskforge`

### Development Environment

| Component | Technology |
|---|---|
| Operating System | Windows |
| Java IDE | Eclipse IDE |
| Code Editor | VS Code |
| Backend Language | Java 21 |
| Backend Framework | Spring Boot 3.5.16 |
| Build Tool | Maven |
| Database | PostgreSQL |
| Database Name | taskforge_db |
| Backend Port | 8080 |
| API Testing | Postman / Swagger UI |
| Version Control | Git and GitHub |

**Important URLs:**

- Backend: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui/index.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`

---

## 2. Development Instructions for Future Sessions

1. Continue from the latest completed milestone. Do not restart the backend.
2. Provide exact file paths and complete code for new or changed files.
3. Give commands and implementation instructions step by step.
4. Prioritize working functionality over lengthy explanations.
5. Do not modify working backend features unnecessarily.
6. Preserve authentication, authorization and organization-level tenant isolation.
7. Never invent API routes, request formats or database IDs. Inspect existing code or Swagger when necessary.
8. Test each feature before marking it complete.
9. Never expose database passwords, JWT secrets or access tokens.
10. Update this document whenever an important feature or development decision changes.

**User preference:** Implementation first, detailed learning later.

---

## 3. Backend Technology and Architecture

### Technology Stack

- Java 21
- Spring Boot 3.5.16
- Spring Web
- Spring Data JPA
- Hibernate
- Spring Security
- JWT authentication
- PostgreSQL
- Jakarta Bean Validation
- Maven
- JUnit 5
- Mockito
- Spring Boot Test
- Springdoc OpenAPI / Swagger

### Architecture

The application follows a layered architecture:

Controller → Service → Repository → Database

Main package:

`com.taskforge`

Important package responsibilities:

- `config` — application configuration
- `controller` — REST API endpoints
- `dto` — request and response objects
- `entity` — JPA entities
- `exception` — custom exceptions and global exception handling
- `repository` — database access
- `security` — authentication and JWT security
- `service` — business logic

---

## 4. Backend Features Completed

The following features have been implemented and tested during development.

### 4.1 Organization Management

- Organization creation
- Organization listing
- Organization retrieval
- Organization updating
- Organization deletion
- Organization membership management
- Organization roles

### 4.2 User Management and Authentication

- User entity and repository
- User registration
- User login
- Password hashing
- JWT generation and validation
- Authentication using Spring Security
- Protected API endpoints

### 4.3 Organization Membership and Authorization

Organization roles:

- OWNER
- ADMIN
- MEMBER

Implemented organization membership checks and role-based access restrictions.

Tenant isolation ensures users cannot access resources belonging to organizations they are not authorized to access.

### 4.4 Project Management

- Project creation
- Project listing
- Project retrieval by ID
- Project updating
- Project deletion
- Organization-project relationship
- Organization-specific project access
- Role-based project permissions
- Pagination and sorting

### 4.5 Task Management

- Task creation
- Task listing
- Task retrieval by ID
- Task updating
- Task deletion
- Task assignment
- Task filtering
- Pagination and sorting
- Organization-level task access
- Project-task relationship
- Assignee membership validation

### 4.6 Task Status Workflow

Implemented task status transitions:

| Current Status | Allowed Next Status |
|---|---|
| TODO | IN_PROGRESS |
| IN_PROGRESS | TODO, IN_REVIEW |
| IN_REVIEW | IN_PROGRESS, DONE |
| DONE | No transitions |

Additional behavior:

- Same-status updates are allowed as no-ops.
- Invalid status transitions are rejected.
- Status validation is applied to both the dedicated status-update endpoint and normal task updates.
- Task status updates are available through Swagger.

### 4.7 Task Assignment

Verified behavior:

- Assigning a task to a valid organization member succeeds.
- Assigning a task to a non-member is rejected.
- Cross-organization task assignments are prevented.

### 4.8 My Tasks

Implemented and verified:

`GET /api/tasks/my-tasks`

Expected behavior:

- Returns tasks assigned to the authenticated user.
- Restricts results to organizations the user can access.
- Returns an empty paginated response when no tasks are assigned.
- Supports pagination and sorting.

### 4.9 API Validation and Error Handling

- Request DTO validation
- Response DTOs
- Global exception handling
- Custom exceptions
- Appropriate HTTP error responses
- Invalid request handling

### 4.10 Pagination and Sorting

Paginated responses are returned for project/task listing endpoints.

Important: Paginated responses contain a page object with fields such as `content`, `pageable` and `totalElements`, not a plain JSON array.

### 4.11 Swagger Documentation

Swagger/OpenAPI is configured and available.

Swagger UI:

`http://localhost:8080/swagger-ui/index.html`

---

## 5. Automated Testing Status

The project has previously included:

- Service unit tests using JUnit 5 and Mockito.
- Security integration tests using Spring Boot Test and MockMvc.
- Authentication and authorization tests.
- Organization membership tests.
- Project and task tenant-isolation tests.
- Validation and invalid-assignment tests.

**Latest confirmed status:**

On 24 November 2026, after restoring the JDK 21 installation and completing the My Tasks implementation, the user confirmed that all tests pass.

Command used:

```powershell
.\mvnw.cmd clean test
```

The exact latest test count has not been reconfirmed.

Do not assume a new feature passes tests until the user verifies it.

---

## 6. Java Environment Configuration

The JDK 21 installation was accidentally deleted and subsequently reinstalled.

Current environment was restored successfully.

Required environment variable:

`JAVA_HOME`

It should point to the installed JDK 21 directory, without `\bin`.

PATH should contain:

```text
%JAVA_HOME%\bin
```

Verification commands:

```powershell
java -version
javac -version
echo $env:JAVA_HOME
```

The user confirmed the environment works and all Maven tests pass.

---

## 7. Security and Configuration

Environment variables used:

- `DB_PASSWORD`
- `JWT_SECRET`

Never commit actual credentials to GitHub.

The Eclipse run configuration and VS Code terminal may use different environment-variable configurations.

Before deployment, configure production database credentials and JWT secrets separately.

---

## 8. Current Frontend Status

**Frontend has NOT been created yet.**

The next step is to create the React application inside the TaskForge project directory.

### Planned Frontend Stack

| Technology | Purpose |
|---|---|
| React | Frontend UI |
| Vite | Project setup and development server |
| JavaScript | Frontend programming language |
| ESLint | Code quality and linting |
| React Router DOM | Page navigation |
| Axios | Backend API integration |
| Bootstrap 5 | Responsive styling |
| React Icons | UI icons |
| Context API | Authentication state |

**Linter decision: ESLint.**

### Planned Frontend Location

```text
taskforge/
├── src/
├── pom.xml
├── mvnw
├── mvnw.cmd
├── README.md
├── chat.md
└── taskforge-frontend/
```

The frontend directory will be created using Vite.

### Planned Frontend Folder Structure

```text
taskforge-frontend/
│
├── public/
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   └── ...
│   │
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Organizations.jsx
│   │   ├── Projects.jsx
│   │   ├── Tasks.jsx
│   │   └── MyTasks.jsx
│   │
│   ├── context/
│   │   └── AuthContext.jsx
│   │
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── projectService.js
│   │   └── taskService.js
│   │
│   ├── layouts/
│   │   └── DashboardLayout.jsx
│   │
│   ├── styles/
│   │   └── global.css
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── package.json
└── vite.config.js
```

This is the planned structure; files will be added as implementation progresses.

---

## 9. Frontend Features to Build

### Authentication

- Login page
- Registration page
- JWT token handling
- Protected routes
- Logout
- Authentication context

### Dashboard

- Overview of projects
- Total tasks
- Completed tasks
- Pending tasks
- Tasks assigned to the current user

### Organization Management

- Organization listing
- Create organization
- View organization details
- Organization membership information

### Project Management

- Project listing
- Create project
- View project details
- Update project
- Delete project

### Task Management

- Task listing
- Create task
- Update task
- Delete task
- Assign task to a member
- Update task status
- Task filtering and pagination

### My Tasks

- Display tasks assigned to the logged-in user.
- Filter tasks by status and priority.
- Update task status.

### UI Requirements

- Professional SaaS dashboard design.
- Sidebar navigation.
- Top navigation bar.
- Responsive layout.
- Consistent colors and typography.
- Loading indicators and error messages.
- Form validation.
- Empty states and confirmation dialogs.

---

## 10. Two-Day Development Sprint

### Day 1 — Frontend Setup and Core Integration

- [ ] Create React application using Vite.
- [ ] Select ESLint.
- [ ] Install Axios, React Router DOM, Bootstrap and React Icons.
- [ ] Configure folder structure.
- [ ] Create dashboard layout.
- [ ] Implement login and registration.
- [ ] Integrate JWT authentication.
- [ ] Implement protected routes.
- [ ] Implement organization pages.
- [ ] Implement project pages.
- [ ] Implement task listing and creation.

### Day 2 — Complete Features and Deployment

- [ ] Implement task assignment.
- [ ] Implement task status workflow in the UI.
- [ ] Implement My Tasks.
- [ ] Add search, filters, pagination and sorting where supported.
- [ ] Add dashboard statistics.
- [ ] Complete responsive design.
- [ ] Test frontend/backend integration.
- [ ] Fix bugs and API integration issues.
- [ ] Deploy frontend.
- [ ] Deploy backend and configure production environment.
- [ ] Update GitHub README.
- [ ] Add screenshots and project documentation.

The priority is a working, integrated application. Avoid introducing unnecessary new backend features during this sprint.

---

## 11. Important Development Rules

1. Keep the existing backend working.
2. Reuse existing REST APIs.
3. Check Swagger before writing frontend API calls.
4. Never hardcode JWT tokens or secrets.
5. Configure Axios with the appropriate authorization header.
6. Handle HTTP 401, 403 and 400 responses properly.
7. Respect paginated API response structures.
8. Preserve organization-level access restrictions.
9. Test every frontend module against the actual backend.
10. Do not mark deployment complete until the live application is verified.

---

## 12. Current Next Action

**Start Day 1 – Step 1: React Frontend Setup.**

First verify Node.js and npm:

```powershell
node -v
npm -v
```

Then navigate to the TaskForge root:

```powershell
cd "D:\Seven Mentor\taskforge"
```

Create the frontend:

```powershell
npm create vite@latest taskforge-frontend -- --template react
```

Navigate into the new directory:

```powershell
cd taskforge-frontend
```

Install dependencies:

```powershell
npm install
```

Install frontend libraries:

```powershell
npm install axios react-router-dom bootstrap react-icons
```

Run the application:

```powershell
npm run dev
```

Open the local Vite URL displayed in the terminal, usually:

`http://localhost:5173`

Select **ESLint** if the setup prompts you for a linter.

---

## 13. Project Completion Definition

TaskForge will be considered complete when:

- Backend APIs work correctly.
- All automated tests pass.
- React frontend is integrated with the backend.
- Authentication and protected routes work.
- Organization, project and task operations work through the UI.
- Task assignment and status workflow work.
- My Tasks displays the correct user's tasks.
- Responsive design works.
- Frontend and backend are deployed.
- GitHub repository contains updated documentation and screenshots.

**Current overall status:** Backend implementation and testing confirmed complete for the current scope. Frontend development is the immediate priority.

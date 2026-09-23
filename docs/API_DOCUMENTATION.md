# OpenAPI / Swagger REST API Specification

All microservice APIs are routed through the Spring Cloud API Gateway single entry point at `http://localhost:8080`.

---

## 1. Authentication Service (`/api/auth/**`)

| Endpoint | Method | Security | Description |
| :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Public | Register new user with role |
| `/api/auth/login` | `POST` | Public | Authenticate user & return JWT token |
| `/api/auth/validate` | `GET` | Public | Validate JWT token signature |
| `/api/auth/users` | `GET` | Bearer JWT | List all registered system users |
| `/api/auth/users/{id}` | `GET` | Bearer JWT | Get user details by ID |

---

## 2. Candidate Service (`/api/candidates/**`)

| Endpoint | Method | Security | Description |
| :--- | :--- | :--- | :--- |
| `/api/candidates` | `POST` | Bearer JWT | Add new candidate profile |
| `/api/candidates` | `GET` | Bearer JWT | Search & filter candidates |
| `/api/candidates/{id}` | `GET` | Bearer JWT | Get candidate by ID |
| `/api/candidates/{id}` | `PUT` | Bearer JWT | Update candidate details |
| `/api/candidates/{id}/status` | `PATCH` | Bearer JWT | Update candidate status |

---

## 3. Job Service (`/api/jobs/**`)

| Endpoint | Method | Security | Description |
| :--- | :--- | :--- | :--- |
| `/api/jobs` | `POST` | Bearer JWT | Post new job requisition |
| `/api/jobs` | `GET` | Bearer JWT | List & search job requisitions |
| `/api/jobs/{id}` | `GET` | Bearer JWT | Get job details by ID |
| `/api/jobs/{id}` | `PUT` | Bearer JWT | Update job requisition specs |
| `/api/jobs/{id}/status` | `PATCH` | Bearer JWT | Change job status (OPEN, CLOSED) |

---

## 4. Application Service (`/api/applications/**`)

| Endpoint | Method | Security | Description |
| :--- | :--- | :--- | :--- |
| `/api/applications` | `POST` | Bearer JWT | Apply candidate to job requisition |
| `/api/applications` | `GET` | Bearer JWT | List all job applications |
| `/api/applications/{id}` | `GET` | Bearer JWT | Get application by ID |
| `/api/applications/candidate/{id}` | `GET` | Bearer JWT | Get applications for candidate |
| `/api/applications/job/{id}` | `GET` | Bearer JWT | Get applications for job |

---

## 5. Recruitment Pipeline Service (`/api/pipeline/**`)

| Endpoint | Method | Security | Description |
| :--- | :--- | :--- | :--- |
| `/api/pipeline` | `POST` | Bearer JWT | Initialize pipeline entry |
| `/api/pipeline` | `GET` | Bearer JWT | Get pipeline records |
| `/api/pipeline/{id}/move` | `POST` | Bearer JWT | Move candidate stage (with validation & history) |
| `/api/pipeline/{id}/history` | `GET` | Bearer JWT | Get full audit history log of stage moves |
| `/api/pipeline/kanban` | `GET` | Bearer JWT | Get Kanban board grouped by stage |
| `/api/pipeline/analytics` | `GET` | Bearer JWT | Get conversion & pipeline funnel metrics |

---

## 6. Interview Service (`/api/interviews/**`)

| Endpoint | Method | Security | Description |
| :--- | :--- | :--- | :--- |
| `/api/interviews` | `POST` | Bearer JWT | Schedule candidate interview |
| `/api/interviews` | `GET` | Bearer JWT | List all scheduled interviews |
| `/api/interviews/{id}/feedback` | `PUT` | Bearer JWT | Submit 1-5 rating & feedback |
| `/api/interviews/{id}/cancel` | `PUT` | Bearer JWT | Cancel scheduled interview |

---

## 7. Notification Service (`/api/notifications/**`)

| Endpoint | Method | Security | Description |
| :--- | :--- | :--- | :--- |
| `/api/notifications` | `GET` | Bearer JWT | Get in-app notification feed |
| `/api/notifications/{id}/read` | `PUT` | Bearer JWT | Mark notification as read |

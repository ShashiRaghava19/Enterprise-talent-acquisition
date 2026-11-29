# TalentFlow — Enterprise Talent Acquisition and Candidate Pipeline Orchestration Engine

TalentFlow is a production-grade, enterprise talent acquisition and recruitment orchestration SaaS platform built on a Service-Oriented Architecture (SOA). The platform features an automated 7-stage candidate progression pipeline, role-based workflows for Recruiters, HR Managers, Interviewers, Candidates, and Administrators, centralized Netflix Eureka service discovery, Spring Cloud API Gateway routing, and stateless JWT authentication with Role-Based Access Control (RBAC).

---

## 1. System Topology & Microservices

```
                                  +------------------------------+
                                  |    React 18 + Vite Frontend  |
                                  |   (Port 5173 / Tailwind UI)  |
                                  +--------------+---------------+
                                                 | HTTP / REST + Bearer JWT
                                                 v
                                  +------------------------------+
                                  |     Spring Cloud Gateway     |
                                  |   (Port 8080 / JWT Filter)   |
                                  +--------------+---------------+
                                                 |
                                                 v Service Discovery (Eureka Client)
                                  +------------------------------+
                                  |    Netflix Eureka Registry   |
                                  |   (EUREKA-SERVER Port 8761)  |
                                  +--------------+---------------+
                                                 |
     +-------------------+-------------------+---+-------------------+-------------------+-------------------+
     |                   |                   |                       |                   |                   |
     v                   v                   v                       v                   v                   v
+----------+       +-----------+       +-----------+           +-----------+       +-----------+       +-----------+
|   AUTH   |       | CANDIDATE |       |    JOB    |           |APPLICATION|       | PIPELINE  |       | INTERVIEW |
| SERVICE  |       |  SERVICE  |       |  SERVICE  |           |  SERVICE  |       |  SERVICE  |       |  SERVICE  |
|  (8081)  |       |  (8082)   |       |  (8083)   |           |  (8084)   |       |  (8085)   |       |  (8086)   |
+----------+       +-----------+       +-----------+           +-----------+       +-----------+       +-----------+
                                                                                                           |
                                                                                                           v
                                                                                                   +---------------+
                                                                                                   | NOTIFICATION  |
                                                                                                   |    SERVICE    |
                                                                                                   |    (8087)     |
                                                                                                   +---------------+
```

### Microservice Registry:
1. **`EUREKA-SERVER` (Port 8761)**: Netflix Eureka Service Registry providing dynamic instance registration and health heartbeats.
2. **`API-GATEWAY` (Port 8080)**: Reverse proxy entry point, CORS configuration, JWT authentication pre-filtering, and dynamic load-balanced `lb://` routing across all backend services.
3. **`AUTH-SERVICE` (Port 8081)**: User registration, BCrypt password hashing, and signed JWT issuance (`/api/auth/**`).
4. **`CANDIDATE-SERVICE` (Port 8082)**: Candidate profiles, resumes, skill matrix, and experience tracking (`/api/candidates/**`).
5. **`JOB-SERVICE` (Port 8083)**: Requisition management, salary bands, and department categorization (`/api/jobs/**`).
6. **`APPLICATION-SERVICE` (Port 8084)**: Candidate-job application submissions with duplicate 409 conflict prevention (`/api/applications/**`).
7. **`PIPELINE-SERVICE` (Port 8085)**: 7-stage candidate lifecycle state machine with immutable stage audit logging (`/api/pipeline/**`).
8. **`INTERVIEW-SERVICE` (Port 8086)**: Interview session scheduling, virtual room links, and 6-dimension competency evaluation scorecards (`/api/interviews/**`).
9. **`NOTIFICATION-SERVICE` (Port 8087)**: Platform event notification feed (`/api/notifications/**`).

---

## 2. Seed Credentials & Role-Based Workspaces

Default password for all standard system accounts: `password123`

| Email | Role | Accessible Workspace & Capabilities |
| :--- | :--- | :--- |
| `recruiter@company.com` | `RECRUITER` | Recruiter Dashboard, Requisitions, Talent Directory, Applications Review, Pipeline Kanban (Stage Moves), Interview Scheduling |
| `hr@company.com` | `HR_MANAGER` | Strategic HR Dashboard, Bottleneck Analytics, Recruiter Workload Matrix, Final Decision Authority (`SELECTED` / `REJECTED`) |
| `interviewer@company.com` | `INTERVIEWER` | Evaluation Center, Assigned Schedule, 6-Dimension Competency Scorecard Form, Rating Submissions |
| `candidate@company.com` | `CANDIDATE` | Candidate Career Portal, Job Marketplace, Multi-filter Search, 1-Click Apply, 5-Stage Stepper Application Tracker, Profile Health |
| `admin@company.com` | `ADMIN` | System Governance, Live Microservice Mesh Monitor (Eureka Port Check), User RBAC Management, Compliance Audit Trail (CSV Export) |

---

## 3. Configuration & Environment Variables

All microservices support seamless configuration via environment variables:

| Variable | Description | Default Value |
| :--- | :--- | :--- |
| `JWT_SECRET` | HMAC-SHA256 signing secret for token generation and verification | `enterpriseTalentAcquisitionSuperSecretKey2026With256BitsMinimumBitLengthRequiredForHS256Algorithm!` |
| `JWT_EXPIRATION_MS` | JWT token validity window in milliseconds | `86400000` (24 hours) |
| `EUREKA_SERVER_URL` | Eureka Service Registry endpoint | `http://localhost:8761/eureka/` |
| `EUREKA_INSTANCE_PREFER_IP_ADDRESS` | Forces registration using container IP for Docker networking | `true` |
| `VITE_API_BASE_URL` | Base API Gateway URL for frontend clients | `http://localhost:8080/api` |

---

## 4. How to Run the Platform

### Prerequisites:
- Java 21 JDK
- Node.js 18+ and npm
- Apache Maven 3.9+
- Docker and Docker Compose (optional for containerized deployment)

### Option A: Local Development

#### Step 1: Build the Multi-Module Maven Reactor
```bash
mvn clean package
```

#### Step 2: Start Netflix Eureka Registry (Port 8761)
```bash
mvn spring-boot:run -f eureka-server/pom.xml
```
*Eureka Dashboard:* `http://localhost:8761`

#### Step 3: Start Spring Cloud API Gateway (Port 8080)
```bash
mvn spring-boot:run -f api-gateway/pom.xml
```

#### Step 4: Start Backend Microservices
Launch each service in a separate terminal:
```bash
mvn spring-boot:run -f auth-service/pom.xml
mvn spring-boot:run -f candidate-service/pom.xml
mvn spring-boot:run -f job-service/pom.xml
mvn spring-boot:run -f application-service/pom.xml
mvn spring-boot:run -f pipeline-service/pom.xml
mvn spring-boot:run -f interview-service/pom.xml
mvn spring-boot:run -f notification-service/pom.xml
```

#### Step 5: Launch Frontend Application (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
*Platform URL:* `http://localhost:5173`

---

### Option B: Docker Compose Deployment

The entire architecture is containerized with Docker Compose, featuring automated health checks, dependency ordering, and reverse-proxy routing:

```bash
docker compose up --build
```

- **Eureka Server**: `http://localhost:8761`
- **API Gateway**: `http://localhost:8080`
- **Frontend SPA**: `http://localhost:5173`

---

## 5. End-to-End Business Recruitment Workflow

The system implements a true backend-driven recruitment lifecycle across all roles:

```text
1. Candidate (candidate@company.com)
   → Browses open positions in Career Marketplace
   → Submits application with cover letter (POST /api/applications)
   → Authoritative status set to APPLIED
   → Pipeline entry initialized at stage: APPLIED

2. Duplicate Application Prevention
   → Attempting to re-apply returns HTTP 409 CONFLICT with message:
     "Candidate has already applied for this job"

3. Recruiter (recruiter@company.com)
   → Evaluates new application in Applications Workspace
   → Moves candidate to SCREENING, then to SHORTLISTED
   → Schedules technical interview with Interviewer
   → Backend automatically transitions Pipeline stage to INTERVIEW

4. Interviewer (interviewer@company.com)
   → Reviews candidate dossier in Evaluation Center
   → Conducts session via virtual meeting room
   → Submits 6-competency scorecard ratings and recommendation:
     [SELECT / HIRE] (Rating: 5/5 Stars, Strengths, Growth Areas)
   → Status updated to COMPLETED in Interview Service

5. HR Manager (hr@company.com)
   → Reviews candidate credentials, cover note, and interview feedback
   → Issues final hiring decision: SELECTED (or REJECTED / ON_HOLD)
   → Application and Pipeline status synchronized to SELECTED

6. Candidate Final Verification
   → Candidate logs in to Career Portal
   → My Applications tracker displays 5-stage stepper at SELECTED
```

---

## 6. Automated Test Suite

Run the full automated JUnit 5 & Spring Boot test suite across all modules:

```bash
mvn test
```

### Test Coverage Highlights (51 Tests, 100% Pass Rate):
1. **Authentication & Identity (`auth-service`)**:
   - Successful user registration & BCrypt password hashing (`POST /api/auth/register`)
   - Successful JWT generation & claim verification (`POST /api/auth/login`)
   - Negative security: Wrong password returns HTTP `401 Unauthorized`
   - Negative security: Non-existent user returns HTTP `401 Unauthorized`
   - Duplicate user registration returns HTTP `409 Conflict`
   - Token validation endpoint (`GET /api/auth/validate?token=...`)
   - `JwtTokenProvider`: Token signing, claim extraction, and expiration rejection

2. **API Gateway & RBAC (`api-gateway`)**:
   - Explicit load-balanced `lb://` routing configuration across all 7 services
   - Public endpoint filter bypass (`/api/auth/**`, `/eureka/**`)
   - Missing Authorization header returns HTTP `401 Unauthorized`
   - Invalid Authorization format returns HTTP `401 Unauthorized`
   - Expired / tampered JWT returns HTTP `401 Unauthorized`
   - Role-Based Access Control:
     - `RECRUITER` / `ADMIN` access allowed with downstream identity propagation (`X-User-Email`, `X-User-Roles`, `X-User-Id`)
     - `CANDIDATE` accessing `/api/auth/users` returns HTTP `403 Forbidden`
     - `CANDIDATE` attempting `DELETE /api/jobs/{id}` returns HTTP `403 Forbidden`
     - `INTERVIEWER` attempting `DELETE /api/jobs/{id}` returns HTTP `403 Forbidden`

3. **Application & Duplicate Conflict Prevention (`application-service`)**:
   - Successful application submission (HTTP `201 Created`)
   - Duplicate application submission returns HTTP `409 Conflict` (`"Candidate has already applied for this job"`)
   - Missing candidate ID returns HTTP `400 Bad Request`
   - Missing record lookup returns HTTP `404 Not Found`
   - Status update synchronization (`PATCH /api/applications/{id}/status`)

4. **Pipeline Orchestration & State Machine (`pipeline-service`)**:
   - Pipeline initialization at stage `APPLIED` (HTTP `201 Created`)
   - Sequential transition: `APPLIED` &rarr; `SCREENING` &rarr; `SHORTLISTED`
   - Invalid stage jump without `forceMove` returns HTTP `400 Bad Request`
   - Immutable audit logging in `pipeline_history` on every transition
   - Kanban board stage aggregation

5. **Talent Dossiers (`candidate-service`)**:
   - Candidate creation, searching, lookup by ID/email, status patching, and deletion
   - Non-existent candidate returns HTTP `404 Not Found`

6. **Job Requisitions (`job-service`)**:
   - Job creation, filtering, status transitions, and deletion
   - Non-existent job returns HTTP `404 Not Found`

7. **Evaluation Sessions (`interview-service`)**:
   - Session scheduling and virtual room link generation
   - 6-dimension evaluation scorecard recording with recommendations (`STRONG_HIRE`, `HIRE`, `HOLD`, `NO_HIRE`)

8. **Notifications (`notification-service`)**:
   - Asynchronous notification dispatch and read-state management

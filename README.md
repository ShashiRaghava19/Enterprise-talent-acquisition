# Enterprise Talent Acquisition and Candidate Pipeline Orchestration Engine

A fast, demo-ready, college SOA microservices project demonstrating Service Discovery, API Gateway routing, stateless JWT authentication, and candidate pipeline orchestration.

---

## 1. Minimal Working Architecture (7 Independent Services)

```
                                  +------------------------------+
                                  |    React + Vite Dashboard    |
                                  |   (Port 5173 / Tailwind UI)  |
                                  +--------------+---------------+
                                                 | HTTP / REST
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
     +-------------------+-------------------+---+-------------------+-------------------+
     |                   |                   |                       |                   |
     v                   v                   v                       v                   v
+----------+       +-----------+       +-----------+           +-----------+       +-----------+
|   AUTH   |       | CANDIDATE |       |    JOB    |           |APPLICATION|       | PIPELINE  |
| SERVICE  |       |  SERVICE  |       |  SERVICE  |           |  SERVICE  |       |  SERVICE  |
|  (8081)  |       |  (8082)   |       |  (8083)   |           |  (8084)   |       |  (8085)   |
+----------+       +-----------+       +-----------+           +-----------+       +-----------+
```

### Microservices List:
1. **`EUREKA-SERVER` (Port 8761)**: Netflix Eureka Service Registry.
2. **`API-GATEWAY` (Port 8080)**: Single entry point, CORS WebFilter, and JWT authentication filter.
3. **`AUTH-SERVICE` (Port 8081)**: User registration, login, BCrypt password hashing, JWT generation (`/api/auth/**`).
4. **`CANDIDATE-SERVICE` (Port 8082)**: Candidate profiles, search, skills, experience (`/api/candidates/**`).
5. **`JOB-SERVICE` (Port 8083)**: Job requisitions, department filter, salary ranges (`/api/jobs/**`).
6. **`APPLICATION-SERVICE` (Port 8084)**: Candidate-job application pairing (`/api/applications/**`).
7. **`PIPELINE-SERVICE` (Port 8085)**: Candidate recruitment stage moves & history audit log (`/api/pipeline/**`).

---

## 2. Seed Credentials & Demo Users

Password for all default users: `password123`

| Email | Role | Privileges |
| :--- | :--- | :--- |
| `admin@company.com` | `ADMIN` | Full System Governance |
| `hr@company.com` | `HR_MANAGER` | Requisitions & Offers |
| `recruiter@company.com` | `RECRUITER` | Candidate Sourcing & Stage Moves |
| `interviewer@company.com` | `INTERVIEWER` | Evaluation Feedback |

---

## 3. How to Run for Demo

### Step 1: Build All Services
```powershell
& 'c:\Users\gatti bhavana\maven\apache-maven-3.9.9\bin\mvn.cmd' clean compile
```

### Step 2: Launch Eureka Registry
```powershell
& 'c:\Users\gatti bhavana\maven\apache-maven-3.9.9\bin\mvn.cmd' spring-boot:run -f eureka-server/pom.xml
```
*Eureka Dashboard:* `http://localhost:8761`

### Step 3: Launch API Gateway
```powershell
& 'c:\Users\gatti bhavana\maven\apache-maven-3.9.9\bin\mvn.cmd' spring-boot:run -f api-gateway/pom.xml
```

### Step 4: Launch Microservices
Run in separate terminals:
```powershell
& 'c:\Users\gatti bhavana\maven\apache-maven-3.9.9\bin\mvn.cmd' spring-boot:run -f auth-service/pom.xml
& 'c:\Users\gatti bhavana\maven\apache-maven-3.9.9\bin\mvn.cmd' spring-boot:run -f candidate-service/pom.xml
& 'c:\Users\gatti bhavana\maven\apache-maven-3.9.9\bin\mvn.cmd' spring-boot:run -f job-service/pom.xml
& 'c:\Users\gatti bhavana\maven\apache-maven-3.9.9\bin\mvn.cmd' spring-boot:run -f application-service/pom.xml
& 'c:\Users\gatti bhavana\maven\apache-maven-3.9.9\bin\mvn.cmd' spring-boot:run -f pipeline-service/pom.xml
```

### Step 5: Launch React Frontend
```powershell
cd frontend
npm run dev
```
*Frontend URL:* `http://localhost:5173`

---

## RUBRIC COVERAGE

This project explicitly maps to the 4 mandatory college SOA evaluation rubrics:

### RUBRIC 1: Problem Analysis & Requirement Specification
- **Problem Statement**: Centralized recruitment monoliths suffer from tight schema coupling, high blast radius, and scaling bottlenecks. Decoupled microservices isolate domains.
- **Functional Requirements**: Candidate CRUD, Job posting, Application tracking, 7-stage Pipeline movement (`Applied`, `Screening`, `Shortlisted`, `Interview`, `Offer`, `Hired`, `Rejected`), and Stage History logging.
- **Non-Functional Requirements**: Security (JWT + BCrypt), Scalability (Eureka discovery), Modularity, Fault Tolerance.
- **Use Cases & Documentation**: Fully specified in [`docs/PROBLEM_ANALYSIS.md`](file:///c:/Users/gatti%20bhavana/OneDrive/Desktop/Documents/Enterprise%20talent%20soa/docs/PROBLEM_ANALYSIS.md) and [`docs/ARCHITECTURE.md`](file:///c:/Users/gatti%20bhavana/OneDrive/Desktop/Documents/Enterprise%20talent%20soa/docs/ARCHITECTURE.md).

### RUBRIC 2: Microservice Identification & Service Discovery
- **5 Business Microservices**: `AUTH-SERVICE`, `CANDIDATE-SERVICE`, `JOB-SERVICE`, `APPLICATION-SERVICE`, `PIPELINE-SERVICE`.
- **Eureka Server**: Netflix Eureka Registry on Port 8761 (`eureka-server`).
- **Service Registration**: All microservices register dynamically using `@EnableDiscoveryClient`.
- **Service Discovery**: API Gateway resolves microservices dynamically via Eureka names without hardcoded IP addresses.

### RUBRIC 3: JWT Authentication
- **Login**: `POST /api/auth/login` validates credentials against BCrypt hash.
- **JWT Generation**: `AUTH-SERVICE` generates signed HS256 tokens containing user subject and role claims.
- **JWT Validation**: `API-GATEWAY` intercepts protected requests, validates JWT token signature, and extracts user claims into downstream headers (`X-User-Email`, `X-User-Roles`).
- **BCrypt**: Passwords stored using salted `BCryptPasswordEncoder`.
- **RBAC**: Roles enforced across `ADMIN`, `HR_MANAGER`, `RECRUITER`, `INTERVIEWER`.

### RUBRIC 4: API Gateway Configuration
- **Spring Cloud Gateway**: Single entry point at `http://localhost:8080`.
- **Centralized Routing**: Redirects `/api/auth/**`, `/api/candidates/**`, `/api/jobs/**`, `/api/applications/**`, `/api/pipeline/**`.
- **Eureka `lb://` Routing**: Uses `lb://AUTH-SERVICE`, `lb://CANDIDATE-SERVICE`, `lb://JOB-SERVICE`, `lb://APPLICATION-SERVICE`, `lb://PIPELINE-SERVICE`.
- **JWT Filter**: Gateway global filter checking `Authorization: Bearer <token>`.
- **CORS**: Configured with `CorsWebFilter` allowing frontend cross-origin calls.

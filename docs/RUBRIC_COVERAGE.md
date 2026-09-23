# Academic Evaluation Rubric Coverage Matrix

## RUBRIC 1: Problem Analysis & Requirement Specification
- **Problem Statement**: Centralized recruitment monoliths suffer from tight schema coupling, high blast radius, and scaling bottlenecks. Microservices decouple candidate, job, application, and pipeline domains.
- **Functional Requirements**: Candidate CRUD, Job creation, Application submission, 7-Stage Pipeline movement (`Applied`, `Screening`, `Shortlisted`, `Interview`, `Offer`, `Hired`, `Rejected`), and Stage History log.
- **Non-Functional Requirements**: JWT security, BCrypt hashing, Eureka service discovery scalability, fault tolerance.
- **Use Cases**: Documented in [`docs/PROBLEM_ANALYSIS.md`](file:///c:/Users/gatti%20bhavana/OneDrive/Desktop/Documents/Enterprise%20talent%20soa/docs/PROBLEM_ANALYSIS.md).

---

## RUBRIC 2: Microservice Identification & Service Discovery
- **5 Business Microservices**: `AUTH-SERVICE`, `CANDIDATE-SERVICE`, `JOB-SERVICE`, `APPLICATION-SERVICE`, `PIPELINE-SERVICE`.
- **Eureka Server**: Netflix Eureka Server running on Port 8761 ([`EurekaServerApplication.java`](file:///c:/Users/gatti%20bhavana/OneDrive/Desktop/Documents/Enterprise%20talent%20soa/eureka-server/src/main/java/com/enterprise/eureka/EurekaServerApplication.java)).
- **Service Registration**: Microservices register using `spring-cloud-starter-netflix-eureka-client` and `@EnableDiscoveryClient`.
- **Service Discovery**: API Gateway resolves microservice addresses using Eureka discovery names (`lb://AUTH-SERVICE`, `lb://CANDIDATE-SERVICE`, `lb://JOB-SERVICE`, `lb://APPLICATION-SERVICE`, `lb://PIPELINE-SERVICE`).

---

## RUBRIC 3: JWT Authentication
- **Login**: `POST /api/auth/login` verifies user email and password.
- **JWT Generation**: `AUTH-SERVICE` generates signed HS256 tokens containing user subject and role claims ([`JwtTokenProvider.java`](file:///c:/Users/gatti%20bhavana/OneDrive/Desktop/Documents/Enterprise%20talent%20soa/auth-service/src/main/java/com/enterprise/auth/security/JwtTokenProvider.java)).
- **JWT Validation**: `API-GATEWAY` interceptor filter [`JwtAuthenticationFilter.java`](file:///c:/Users/gatti%20bhavana/OneDrive/Desktop/Documents/Enterprise%20talent%20soa/api-gateway/src/main/java/com/enterprise/gateway/security/JwtAuthenticationFilter.java) validates `Authorization: Bearer <token>` headers.
- **BCrypt**: Passwords hashed using `BCryptPasswordEncoder`.
- **RBAC**: Roles (`ADMIN`, `HR_MANAGER`, `RECRUITER`, `INTERVIEWER`) populated in claims and request headers.

---

## RUBRIC 4: API Gateway Configuration
- **Spring Cloud Gateway**: Single entry point running on Port 8080 ([`ApiGatewayApplication.java`](file:///c:/Users/gatti%20bhavana/OneDrive/Desktop/Documents/Enterprise%20talent%20soa/api-gateway/src/main/java/com/enterprise/gateway/ApiGatewayApplication.java)).
- **Centralized Routing**: Routes all `/api/*` traffic cleanly across microservices.
- **Eureka `lb://` Routing**: Dynamic load-balanced routes `lb://AUTH-SERVICE`, `lb://CANDIDATE-SERVICE`, `lb://JOB-SERVICE`, `lb://APPLICATION-SERVICE`, `lb://PIPELINE-SERVICE` without hardcoded URLs.
- **JWT Filter**: Gateway global filter validating token signature and expiration.
- **CORS**: `CorsWebFilter` permitting cross-origin calls from React frontend (`http://localhost:5173`).

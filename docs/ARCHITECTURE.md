# Microservice Architecture & Service Discovery Specification

## 1. System Architecture Diagram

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
     +-------------------+-------------------+---+-------------------+-------------------+-------------------+
     |                   |                   |                       |                   |                   |
     v                   v                   v                       v                   v                   v
+----------+       +-----------+       +-----------+           +-----------+       +-----------+       +--------------+
|   AUTH   |       | CANDIDATE |       |    JOB    |           |APPLICATION|       | PIPELINE  |       | NOTIFICATION |
| SERVICE  |       |  SERVICE  |       |  SERVICE  |           |  SERVICE  |       |  SERVICE  |       |   SERVICE    |
|  (8081)  |       |  (8082)   |       |  (8083)   |           |  (8084)   |       |  (8085)   |       |    (8087)    |
+----------+       +-----------+       +-----------+           +-----------+       +-----------+       +--------------+
```

## 2. Microservice Identification & Service Registry

Each microservice registers dynamically with Netflix Eureka Service Registry on boot using `spring-cloud-starter-netflix-eureka-client`.

| Service Name | Port | Primary Responsibility | Service Discovery Name |
| :--- | :--- | :--- | :--- |
| Eureka Registry | 8761 | Service Discovery & Health Visibility | `EUREKA-SERVER` |
| API Gateway | 8080 | Single Entry Point, Routing, JWT Filter | `API-GATEWAY` |
| Auth Service | 8081 | User Security, BCrypt, JWT Generation | `AUTH-SERVICE` |
| Candidate Service | 8082 | Candidate Directory & Resumes | `CANDIDATE-SERVICE` |
| Job Service | 8083 | Job Requisitions & Specifications | `JOB-SERVICE` |
| Application Service | 8084 | Candidate-Job Application Pairing | `APPLICATION-SERVICE` |
| Pipeline Service | 8085 | Core Pipeline Stage Orchestrator | `PIPELINE-SERVICE` |
| Interview Service | 8086 | Interview Scheduling & Feedback | `INTERVIEW-SERVICE` |
| Notification Service | 8087 | Recruitment Activity Feed Alerts | `NOTIFICATION-SERVICE` |

## 3. JWT Security & API Gateway Filter Flow

1. User sends credentials (`email`, `password`) to `POST http://localhost:8080/api/auth/login`.
2. Gateway routes request to `lb://AUTH-SERVICE`.
3. `AUTH-SERVICE` validates password against BCrypt hash and generates a signed JWT token (`HS256`).
4. Frontend stores token in `localStorage` and attaches `Authorization: Bearer <token>` to subsequent API calls.
5. `API-GATEWAY`'s `JwtAuthenticationFilter`:
   - Checks if request path is public (`/api/auth/login`, `/api/auth/register`).
   - Extracts and verifies JWT signature using `jwt.secret`.
   - Extracts Claims (`sub`, `role`, `userId`).
   - Mutates request headers adding `X-User-Email` and `X-User-Roles` before forwarding downstream.

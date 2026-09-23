# Database Schema Design

The microservice platform enforces logical database isolation across microservice domains. Each service manages its independent JPA entity tables:

---

## 1. `auth-service` Database Schema (`users`)

```sql
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    department VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 2. `candidate-service` Database Schema (`candidates`)

```sql
CREATE TABLE candidates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(50),
    location VARCHAR(255),
    title VARCHAR(255),
    skills TEXT,
    experience_years INT,
    education VARCHAR(255),
    resume_url VARCHAR(500),
    summary TEXT,
    status VARCHAR(50) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## 3. `job-service` Database Schema (`jobs`)

```sql
CREATE TABLE jobs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    department VARCHAR(255) NOT NULL,
    required_skills TEXT,
    experience_level VARCHAR(100),
    location VARCHAR(255),
    employment_type VARCHAR(50),
    salary_range VARCHAR(100),
    description TEXT,
    requirements TEXT,
    status VARCHAR(50) DEFAULT 'OPEN',
    created_by_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## 4. `application-service` Database Schema (`job_applications`)

```sql
CREATE TABLE job_applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    candidate_id BIGINT NOT NULL,
    candidate_name VARCHAR(255),
    candidate_email VARCHAR(255),
    job_id BIGINT NOT NULL,
    job_title VARCHAR(255),
    department VARCHAR(255),
    applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'APPLIED',
    recruiter_id BIGINT,
    recruiter_name VARCHAR(255),
    cover_letter TEXT,
    match_score INT DEFAULT 85,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 5. `pipeline-service` Database Schema (`candidate_pipelines`, `pipeline_history`)

```sql
CREATE TABLE candidate_pipelines (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT NOT NULL UNIQUE,
    candidate_id BIGINT NOT NULL,
    candidate_name VARCHAR(255),
    candidate_email VARCHAR(255),
    skills TEXT,
    experience_years INT,
    job_id BIGINT NOT NULL,
    job_title VARCHAR(255),
    current_stage VARCHAR(50) NOT NULL DEFAULT 'APPLIED',
    assigned_recruiter_id BIGINT,
    assigned_recruiter_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE pipeline_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pipeline_id BIGINT NOT NULL,
    from_stage VARCHAR(50),
    to_stage VARCHAR(50) NOT NULL,
    moved_by_user_id BIGINT,
    moved_by_name VARCHAR(255),
    comments TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 6. `interview-service` Database Schema (`interviews`)

```sql
CREATE TABLE interviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT NOT NULL,
    candidate_id BIGINT NOT NULL,
    candidate_name VARCHAR(255),
    job_id BIGINT NOT NULL,
    job_title VARCHAR(255),
    interviewer_id BIGINT,
    interviewer_name VARCHAR(255),
    scheduled_time TIMESTAMP NOT NULL,
    duration_minutes INT DEFAULT 45,
    interview_type VARCHAR(50),
    meeting_link VARCHAR(500),
    status VARCHAR(50) DEFAULT 'SCHEDULED',
    feedback TEXT,
    rating INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## 7. `notification-service` Database Schema (`notifications`)

```sql
CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipient_id BIGINT,
    recipient_email VARCHAR(255),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

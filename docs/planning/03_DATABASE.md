# Database Design Document (DDD)

---

# Document Information

| Item         | Value                      |
| ------------ | -------------------------- |
| Project Name | MyPortfolio                |
| Document ID  | MP-DB-001                  |
| Version      | 1.0.0                      |
| Status       | Approved                   |
| Author       | Raditya Fahrizal & ChatGPT |
| Created Date | July 2026                  |
| Last Updated | July 2026                  |

---

# Revision History

| Version | Date      | Description              | Author                     |
| ------- | --------- | ------------------------ | -------------------------- |
| 0.1.0   | July 2026 | Initial Database Design  | Raditya Fahrizal & ChatGPT |
| 1.0.0   | July 2026 | Approved Database Design | Raditya Fahrizal & ChatGPT |

---

# Table of Contents

1. Database Overview
2. Design Principles
3. Core Entities
4. Entity Summary

---

# 1. Database Overview

## Purpose

This document defines the database structure for the MyPortfolio application.

The database is designed to support a modern portfolio website with an integrated Content Management System (CMS). The structure prioritizes simplicity, maintainability, and scalability.

---

## Database Engine

- PostgreSQL
- Hosted on Supabase

---

## Design Goals

- Simple
- Normalized
- Scalable
- Easy to Maintain

---

# 2. Design Principles

## UUID Primary Key

All tables use UUID as the primary key.

**Reason**

- Standard in Supabase.
- More secure.
- Ready for future scaling.

---

## Timestamp

Every table contains:

- `created_at`
- `updated_at`

---

## Single Responsibility

Each table stores one type of data only.

---

## Database Storage Strategy

Image and PDF files are stored in **Supabase Storage**.

The database stores only the file metadata (URL, filename, size, etc.).

---

# 3. Core Entities

The application consists of the following entities.

| Entity           | Purpose                              |
| ---------------- | ------------------------------------ |
| Hero             | Homepage hero section                |
| About            | Personal profile information         |
| Experience       | Experience timeline                  |
| Projects         | Portfolio projects                   |
| Project Images   | Gallery for each project             |
| Certificates     | Seminar and achievement certificates |
| Skill Categories | Grouping of technologies             |
| Skills           | Technologies and tools               |
| CV               | Curriculum Vitae (PDF)               |
| Admin Users      | Administrator information            |

---

# 4. Entity Summary

## Hero

Stores all information displayed in the Hero section.

### Main Fields

- title
- subtitle
- description
- github_url
- linkedin_url
- instagram_url
- primary_cta
- secondary_cta
- hero_image_url

---

## About

Stores personal profile information.

### Main Fields

- full_name
- headline
- bio
- profile_image_url
- location
- email

---

## Experience

Stores work, organization, internship, freelance, and academic project experiences.

### Main Fields

- title
- company
- employment_type
- location
- start_date
- end_date
- is_current
- description
- display_order

---

## Projects

Stores portfolio projects.

### Main Fields

- title
- slug
- short_description
- full_description
- thumbnail_url
- github_url
- demo_url
- architecture
- role
- lessons_learned
- start_date
- end_date
- is_featured
- display_order

> `demo_url` may be empty if the project is only available locally.

---

## Project Images

Stores multiple images for each project.

### Main Fields

- project_id
- image_url
- caption
- display_order

Relationship:

- One Project → Many Project Images

---

## Certificates

Stores certificates.

### Main Fields

- title
- issuer
- issue_date
- credential_url
- certificate_image_url
- display_order

---

## Skill Categories

Groups technologies into categories.

Example:

- Frontend
- Backend
- Database
- Tools
- Languages

### Main Fields

- name
- display_order

---

## Skills

Stores technologies used.

### Main Fields

- category_id
- name
- icon_url
- display_order

Relationship:

- One Skill Category → Many Skills

---

## CV

Stores CV metadata.

The PDF file is stored in Supabase Storage.

### Main Fields

- file_name
- file_url
- file_size
- uploaded_at

---

## Admin Users

Stores administrator information.

Authentication is handled by Supabase Auth.

### Main Fields

- supabase_user_id
- name
- email

---

# End of Part 1

# Part 2 — Entity Relationship Diagram (ERD)

---

# 5. Entity Relationship Diagram

The following diagram illustrates the relationship between all entities in MyPortfolio.

```text
                    +----------------+
                    | admin_users    |
                    +----------------+

+------------+
| hero       |
+------------+

+------------+
| about      |
+------------+

+------------+
| cv         |
+------------+

+---------------+
| experience    |
+---------------+

+--------------------+
| skill_categories   |
+--------------------+
          │
          │ 1
          │
          │
          ▼
      +---------+
      | skills  |
      +---------+
          N

+------------+
| projects   |
+------------+
      │
      │ 1
      │
      ▼
+------------------+
| project_images   |
+------------------+
          N

+----------------+
| certificates   |
+----------------+
```

---

# 6. Relationship Summary

| Parent           | Child          | Relationship      |
| ---------------- | -------------- | ----------------- |
| Projects         | Project Images | One to Many (1:N) |
| Skill Categories | Skills         | One to Many (1:N) |

The remaining entities are independent and do not require foreign key relationships in Version 1.0.

---

# 7. Relationship Details

## Projects → Project Images

One project may contain multiple images.

Example:

```text
Portfolio Website
├── Home.png
├── Dashboard.png
├── Detail.png
└── Mobile.png
```

Foreign Key

```text
project_images.project_id
```

references

```text
projects.id
```

---

## Skill Categories → Skills

One category can contain multiple skills.

Example

```text
Frontend

├── HTML

├── CSS

├── JavaScript

├── TypeScript

└── Next.js
```

Foreign Key

```text
skills.category_id
```

references

```text
skill_categories.id
```

---

# 8. Relationship Rules

## Cascade Delete

### Projects

Deleting a project will also delete its image records.

```text
Projects

↓

Project Images
```

Storage files should also be removed from Supabase Storage.

---

## Skill Categories

A category cannot be deleted if it still contains skills.

The administrator must move or delete all related skills first.

---

# 9. Relationship Principles

The database follows these principles:

- Minimize unnecessary relationships.
- Use foreign keys only when required.
- Keep entities independent whenever possible.
- Avoid circular relationships.
- Maintain referential integrity.

---

# End of Part 2

# Part 3 — Database Schema

---

# 10. Database Schema

This section defines the database schema for each table, including columns, data types, constraints, and descriptions.

---

# 10.1 Hero

| Column         | Type      | Constraint    | Description           |
| -------------- | --------- | ------------- | --------------------- |
| id             | UUID      | PK            | Primary key           |
| title          | TEXT      | NOT NULL      | Main headline         |
| subtitle       | TEXT      | NULL          | Short introduction    |
| description    | TEXT      | NOT NULL      | Hero description      |
| github_url     | TEXT      | NOT NULL      | GitHub profile        |
| linkedin_url   | TEXT      | NOT NULL      | LinkedIn profile      |
| instagram_url  | TEXT      | NOT NULL      | Instagram profile     |
| primary_cta    | TEXT      | NOT NULL      | Primary button text   |
| secondary_cta  | TEXT      | NOT NULL      | Secondary button text |
| hero_image_url | TEXT      | NOT NULL      | Hero image URL        |
| created_at     | TIMESTAMP | DEFAULT NOW() | Created time          |
| updated_at     | TIMESTAMP | DEFAULT NOW() | Updated time          |

---

# 10.2 About

| Column            | Type      | Constraint    | Description           |
| ----------------- | --------- | ------------- | --------------------- |
| id                | UUID      | PK            | Primary key           |
| full_name         | TEXT      | NOT NULL      | Full name             |
| headline          | TEXT      | NOT NULL      | Professional headline |
| bio               | TEXT      | NOT NULL      | About description     |
| profile_image_url | TEXT      | NOT NULL      | Profile image         |
| location          | TEXT      | NULL          | Current location      |
| email             | TEXT      | NOT NULL      | Contact email         |
| created_at        | TIMESTAMP | DEFAULT NOW() | Created time          |
| updated_at        | TIMESTAMP | DEFAULT NOW() | Updated time          |

---

# 10.3 CV

| Column      | Type      | Constraint    | Description          |
| ----------- | --------- | ------------- | -------------------- |
| id          | UUID      | PK            | Primary key          |
| file_name   | TEXT      | NOT NULL      | Original file name   |
| file_url    | TEXT      | NOT NULL      | Supabase Storage URL |
| file_size   | BIGINT    | NOT NULL      | File size (bytes)    |
| uploaded_at | TIMESTAMP | DEFAULT NOW() | Upload time          |
| created_at  | TIMESTAMP | DEFAULT NOW() | Created time         |
| updated_at  | TIMESTAMP | DEFAULT NOW() | Updated time         |

---

# 10.4 Experience

| Column          | Type      | Constraint    | Description                               |
| --------------- | --------- | ------------- | ----------------------------------------- |
| id              | UUID      | PK            | Primary key                               |
| title           | TEXT      | NOT NULL      | Position or role                          |
| company         | TEXT      | NOT NULL      | Company or organization                   |
| employment_type | TEXT      | NULL          | Internship, Organization, Freelance, etc. |
| location        | TEXT      | NULL          | Location                                  |
| start_date      | DATE      | NOT NULL      | Start date                                |
| end_date        | DATE      | NULL          | End date                                  |
| is_current      | BOOLEAN   | DEFAULT FALSE | Current experience                        |
| description     | TEXT      | NOT NULL      | Experience description                    |
| created_at      | TIMESTAMP | DEFAULT NOW() | Created time                              |
| updated_at      | TIMESTAMP | DEFAULT NOW() | Updated time                              |

---

# End of Batch 1

---

# 10.5 Project Categories

| Column     | Type      | Constraint       | Description   |
| ---------- | --------- | ---------------- | ------------- |
| id         | UUID      | PK               | Primary key   |
| name       | TEXT      | UNIQUE, NOT NULL | Category name |
| created_at | TIMESTAMP | DEFAULT NOW()    | Created time  |
| updated_at | TIMESTAMP | DEFAULT NOW()    | Updated time  |

Relationship:

- One Project Category → Many Projects

---

# 10.6 Projects

| Column            | Type           | Constraint                 | Description                  |
| ----------------- | -------------- | -------------------------- | ---------------------------- |
| id                | UUID           | PK                         | Primary key                  |
| category_id       | UUID           | FK → project_categories.id | Project category             |
| title             | TEXT           | NOT NULL                   | Project title                |
| slug              | TEXT           | UNIQUE, NOT NULL           | URL slug                     |
| short_description | TEXT           | NOT NULL                   | Short project description    |
| full_description  | TEXT           | NOT NULL                   | Detailed project description |
| thumbnail_url     | TEXT           | NOT NULL                   | Project thumbnail            |
| github_url        | TEXT           | NULL                       | GitHub repository            |
| demo_url          | TEXT           | NULL                       | Live demo URL                |
| architecture      | TEXT           | NOT NULL                   | Project architecture         |
| role              | TEXT           | NOT NULL                   | Your role in the project     |
| status            | project_status | NOT NULL                   | Project status               |
| lessons_learned   | TEXT           | NOT NULL                   | Lessons learned              |
| start_date        | DATE           | NOT NULL                   | Project start date           |
| end_date          | DATE           | NULL                       | Project end date             |
| is_featured       | BOOLEAN        | DEFAULT FALSE              | Featured project             |
| created_at        | TIMESTAMP      | DEFAULT NOW()              | Created time                 |
| updated_at        | TIMESTAMP      | DEFAULT NOW()              | Updated time                 |

### Project Status (ENUM)

| Value       | Description                               |
| ----------- | ----------------------------------------- |
| Completed   | Project has been completed                |
| In Progress | Project is currently under development    |
| On Hold     | Project development is temporarily paused |

---

# 10.7 Project Images

| Column        | Type      | Constraint       | Description     |
| ------------- | --------- | ---------------- | --------------- |
| id            | UUID      | PK               | Primary key     |
| project_id    | UUID      | FK → projects.id | Related project |
| image_url     | TEXT      | NOT NULL         | Image URL       |
| caption       | TEXT      | NULL             | Image caption   |
| display_order | INTEGER   | NOT NULL         | Image order     |
| created_at    | TIMESTAMP | DEFAULT NOW()    | Created time    |
| updated_at    | TIMESTAMP | DEFAULT NOW()    | Updated time    |

Relationship:

- One Project → Many Project Images

---

# 10.7 Certificates

| Column                | Type      | Constraint    | Description        |
| --------------------- | --------- | ------------- | ------------------ |
| id                    | UUID      | PK            | Primary key        |
| title                 | TEXT      | NOT NULL      | Certificate title  |
| issuer                | TEXT      | NOT NULL      | Certificate issuer |
| issue_date            | DATE      | NOT NULL      | Issue date         |
| credential_url        | TEXT      | NULL          | Verification URL   |
| certificate_image_url | TEXT      | NOT NULL      | Certificate image  |
| created_at            | TIMESTAMP | DEFAULT NOW() | Created time       |
| updated_at            | TIMESTAMP | DEFAULT NOW() | Updated time       |

---

# End of Batch 2

---

# 10.8 Skill Categories

| Column     | Type      | Constraint       | Description   |
| ---------- | --------- | ---------------- | ------------- |
| id         | UUID      | PK               | Primary key   |
| name       | TEXT      | UNIQUE, NOT NULL | Category name |
| created_at | TIMESTAMP | DEFAULT NOW()    | Created time  |
| updated_at | TIMESTAMP | DEFAULT NOW()    | Updated time  |

Relationship:

- One Skill Category → Many Skills

---

# 10.9 Skills

| Column      | Type      | Constraint               | Description             |
| ----------- | --------- | ------------------------ | ----------------------- |
| id          | UUID      | PK                       | Primary key             |
| category_id | UUID      | FK → skill_categories.id | Skill category          |
| name        | TEXT      | NOT NULL                 | Skill name              |
| icon_name   | TEXT      | NOT NULL                 | Simple Icons identifier |
| created_at  | TIMESTAMP | DEFAULT NOW()            | Created time            |
| updated_at  | TIMESTAMP | DEFAULT NOW()            | Updated time            |

---

# 10.10 Admin Users

| Column           | Type      | Constraint       | Description                |
| ---------------- | --------- | ---------------- | -------------------------- |
| id               | UUID      | PK               | Primary key                |
| supabase_user_id | UUID      | UNIQUE, NOT NULL | User ID from Supabase Auth |
| name             | TEXT      | NOT NULL         | Administrator name         |
| email            | TEXT      | UNIQUE, NOT NULL | Administrator email        |
| created_at       | TIMESTAMP | DEFAULT NOW()    | Created time               |
| updated_at       | TIMESTAMP | DEFAULT NOW()    | Updated time               |

---

# 11. Database Summary

| Table              | Purpose                                    |
| ------------------ | ------------------------------------------ |
| hero               | Homepage hero section                      |
| about              | Personal profile information               |
| experience         | Work, organization, and project experience |
| project_categories | Project categories                         |
| projects           | Portfolio projects                         |
| project_images     | Project gallery                            |
| certificates       | Seminar and achievement certificates       |
| skill_categories   | Skill grouping                             |
| skills             | Technologies and tools                     |
| cv                 | Curriculum Vitae metadata                  |
| admin_users        | Administrator information                  |

Total Tables: **11**

---

# End of Database Design Document

This document serves as the primary reference for implementing the PostgreSQL database in Supabase for the MyPortfolio application.

Future revisions will be documented in the Revision History section.

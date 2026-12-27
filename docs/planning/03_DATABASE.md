# Database Design Document (DDD)

---

# Document Information

| Item         | Value                      |
| ------------ | -------------------------- |
| Project Name | MyPortfolio                |
| Document ID  | MP-DB-001                  |
| Version      | 1.1.0                      |
| Status       | Draft for Review          |
| Author       | Raditya Fahrizal & ChatGPT |
| Created Date | July 2026                  |
| Last Updated | December 2026             |

---

# Revision History

| Version | Date          | Description                                                       | Author                     |
| ------- | ------------- | ----------------------------------------------------------------- | -------------------------- |
| 0.1.0   | July 2026     | Initial Database Design                                           | Raditya Fahrizal & ChatGPT |
| 1.0.0   | July 2026     | Approved Database Design                                          | Raditya Fahrizal & ChatGPT |
| 1.1.0   | December 2026 | Added Figma-backed project tech stack and site presentation data | Raditya Fahrizal & ChatGPT |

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

| Entity             | Purpose |
| ------------------ | ------- |
| Hero               | Homepage hero section and hero social links |
| About              | Personal profile information and contact email |
| Experience         | Experience timeline |
| Project Categories | Categories used by the Projects listing filters |
| Projects           | Portfolio projects and project detail content |
| Project Images     | Screenshot gallery for each project |
| Project Skills     | Many-to-many association between projects and skills used in the Tech Stack panel |
| Certificates       | Seminar and achievement certificates |
| Skill Categories   | Grouping and descriptions of technologies |
| Skills             | Technologies and tools with icon identifiers |
| CV                 | Curriculum Vitae (PDF) |
| Site Settings      | Footer brand name/tagline and contact/social links |
| Admin Users        | Administrator information |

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

## Project Categories

Stores the categories used by the Projects listing filters. `All` is a UI filter option and is not stored as a database category.

### Main Fields

- name
- display_order

---

## Projects

Stores portfolio projects, their listing category, and the metadata used by the Project Detail page.

### Main Fields

- category_id
- title
- slug
- short_description
- full_description
- thumbnail_url
- github_url
- demo_url
- status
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

Stores certificates and their public display metadata.

### Main Fields

- title
- issuer
- issue_date
- certificate_image_url

---

## Skill Categories

Groups technologies into categories and stores the short description shown on each homepage category card.

Example:

- Front-End
- Back-End
- Mobile
- Database
- Tools
- Languages

### Main Fields

- name
- description (optional)
- display_order

---

## Skills

Stores technologies used.

### Main Fields

- category_id
- name
- icon_name
- display_order

Relationship:

- One Skill Category → Many Skills

---

## Project Skills

Associates projects with the skills/technologies displayed in the Project Detail `Tech Stack` panel.

### Main Fields

- project_id
- skill_id
- display_order

Relationship: Projects and Skills have a Many-to-Many relationship through this table.

---

## Site Settings

Stores global presentation settings used by the Footer and Contact section.

### Main Fields

- brand_name
- tagline
- description (optional)
- email (optional)
- instagram_url (optional)
- linkedin_url (optional)
- github_url (optional)

The application uses one active settings record.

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

The following diagram illustrates the relationships between the database entities used by MyPortfolio.

```text
project_categories 1 ─────── N projects
projects           1 ─────── N project_images
projects           1 ─────── N project_skills N ─────── 1 skills
skill_categories   1 ─────── N skills

hero
about
cv
experience
certificates
site_settings
admin_users
```

# 6. Relationship Summary

| Parent             | Child          | Relationship |
| ------------------ | -------------- | ------------ |
| Project Categories | Projects       | One to Many (1:N) |
| Projects           | Project Images | One to Many (1:N) |
| Projects           | Project Skills | One to Many (1:N) |
| Skills             | Project Skills | One to Many (1:N) |
| Skill Categories   | Skills         | One to Many (1:N) |

Projects and Skills have a Many-to-Many relationship through `project_skills`.

Hero, About, Experience, Certificates, CV, Site Settings, and Admin Users are independent entities in Version 1.0 and do not require foreign key relationships.

---

# 7. Relationship Details

## Project Categories → Projects

One project category may be assigned to multiple projects. Each project belongs to one category. A category cannot be deleted while projects still reference it.

Foreign key:

```text
projects.category_id → project_categories.id
```

---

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
Front-End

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

## Projects ↔ Skills through Project Skills

A project may use multiple skills, and a skill may be used by multiple projects. The `project_skills` table stores the association and its display order for the Tech Stack panel on the Project Detail page.

Foreign keys:

```text
project_skills.project_id → projects.id
project_skills.skill_id   → skills.id
```

A project-skill pair must be unique. Deleting a project or skill removes its association records.

---

# 8. Relationship Rules

## Cascade Delete

### Projects

Deleting a project will also delete its project image records and its `project_skills` association records.

```text
Projects

↓

Project Images
```

Storage files should also be removed from Supabase Storage.

---

## Skill Categories

A category cannot be deleted if it still contains skills.

The administrator must move or delete all related skills first. The same restriction applies to project categories that are still assigned to projects.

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
| display_order   | INTEGER   | DEFAULT 0     | Manual display order when needed          |
| created_at      | TIMESTAMP | DEFAULT NOW() | Created time                              |
| updated_at      | TIMESTAMP | DEFAULT NOW() | Updated time                              |

---

# End of Batch 1

---

# 10.5 Project Categories

| Column     | Type      | Constraint       | Description   |
| ---------- | --------- | ---------------- | ------------- |
| id         | UUID      | PK               | Primary key   |
| name          | TEXT      | UNIQUE, NOT NULL | Category name |
| display_order | INTEGER   | DEFAULT 0        | Filter-pill order |
| created_at    | TIMESTAMP | DEFAULT NOW()    | Created time  |
| updated_at | TIMESTAMP | DEFAULT NOW()    | Updated time  |

Relationship:

- One Project Category → Many Projects

---

# 10.6 Projects

| Column            | Type           | Constraint                 | Description                  |
| ----------------- | -------------- | -------------------------- | ---------------------------- |
| id                | UUID           | PK                         | Primary key                  |
| category_id       | UUID           | FK → project_categories.id (RESTRICT) | Project category             |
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
| display_order     | INTEGER        | DEFAULT 0                  | Order in homepage/listing results |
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
| project_id    | UUID      | FK → projects.id (CASCADE) | Related project |
| image_url     | TEXT      | NOT NULL         | Image URL       |
| caption       | TEXT      | NULL             | Image caption   |
| display_order | INTEGER   | NOT NULL         | Image order     |
| created_at    | TIMESTAMP | DEFAULT NOW()    | Created time    |
| updated_at    | TIMESTAMP | DEFAULT NOW()    | Updated time    |

Relationship:

- One Project → Many Project Images

---

# 10.8 Certificates

| Column                | Type      | Constraint    | Description        |
| --------------------- | --------- | ------------- | ------------------ |
| id                    | UUID      | PK            | Primary key        |
| title                 | TEXT      | NOT NULL      | Certificate title  |
| issuer                | TEXT      | NOT NULL      | Certificate issuer |
| issue_date            | DATE      | NOT NULL      | Issue date         |
| certificate_image_url | TEXT      | NOT NULL      | Certificate image  |
| created_at            | TIMESTAMP | DEFAULT NOW() | Created time       |
| updated_at            | TIMESTAMP | DEFAULT NOW() | Updated time       |

---

# End of Batch 2

---

# 10.9 Skill Categories

| Column        | Type      | Constraint       | Description |
| ------------- | --------- | ---------------- | ----------- |
| id            | UUID      | PK               | Primary key |
| name          | TEXT      | UNIQUE, NOT NULL | Category name |
| description   | TEXT      | NULL             | Short category description shown below the category title |
| display_order | INTEGER   | DEFAULT 0        | Category card order |
| created_at    | TIMESTAMP | DEFAULT NOW()    | Created time |
| updated_at    | TIMESTAMP | DEFAULT NOW()    | Updated time |

Relationship:

- One Skill Category → Many Skills

---

# 10.10 Skills

| Column      | Type      | Constraint               | Description             |
| ----------- | --------- | ------------------------ | ----------------------- |
| id          | UUID      | PK                       | Primary key             |
| category_id | UUID      | FK → skill_categories.id (RESTRICT) | Skill category          |
| name        | TEXT      | NOT NULL                 | Skill name              |
| icon_name     | TEXT      | NOT NULL                 | Simple Icons identifier |
| display_order | INTEGER   | DEFAULT 0                | Order within category and All Skills & Tech row |
| created_at    | TIMESTAMP | DEFAULT NOW()            | Created time            |
| updated_at  | TIMESTAMP | DEFAULT NOW()            | Updated time            |

---

# 10.11 Project Skills

| Column        | Type      | Constraint         | Description |
| ------------- | --------- | ------------------ | ----------- |
| id            | UUID      | PK                 | Primary key |
| project_id    | UUID      | FK → projects.id (CASCADE) | Related project |
| skill_id      | UUID      | FK → skills.id (CASCADE) | Related skill/technology |
| display_order | INTEGER   | DEFAULT 0          | Order in the Project Detail Tech Stack panel |
| created_at    | TIMESTAMP | DEFAULT NOW()      | Created time |
| updated_at    | TIMESTAMP | DEFAULT NOW()      | Updated time |

Constraint: `UNIQUE(project_id, skill_id)` prevents duplicate skill assignments for the same project.

---

# 10.12 Site Settings

| Column         | Type      | Constraint | Description |
| -------------- | --------- | ---------- | ----------- |
| id             | UUID      | PK         | Primary key |
| brand_name     | TEXT      | NOT NULL   | Brand/wordmark shown in the Footer |
| tagline        | TEXT      | NOT NULL   | Short statement shown below the brand name |
| description    | TEXT      | NULL       | Optional footer description shown below the tagline |
| email          | TEXT      | NULL       | Optional contact email shown in the Footer |
| instagram_url  | TEXT      | NULL       | Optional Instagram profile link |
| linkedin_url   | TEXT      | NULL       | Optional LinkedIn profile link |
| github_url     | TEXT      | NULL       | Optional GitHub profile link |
| created_at     | TIMESTAMP | DEFAULT NOW() | Created time |
| updated_at     | TIMESTAMP | DEFAULT NOW() | Updated time |

The application uses one active `site_settings` record. Other optional fields hidden when empty.

---

# 10.13 Admin Users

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

| Table              | Purpose |
| ------------------ | ------- |
| hero               | Homepage hero section and social links |
| about              | Personal profile information and email |
| experience         | Work, organization, and project experience |
| project_categories | Project categories used by listing filters |
| projects           | Portfolio project content |
| project_images     | Project screenshot gallery |
| project_skills     | Project-to-skill associations for detail-page Tech Stack |
| certificates       | Seminar and achievement certificates |
| skill_categories   | Skill groups, descriptions, and category order |
| skills             | Technologies and tools with icon identifiers |
| cv                 | Curriculum Vitae metadata |
| site_settings      | Global presentation settings: brand name, tagline, footer description, contact email, Instagram, LinkedIn, GitHub URLs |
| admin_users        | Administrator information |

Total Tables: **13**

---

# End of Database Design Document

This document serves as the primary reference for implementing the PostgreSQL database in Supabase for the MyPortfolio application.

Future revisions will be documented in the Revision History section.

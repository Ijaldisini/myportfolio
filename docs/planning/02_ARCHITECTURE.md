# Software Architecture Document (SAD)

---

# Document Information

| Item         | Value                      |
| ------------ | -------------------------- |
| Project Name | MyPortfolio                |
| Document ID  | MP-ARC-001                 |
| Version      | 1.0.0                      |
| Status       | Approved                   |
| Author       | Raditya Fahrizal & ChatGPT |
| Created Date | July 2026                  |
| Last Updated | July 2026                  |

---

# Revision History

| Version | Date      | Description                          | Author                     |
| ------- | --------- | ------------------------------------ | -------------------------- |
| 0.1.0   | July 2026 | Initial Software Architecture        | Raditya Fahrizal & ChatGPT |
| 0.1.0   | July 2026 | Final Software Architecture Approved | Raditya Fahrizal & ChatGPT |

---

# Table of Contents

1. Architecture Overview
2. Architecture Principles
3. Technology Stack
4. High-Level Architecture
5. Application Layers
6. Directory Structure
7. Routing Architecture
8. Data Flow
9. Authentication Flow
10. Database Architecture
11. File Storage
12. State Management
13. Error Handling
14. Security Architecture
15. Deployment Architecture
16. Coding Standards
17. Scalability Plan
18. Future Architecture

---

# 1. Architecture Overview

## Purpose

This document defines the software architecture of the MyPortfolio application.

It serves as the primary technical reference for implementation and ensures consistency throughout development.

---

## System Overview

MyPortfolio is a modern full-stack web application built using **Next.js Fullstack**.

The application consists of:

- Public Portfolio Website
- Admin Content Management System (CMS)
- API Layer (Next.js Route Handlers)
- PostgreSQL Database (Supabase)
- Supabase Storage

All components are maintained within a single repository.

---

## Architecture Style

The project adopts a layered architecture to separate responsibilities and improve maintainability.

The architecture emphasizes:

- Separation of Concerns
- Reusability
- Scalability
- Maintainability

---

# 2. Architecture Principles

The project follows these principles:

## Single Repository

Frontend and backend are developed within one Next.js project.

---

## Modular Design

Each feature is isolated into its own module.

Examples:

- Hero
- About
- Projects
- Certificates
- Skills

---

## Component Reusability

Reusable UI components should be preferred over duplicated implementations.

---

## Clean Separation

UI, business logic, and data access should remain independent.

---

## API-First

All data communication should occur through internal API routes instead of direct database access from UI components.

---

## Database-Driven Content

Every public page should retrieve data dynamically from the database.

No portfolio content should be hardcoded.

---

# 3. Technology Stack

| Layer           | Technology              |
| --------------- | ----------------------- |
| Framework       | Next.js 16 (App Router) |
| Language        | TypeScript              |
| Styling         | Tailwind CSS            |
| UI Components   | shadcn/ui               |
| Icons           | Lucide React            |
| Backend         | Next.js Route Handlers  |
| Database        | PostgreSQL (Supabase)   |
| Authentication  | Supabase Auth           |
| Storage         | Supabase Storage        |
| Deployment      | Vercel                  |
| Version Control | Git & GitHub            |

---

# 4. High-Level Architecture

The application follows a modular layered architecture.

```text
                        Browser
                           │
                           ▼
                  Next.js App Router
                           │
          ┌────────────────┴────────────────┐
          ▼                                 ▼
     Public Website                    Admin CMS
          │                                 │
          └────────────────┬────────────────┘
                           ▼
                      API Routes
                           │
                           ▼
                      Controllers
                           │
                           ▼
                        Services
                           │
                           ▼
                     Repositories
                           │
                           ▼
                 Supabase PostgreSQL
                           │
                           ▼
                   Supabase Storage
```

---

# 5. Application Layers

## Presentation Layer

Responsible for rendering UI and handling user interaction.

Components:

- Next.js App Router
- React Components
- Tailwind CSS
- shadcn/ui

---

## API Layer

Responsible for exposing internal REST API endpoints.

Responsibilities:

- Receive requests
- Return responses
- Delegate processing to controllers

---

## Controller Layer

Responsible for:

- Request validation
- Calling services
- Formatting responses

Controllers should not contain business logic.

---

## Service Layer

Responsible for business logic.

Examples:

- Create Project
- Publish Certificate
- Update Hero
- Upload CV

---

## Repository Layer

Responsible for database communication only.

Responsibilities:

- Query data
- Insert data
- Update data
- Delete data

---

## Database Layer

Supabase PostgreSQL stores all application data.

Supabase Storage stores:

- Images
- PDFs
- Assets

---

# 6. Directory Structure

```text
myportfolio/
│
├── docs/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │
│   ├── components/
│   │
│   ├── features/
│   │   ├── hero/
│   │   ├── about/
│   │   ├── experience/
│   │   ├── projects/
│   │   ├── certificates/
│   │   ├── skills/
│   │   └── dashboard/
│   │
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── lib/
│   ├── hooks/
│   ├── utils/
│   ├── types/
│   └── constants/
│
├── middleware.ts
├── package.json
└── tsconfig.json
```

---

# 7. Module Organization

Every feature follows the same structure.

Example:

```text
features/
└── projects/
    ├── components/
    ├── schemas/
    ├── validations/
    ├── services/
    ├── types/
    ├── hooks/
    ├── constants/
    └── index.ts
```

This structure keeps each feature isolated and easier to maintain.

---

# 8. Routing Architecture

## Public Routes

| Route            | Description    |
| ---------------- | -------------- |
| /                | Homepage       |
| /projects        | Project List   |
| /projects/[slug] | Project Detail |

---

## Admin Routes

| Route               | Description            |
| ------------------- | ---------------------- |
| /myadmin/login        | Login                  |
| /myadmin              | Dashboard              |
| /myadmin/hero         | Hero Management        |
| /myadmin/about        | About Management       |
| /myadmin/experience   | Experience Management  |
| /myadmin/projects     | Project Management     |
| /myadmin/certificates | Certificate Management |
| /myadmin/skills       | Skills Management      |
| /myadmin/settings     | Settings               |

---

## API Routes

```text
/api

├── auth
├── hero
├── about
├── experience
├── projects
├── certificates
├── skills
├── settings
└── upload
```

Each API route communicates with its corresponding controller.

---

# 9. Request Lifecycle

Every request follows the same processing flow.

```text
Browser
    │
    ▼
React Component
    │
    ▼
API Route
    │
    ▼
Controller
    │
    ▼
Service
    │
    ▼
Repository
    │
    ▼
Supabase
    │
    ▼
Response
    │
    ▼
React UI
```

## Responsibilities

| Layer      | Responsibility      |
| ---------- | ------------------- |
| React      | Display data        |
| API Route  | Receive request     |
| Controller | Validate request    |
| Service    | Business logic      |
| Repository | Database operations |
| Supabase   | Data storage        |

---

# 10. Authentication Flow

Authentication is only required for administrators.

Public visitors can access all portfolio pages without logging in.

## Authentication Flow

```text
Admin

│

▼

Login Page

│

▼

Supabase Auth

│

▼

Access Token

│

▼

Middleware Validation

│

▼

Admin Dashboard
```

## Protected Routes

```text
/myadmin
/myadmin/hero
/myadmin/about
/myadmin/experience
/myadmin/projects
/myadmin/certificates
/myadmin/skills
/myadmin/settings
```

Unauthenticated users are redirected to:

```text
/myadmin/login
```

---

# 11. Database Flow

The application never accesses Supabase directly from the UI.

```text
React UI

↓

API Route

↓

Controller

↓

Service

↓

Repository

↓

Supabase
```

Benefits:

- Better security
- Easier testing
- Cleaner architecture
- Centralized business logic

---

# 12. File Storage

All uploaded assets are stored in Supabase Storage.

## Storage Buckets

| Bucket       | Purpose            |
| ------------ | ------------------ |
| hero         | Hero images        |
| profile      | Profile photo      |
| projects     | Project gallery    |
| certificates | Certificate images |
| resumes      | CV                 |
| assets       | General assets     |

---

## Supported File Types

Images

- JPG
- PNG
- WEBP
- SVG

Documents

- PDF

---

## Upload Rules

- Maximum image size: 5 MB
- Maximum PDF size: 10 MB
- File names should be generated automatically using UUID.

---

# 13. State Management

The application uses lightweight state management.

## Local State

Use React State.

```text
useState()
```

---

## Server State

Use TanStack Query.

Responsibilities:

- Fetch API
- Cache API
- Refetch
- Mutation

---

## Global State

Use Zustand.

Used only for:

- Authentication
- Sidebar
- Theme (Future)

Avoid storing server data in Zustand.

---

# 14. Error Handling

Errors should be handled consistently across the application.

## API Response Format

Success

```json
{
  "success": true,
  "data": {}
}
```

Error

```json
{
  "success": false,
  "message": "Project not found."
}
```

---

## Error Categories

| Code | Description           |
| ---- | --------------------- |
| 400  | Bad Request           |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Not Found             |
| 422  | Validation Error      |
| 500  | Internal Server Error |

---

# 15. Logging Strategy

Development

- Console logging allowed.

Production

- Avoid console.log().
- Log only important errors.
- Never expose sensitive information.

---

# End of Part 3

---

# 16. Security Architecture

Security is implemented at multiple layers.

## Authentication

- Supabase Authentication
- Session-based authentication
- Protected admin routes
- Middleware validation

---

## Authorization

Only administrators can access:

- Dashboard
- Hero Management
- About Management
- Experience Management
- Project Management
- Certificate Management
- Skills Management
- Settings

Public visitors only have read access.

---

## Environment Variables

Sensitive credentials must never be hardcoded.

Example:

```env
NEXT_PUBLIC_SUPABASE_URL=

NEXT_PUBLIC_SUPABASE_ANON_KEY=

SUPABASE_SERVICE_ROLE_KEY=
```

Only `NEXT_PUBLIC_*` variables are exposed to the browser.

---

## Security Rules

- Validate every request.
- Sanitize user input.
- Validate uploaded files.
- Never expose Service Role Key.
- Enable Row Level Security (RLS).

---

# 17. Deployment Architecture

The application is deployed using Vercel.

```text
GitHub
   │
   ▼
Vercel
   │
   ▼
Next.js Fullstack
   │
   ▼
Supabase
```

---

## Deployment Flow

Developer

↓

Git Push

↓

GitHub

↓

Vercel Build

↓

Production

---

## Environment

Development

```text
localhost:3000
```

Production

```text
https://your-domain.com
```

---

# 18. Coding Standards

## General Principles

- Use TypeScript.
- Prefer functional components.
- Keep functions small.
- Avoid duplicated code.
- Use meaningful names.

---

## Component Rules

Good

```text
ProjectCard.tsx

HeroSection.tsx

CertificateGrid.tsx
```

Bad

```text
Card1.tsx

NewComponent.tsx

Test.tsx
```

---

## Function Rules

Good

```ts
createProject();

updateHero();

deleteCertificate();
```

Bad

```ts
doSomething();

run();

execute();
```

---

## File Naming

| Item      | Convention                  |
| --------- | --------------------------- |
| Component | PascalCase                  |
| Hook      | camelCase with `use` prefix |
| Utility   | camelCase                   |
| Type      | PascalCase                  |
| Constants | UPPER_SNAKE_CASE            |

---

# 19. Naming Conventions

## Database

```text
snake_case
```

Example

```text
created_at

project_images

updated_at
```

---

## API

```text
kebab-case
```

Example

```text
/api/project-images
```

---

## React

```text
PascalCase
```

Example

```text
ProjectCard

HeroSection

AboutSection
```

---

## Variables

```text
camelCase
```

Example

```ts
projectTitle;

createdAt;

imageUrl;
```

---

# 20. Scalability Plan

Version 1.0 is designed for a single administrator.

Future scalability includes:

- Multi-admin support
- Role-based access control
- Blog module
- Visitor analytics
- Contact form
- Multi-language support
- Theme customization

The architecture should support these features without major refactoring.

---

# 21. Future Architecture

Possible future improvements:

- Redis caching
- Background jobs
- Email service
- Cloudflare CDN
- AI-powered portfolio assistant
- Microservices (if required)

Current architecture intentionally remains simple until scaling becomes necessary.

---

# 22. Architecture Decision Records (ADR)

The following architectural decisions are officially adopted.

| ID      | Decision                 | Status   |
| ------- | ------------------------ | -------- |
| ADR-001 | Single Repository        | Accepted |
| ADR-002 | Next.js Fullstack        | Accepted |
| ADR-003 | Feature-Based Structure  | Accepted |
| ADR-004 | Layered Architecture     | Accepted |
| ADR-005 | Supabase as Database     | Accepted |
| ADR-006 | Supabase Storage         | Accepted |
| ADR-007 | Vercel Deployment        | Accepted |
| ADR-008 | TanStack Query           | Accepted |
| ADR-009 | Zustand for Global State | Accepted |
| ADR-010 | Zod Validation           | Accepted |
| ADR-011 | React Hook Form          | Accepted |

---

# 23. Final Approval

| Item                    | Status   |
| ----------------------- | -------- |
| Architecture Principles | Approved |
| Folder Structure        | Approved |
| Request Flow            | Approved |
| Authentication Flow     | Approved |
| Deployment Strategy     | Approved |
| Development Ready       | ✅ Yes   |

---

# End of Document

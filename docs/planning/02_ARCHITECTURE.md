# Software Architecture Document (SAD)

---

# Document Information

| Item         | Value                      |
| ------------ | -------------------------- |
| Project Name | MyPortfolio                |
| Document ID  | MP-ARC-001                 |
| Version      | 1.1.0                      |
| Status       | Draft for Review          |
| Author       | Raditya Fahrizal & ChatGPT |
| Created Date | July 2026                  |
| Last Updated | December 2026             |

---

# Revision History

| Version | Date          | Description                                                | Author                     |
| ------- | ------------- | ---------------------------------------------------------- | -------------------------- |
| 0.1.0   | July 2026     | Initial Software Architecture                             | Raditya Fahrizal & ChatGPT |
| 1.0.0   | July 2026     | Final Software Architecture Approved                      | Raditya Fahrizal & ChatGPT |
| 1.1.0   | December 2026 | Aligned public rendering and API access paths with project and Figma | Raditya Fahrizal & ChatGPT |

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

## Separate Public and Admin Data Access

The application uses two access paths according to the rendering context:

- Public pages use Next.js Server Components and feature query functions. They call the Controller → Service → Repository layers on the server without making an HTTP request to the application's own `/api` routes.
- Admin CMS interactions that originate in the browser use Next.js Route Handlers (`/api/*`). Route Handlers delegate to Controller → Service → Repository. Mutating endpoints require administrator authentication.

UI components must never access Prisma or Supabase directly.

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

The application follows a modular layered architecture with separate data-access paths for the public website and the Admin CMS.

```text
                                  Browser
                                     │
                                     ▼
                            Next.js App Router
                         ┌───────────┴───────────┐
                         ▼                       ▼
                 Public Website              Admin CMS
                (Server Components)       (Client Components)
                         │                       │
                  Feature Queries          API Route Handlers
                         │                    (/api/*)
                         │                       │
                         └───────────┬───────────┘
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
                             PostgreSQL (Supabase)
                                     │
                                     ▼
                              Supabase Storage
```

Public Server Components do not call the application's own API endpoints to retrieve data. Browser-driven CMS actions use API Route Handlers.

# 5. Application Layers

## Presentation Layer

Responsible for rendering UI and handling user interaction.

Components:

- Next.js App Router
- Public Server Components and Admin Client Components
- React Components
- Tailwind CSS
- shadcn/ui

Public-page data is loaded through server-side feature queries. Browser-driven CMS actions use the API Layer.

---

## API Layer

Responsible for exposing internal REST API endpoints used by browser-driven Admin CMS interactions.

Responsibilities:

- Receive and validate HTTP method, body, and query input.
- Apply authentication/authorization for protected mutations.
- Delegate processing to controllers.
- Return consistent JSON responses.

Public Server Components do not call these internal endpoints merely to retrieve data for the same application; they use server-side feature queries.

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
│   │   │   └── queries/
│   │   ├── about/
│   │   │   └── queries/
│   │   ├── experience/
│   │   │   └── queries/
│   │   ├── projects/
│   │   │   └── queries/
│   │   ├── certificates/
│   │   │   └── queries/
│   │   ├── skills/
│   │   │   └── queries/
│   │   ├── site-settings/
│   │   │   └── queries/
│   │   └── dashboard/
│   │
│   ├── controllers/
│   ├── services/
│   ├── repositories/
│   ├── lib/
│   ├── hooks/
│   ├── utils/
│   ├── types/
│   ├── constants/
│   └── proxy.ts
│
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
| /                | Homepage with anchored sections: Home, About, Experience, Skills, Current Projects, Certificates, Contact |
| /projects        | Project Gallery with category filters and pagination |
| /projects/[slug] | Project Detail with project summary, actions, hero image, information panels, and screenshot gallery |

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
├── experiences
├── project-categories
├── projects
├── certificates
├── skill-categories
├── skills
├── cv
├── settings
├── dashboard
└── upload
```

API routes use resource-based paths such as `/api/hero`, `/api/projects`, `/api/skills`, and `/api/settings`. Public GET operations and administrator-only mutations may share the same resource path; mutations must validate the administrator session. Public Server Components use feature queries instead of self-fetching these API routes.

---

# 9. Request Lifecycle

The request path depends on whether data is rendered by the public website or requested by the Admin CMS.

### Public Website — Server Read

```text
Next.js Server Component
        │
        ▼
Feature Query
        │
        ▼
Controller → Service → Repository
        │
        ▼
Prisma / Supabase
        │
        ▼
Server-rendered page
```

### Admin CMS — Browser Request

```text
Admin Client Component
        │
        ▼
API Route Handler (/api/*)
        │
        ▼
Controller → Service → Repository
        │
        ▼
Prisma / Supabase
        │
        ▼
JSON Response → Admin UI
```

### Responsibilities

| Layer | Public website | Admin CMS |
|---|---|---|
| Presentation | Server Components render sections and pages | Client Components handle forms and interactions |
| Feature Query | Calls server-side controllers for reads | Not required for browser mutations |
| API Route | Not used for same-app server reads | Receives browser requests and returns JSON |
| Controller | Coordinates public read requests | Validates and coordinates API requests |
| Service | Business logic | Business logic |
| Repository | Database operations | Database operations |
| Data/Storage | PostgreSQL and Supabase Storage | PostgreSQL and Supabase Storage |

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

Proxy Validation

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

The UI never accesses Prisma or Supabase directly. Both public and admin paths reuse the same Controller, Service, and Repository layers:

```text
Public: Server Component → Feature Query → Controller → Service → Repository → Database
Admin:  Client Component → API Route → Controller → Service → Repository → Database
```

Benefits:

- Better security
- Easier testing
- Cleaner architecture
- Centralized business logic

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

For browser-driven Admin CMS screens, use TanStack Query when client-side API caching/refetching is required.

Responsibilities:

- Fetch admin API data
- Cache API responses
- Refetch after mutations
- Manage mutation states

Public Server Components use server-side feature query functions and do not need to call the same application's API routes for page reads.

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
- Proxy validation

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

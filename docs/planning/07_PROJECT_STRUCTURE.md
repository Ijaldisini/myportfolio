# Project Structure

---

# Document Information

| Item         | Value                      |
| ------------ | -------------------------- |
| Project Name | MyPortfolio                |
| Document ID  | MP-PS-001                  |
| Version      | 1.0.0                      |
| Status       | Approved                   |
| Author       | Raditya Fahrizal & ChatGPT |
| Created Date | July 2026                  |
| Last Updated | July 2026                  |

---

# Revision History

| Version | Date      | Description               | Author                     |
| ------- | --------- | ------------------------- | -------------------------- |
| 1.0.0   | July 2026 | Initial Project Structure | Raditya Fahrizal & ChatGPT |

---

# Table of Contents

1. Purpose
2. Tech Stack
3. Root Directory
4. Folder Responsibilities
5. Naming Convention
6. Import Rules
7. Development Workflow

---

# 1. Purpose

This document defines the folder structure and development conventions used throughout the MyPortfolio project.

The objectives are:

- Maintain a clean architecture.
- Keep files organized.
- Improve scalability.
- Simplify maintenance.
- Ensure consistency across the project.

This document acts as the implementation guide for organizing the codebase.

---

# 2. Technology Stack

## Framework

- Next.js 16 (App Router)

---

## Language

- TypeScript

---

## Styling

- Tailwind CSS
- shadcn/ui
- Framer Motion

---

## Backend

- Next.js Route Handlers

---

## Database

- PostgreSQL (Supabase)

---

## Authentication

- Supabase Auth

---

## Storage

- Supabase Storage

---

## ORM

- Prisma ORM

---

## Deployment

- Vercel

---

# 3. Project Principles

The project follows these principles:

- Feature-based architecture
- Reusable components
- Separation of concerns
- Mobile-first development
- Component-driven UI
- Performance-first approach
- Accessibility-first
- Clean Code

---

# 4. Root Directory

```text
myportfolio/

├── app/
├── components/
├── features/
├── hooks/
├── lib/
├── services/
├── types/
├── utils/
├── constants/
├── config/
├── prisma/
├── public/
├── middleware/
├── docs/
├── scripts/
├── .gitignore
├── .env.local
├── .env.example
├── components.json
├── package.json
├── tsconfig.json
├── next.config.ts
├── eslint.config.mjs
├── postcss.config.mjs
└── README.md
```

Folder Structure Philosophy

- components/ stores globally reusable UI components.
- features/ stores feature-specific modules.
- lib/ stores shared libraries and configurations.
- services/ stores external integrations.
- hooks/ stores reusable React hooks.
- utils/ stores helper functions.
- types/ stores shared TypeScript types.
- constants/ stores application constants.

---

# End of Part 1

# Part 2 — Folder Responsibilities

---

# 5. App Directory

The project uses the Next.js App Router.

```text
app/

├── (public)/
├── (admin)/
├── api/
├── globals.css
├── layout.tsx
├── loading.tsx
├── not-found.tsx
└── page.tsx
```

---

## (public)

Contains all public-facing pages.

Examples

- Home
- About
- Projects
- Certificates
- Contact

---

## (admin)

Contains all CMS pages.

Route

```text
/myadmin
```

Examples

- Dashboard
- Hero
- About
- Projects
- Certificates
- Settings

---

## api

Contains Next.js Route Handlers.

Examples

```text
/api/projects

/api/certificates

/api/upload

/api/auth
```

---

# 6. Components Directory

Contains globally reusable UI components.

```text
components/

├── ui/
├── glass/
├── layout/
├── navigation/
├── feedback/
├── forms/
└── shared/
```

Rules

- No business logic.
- Fully reusable.
- Feature independent.

Examples

- GlassButton
- GlassCard
- Navbar
- Badge
- Modal

---

# 7. Features Directory

Contains feature-specific modules.

```text
features/

├── hero/
├── about/
├── experience/
├── skills/
├── projects/
├── certificates/
├── contact/
└── dashboard/
```

Every feature follows the same internal structure.

Example

```text
projects/

components/
hooks/
services/
actions/
types/
constants/
utils/
validations/
index.ts
```

Rules

- Encapsulate all feature logic.
- Avoid cross-feature dependencies.
- Export only necessary modules.

# Feature Extraction Rule

A module should only be moved into the global `components/` directory when it is reused by three or more features.

Otherwise, keep it inside its own feature folder.

Rule of Three

1 Feature → Keep Local

2 Features → Still Local

3+ Features → Move to Global Components

---

# 8. Lib Directory

Contains shared libraries and application configurations.

Examples

```text
lib/

auth/

motion/

prisma/

supabase/

validators/

metadata.ts
```

---

# End of Part 2

# Part 3 — Shared Directories

---

# 9. Services Directory

The services directory contains integrations with external services.

```text
services/

├── auth.service.ts
├── project.service.ts
├── certificate.service.ts
├── upload.service.ts
└── settings.service.ts
```

Rules

- Handle external communication.
- Do not contain UI logic.
- Can be reused by multiple features.

Services should communicate with:

- Route Handlers
- Supabase
- External APIs

Services should never contain UI rendering logic.

---

# 10. Hooks Directory

Contains reusable custom React hooks.

```text
hooks/

├── useDebounce.ts
├── useMediaQuery.ts
├── useLocalStorage.ts
├── useMounted.ts
└── useScrollSpy.ts
```

Rules

- Reusable across the application.
- Independent from specific features.

---

# 11. Types Directory

Contains shared TypeScript types.

```text
types/

├── project.ts
├── certificate.ts
├── experience.ts
├── skill.ts
├── contact.ts
└── common.ts
```

Rules

- Shared interfaces only.
- Feature-specific types remain inside their respective feature.

---

# 12. Utils Directory

Contains helper functions.

```text
utils/

├── formatDate.ts
├── formatFileSize.ts
├── slugify.ts
├── generateMeta.ts
├── cn.ts
└── downloadFile.ts
```

Rules

- Pure functions only.
- No business logic.

---

# 13. Constants Directory

Stores application-wide constants.

```text
constants/

├── routes.ts
├── metadata.ts
├── social-links.ts
├── animation.ts
├── colors.ts
└── pagination.ts
```

Rules

- Avoid hardcoded values.
- Keep values centralized.

Constants must never contain application logic.

Only store immutable values.

---

# 14. Config Directory

Stores global application configurations.

```text
config/

├── navigation.ts
└── site.ts
```

Responsibilities

- Store global navigation.
- Store site metadata.
- Store global SEO configuration.
- Store application identity.

Rules

- Only global configurations belong here.
- Feature-specific configurations remain inside their respective feature folders.
- Avoid placing static values that belong in `constants/`.

````

Configuration files may export objects or arrays only.

Avoid placing executable business logic inside config files.

---

# 15. Prisma Directory

Contains Prisma configuration.

```text
prisma/

├── schema.prisma
├── migrations/
└── seed.ts
````

Responsibilities

- Database schema.
- Database migrations.
- Initial seed data.

---

# 16. Public Directory

Stores static assets.

```text
public/

├── images/
├── icons/
├── favicon/
├── logos/
└── og/

robots.ts
manifest.webmanifest
```

Rules

- Static assets only.
- User-uploaded files are stored in Supabase Storage.

---

# 17. Docs Directory

Stores project documentation.

```text
docs/

├── planning/
├── api/
├── deployment/
├── assets/
└── images/
```

Purpose

Maintain all project documentation in one place.

---

# 18. Scripts Directory

Contains development scripts.

Examples

```text
scripts/

generate-sitemap.ts

generate-og.ts

cleanup-storage.ts

seed-storage.ts
```

Rules

- Development tools only.
- Never imported into production code.

---

# End of Part 3

# 19. Dependency Flow

```text
config
      │
constants
      │
utils
      │
services
      │
features
      │
components
      │
app
```

Rules

- Lower layers must not depend on higher layers.
- Features may use shared components.
- Shared components must never import feature modules.
- App is responsible for composing the application.

```

```

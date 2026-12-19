# Project Structure

---

## Document Information

| Item | Value |
|---|---|
| Project Name | MyPortfolio |
| Document ID | MP-PS-001 |
| Version | 1.1.0 |
| Status | Draft for Review |
| Author | Raditya Fahrizal & ChatGPT |
| Created Date | July 2026 |
| Last Updated | December 2026 |

---

## Revision History

| Version | Date | Description | Author |
|---|---|---|---|
| 1.0.0 | July 2026 | Initial Project Structure | Raditya Fahrizal & ChatGPT |
| 1.1.0 | December 2026 | Aligned directory structure, routing, feature queries, and reusable UI components with the revised Architecture, API Specification, UI Guideline, and Design System | Raditya Fahrizal & ChatGPT |

---

## Table of Contents

1. Purpose and Project Principles
2. Technology Stack
3. Root Directory
4. Application Directory (`src/app`)
5. Components Directory
6. Features Directory
7. Application Layers
8. Shared Directories
9. Prisma and Static Assets
10. Documentation Directory
11. Naming and Import Conventions
12. Dependency and Data Flow
13. Development Workflow

---

# 1. Purpose and Project Principles

This document defines the directory structure and code-organization conventions used throughout MyPortfolio. It is the implementation reference for organizing the repository and must remain consistent with:

- `01_PRD.md` — product scope and functional requirements.
- `02_ARCHITECTURE.md` — application layers, routing, and data flow.
- `03_DATABASE.md` — database entities and relationships.
- `04_API_SPEC.md` — Route Handler paths and request conventions.
- `05_UI_GUIDELINE.md` — visual and responsive requirements.
- `06_DESIGN_SYSTEM.md` — reusable component hierarchy and component folders.

The project follows these principles:

- Feature-based organization.
- Separation of presentation, business logic, and data access.
- Reusable and composable UI components.
- Server-side data reads for public pages.
- API Route Handlers for browser-driven Admin CMS requests.
- Mobile-first, accessible, and performance-conscious implementation.
- Add folders and files when a feature needs them; do not create empty structures solely to match an example tree.

---

# 2. Technology Stack

The directory structure supports the technology choices documented in `02_ARCHITECTURE.md` and the database implementation described in `03_DATABASE.md`.

| Area | Technology / Convention |
|---|---|
| Framework | Next.js 16 — App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui and project Design System components |
| UI Icons | Lucide React |
| Backend | Next.js Route Handlers |
| Business Logic | Controller and Service layers |
| Data Access | Repository layer and Prisma ORM |
| Database | PostgreSQL hosted on Supabase |
| Authentication | Supabase Auth |
| File Storage | Supabase Storage |
| Deployment | Vercel |
| Version Control | Git and GitHub |

The UI Guidelines specify motion and interaction behavior. This document does not mandate an additional animation library; use the styling and animation approach already configured in the project unless that technology is formally added to the architecture.

---

# 3. Root Directory

MyPortfolio uses the `src/` directory for application source code. The root-level structure is:

```text
myportfolio/
│
├── docs/
├── prisma/
│   └── schema.prisma
├── public/
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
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
├── .env.example
├── .gitignore
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── README.md
```

`.env.local` may exist in a developer's local environment but must not be committed to Git. Only variable names and safe placeholders belong in `.env.example`; never put real secrets in documentation or source control.

## 3.1 Root Folder Responsibilities

| Directory | Responsibility |
|---|---|
| `docs/` | Project planning, design, and development documentation. |
| `prisma/` | Prisma schema used by the database access layer. |
| `public/` | Static files served directly by the application. |
| `src/` | Next.js application source code. |

---

# 4. Application Directory (`src/app`)

The application uses the Next.js App Router. The `app/` directory contains route pages, layouts, loading and error boundaries, and API Route Handlers.

```text
src/app/
│
├── api/
│   ├── auth/
│   ├── hero/
│   ├── about/
│   ├── experiences/
│   ├── project-categories/
│   ├── projects/
│   │   ├── route.ts
│   │   ├── [id]/
│   │   │   ├── route.ts
│   │   │   ├── thumbnail/route.ts
│   │   │   └── images/
│   │   │       ├── route.ts
│   │   │       └── [imageId]/route.ts
│   │   └── by-slug/
│   │       └── [slug]/
│   │           ├── route.ts
│   │           └── images/route.ts
│   ├── certificates/
│   ├── skill-categories/
│   ├── skills/
│   ├── cv/
│   ├── settings/
│   ├── dashboard/
│   └── upload/
│
├── myadmin/
│   ├── login/page.tsx
│   ├── page.tsx
│   ├── hero/page.tsx
│   ├── about/page.tsx
│   ├── experience/page.tsx
│   ├── projects/page.tsx
│   ├── certificates/page.tsx
│   ├── skills/page.tsx
│   └── settings/page.tsx
│
├── projects/
│   ├── page.tsx
│   └── [slug]/page.tsx
│
├── globals.css
├── layout.tsx
├── loading.tsx
├── not-found.tsx
└── page.tsx
```

This tree follows the public and Admin routes in `02_ARCHITECTURE.md` and the API paths in `04_API_SPEC.md`. Add route files such as `error.tsx` or nested layouts only when the application needs them.

## 4.1 Public Pages

| File / Route | Responsibility |
|---|---|
| `src/app/page.tsx` (`/`) | Homepage composed of Hero, About, Experience, Skills & Tech, Current Projects, Certificates, and Contact sections. |
| `src/app/projects/page.tsx` (`/projects`) | Project Gallery with category filters and pagination. |
| `src/app/projects/[slug]/page.tsx` (`/projects/[slug]`) | Project Detail page with project actions, main image, About This Project content, Tech Stack, Project Information, and screenshot gallery. |

Homepage sections are composed according to the approved Figma references and `05_UI_GUIDELINE.md`. Do not create separate public routes for sections that are intended to be anchored sections on the homepage.

## 4.2 Admin Pages

The Admin CMS uses the `/myadmin` route prefix. The root `/myadmin` page is the dashboard. The `src/proxy.ts` file handles the Next.js request interception and Supabase session-based route protection described in `02_ARCHITECTURE.md`.

## 4.3 API Route Handlers

API Route Handlers live under `src/app/api/`. Use the resource-based paths defined in `04_API_SPEC.md`:

- Public read operations and administrator mutations may share a resource path.
- Administrator mutations must validate the authenticated administrator session.
- Project public detail reads use `/api/projects/by-slug/[slug]`.
- Project update and media-management routes use the project UUID under `/api/projects/[id]`.
- Do not create separate `/api/public/*` and `/api/myadmin/*` namespaces.
- Do not create a contact-message endpoint in Version 1.0; the Figma contact form is visual-only and its backend is out of scope in the PRD.

The route tree above is an organizational reference. Keep each handler in a `route.ts` file at the matching path, as required by the Next.js App Router.

---

# 5. Components Directory

`src/components/` stores reusable presentation components. Its categories follow `06_DESIGN_SYSTEM.md`.

```text
src/components/
│
├── ui/
│   ├── Button.tsx
│   ├── IconButton.tsx
│   ├── Input.tsx
│   ├── Textarea.tsx
│   ├── Badge.tsx
│   ├── Divider.tsx
│   └── Skeleton.tsx
│
├── glass/
│   ├── GlassCard.tsx
│   ├── GlassPanel.tsx
│   ├── GlassButton.tsx
│   ├── GlassInput.tsx
│   └── GlassModal.tsx
│
├── layout/
│   ├── Container.tsx
│   ├── Section.tsx
│   ├── Grid.tsx
│   └── Stack.tsx
│
├── navigation/
│   ├── Navbar.tsx
│   ├── NavLink.tsx
│   ├── Breadcrumb.tsx
│   └── Pagination.tsx
│
├── cards/
│   ├── ProjectCard.tsx
│   ├── CertificateCard.tsx
│   ├── ExperienceCard.tsx
│   ├── SkillCategoryCard.tsx
│   ├── TechIconTile.tsx
│   ├── ProjectInfoPanel.tsx
│   └── ContactMethodItem.tsx
│
├── sections/
│   ├── HeroSection.tsx
│   ├── AboutSection.tsx
│   ├── ExperienceSection.tsx
│   ├── SkillsSection.tsx
│   ├── ProjectsSection.tsx
│   ├── CertificatesSection.tsx
│   └── ContactSection.tsx
│
├── forms/
│   ├── ContactForm.tsx
│   └── SearchFilter.tsx
│
├── feedback/
│   ├── Toast.tsx
│   ├── Alert.tsx
│   ├── EmptyState.tsx
│   └── LoadingScreen.tsx
│
├── icons/
└── shared/
    ├── SocialLinks.tsx
    └── Footer.tsx
```

The tree describes the component categories and examples in the Design System. It does not require every file to be created at once. Create a component when the related UI is implemented.

## 5.1 Component Rules

- Shared components contain presentation and reusable interaction behavior, not database queries or business logic.
- Feature data is supplied through props or composed by a page/section component.
- Components must follow the color, typography, spacing, glass surface, and responsive tokens in `05_UI_GUIDELINE.md` and `06_DESIGN_SYSTEM.md`.
- Use `ProjectCard` for both homepage featured projects and the Projects listing to preserve visual consistency.
- Use `ProjectInfoPanel` and the project's Tech Stack presentation on the Project Detail page; do not add Architecture or Lessons Learned panels unless the Figma design is revised.
- `ContactForm` represents the visual form only in Version 1.0. It must not imply message submission, persistence, or email delivery.
- Use an anchor for navigation and an actual button for an action.
- Shared components must not import feature modules, controllers, repositories, or Prisma.

---

# 6. Features Directory

`src/features/` groups feature-specific code and server-side query entry points. It follows the module list in `02_ARCHITECTURE.md` and the domain scope in `01_PRD.md`.

```text
src/features/
│
├── hero/
│   └── queries/
│       └── getHero.ts
├── about/
│   └── queries/
│       └── getAbout.ts
├── experience/
│   └── queries/
│       └── getExperiences.ts
├── projects/
│   └── queries/
│       ├── getProjects.ts
│       └── getProjectBySlug.ts
├── certificates/
│   └── queries/
│       └── getCertificates.ts
├── skills/
│   └── queries/
│       └── getSkills.ts
├── site-settings/
│   └── queries/
│       └── getSiteSettings.ts
└── dashboard/
```

The query filenames are representative names for the corresponding read operations. Use the existing exported function names in the codebase when they have already been established.

## 6.1 Feature Query Responsibilities

Feature queries provide a server-side entry point for public page data. They call the corresponding Controller layer directly; they do not fetch the application's own `/api` endpoint over HTTP.

Examples:

- Hero section → Hero query.
- About section → About query.
- Project listing and featured projects → Projects queries.
- Project detail → Project-by-slug query.
- Footer and Contact presentation settings → Site Settings query.

Feature queries must not duplicate business logic that belongs in Services or data access that belongs in Repositories.

## 6.2 Feature Folder Rules

Feature folders may contain feature-specific `components/`, `hooks/`, `types/`, `schemas/`, or `validations/` when those files are genuinely needed. Do not create every optional folder by default.

The shared UI components remain under `src/components/` according to the Design System. The global business-logic and data-access layers remain under `src/controllers/`, `src/services/`, and `src/repositories/` as described in `02_ARCHITECTURE.md`.

There is no separate backend `contact` feature in Version 1.0. Contact presentation uses shared components and the available About, Hero, CV, and Site Settings data. The visual form has no submission backend.

---

# 7. Application Layers

The following folders implement the layered architecture defined in `02_ARCHITECTURE.md`.

```text
src/
├── controllers/
├── services/
└── repositories/
```

## 7.1 Controllers

Location: `src/controllers/`

Responsibilities:

- Coordinate requests from Route Handlers and server-side feature queries.
- Validate or normalize input at the appropriate boundary.
- Call the relevant Service.
- Prepare return values or API responses.

Controllers must not contain the main business rules or direct Prisma queries.

Example naming:

```text
hero.controller.ts
about.controller.ts
project.controller.ts
site-settings.controller.ts
```

## 7.2 Services

Location: `src/services/`

Responsibilities:

- Implement application and business logic.
- Coordinate operations that may involve multiple repository methods.
- Apply domain rules before data is stored or returned.
- Coordinate file upload or deletion operations through the relevant storage integration when required.

Services must not render UI or depend on React components.

Example naming:

```text
hero.service.ts
project.service.ts
site-settings.service.ts
upload.service.ts
```

## 7.3 Repositories

Location: `src/repositories/`

Responsibilities:

- Encapsulate Prisma/database queries.
- Read, create, update, and delete persisted records.
- Map database results into the data shape expected by the Service layer when appropriate.

Repositories must not contain UI code or HTTP response formatting.

Example naming:

```text
hero.repository.ts
project.repository.ts
skill.repository.ts
site-settings.repository.ts
```

---

# 8. Shared Directories

## 8.1 `src/lib/`

Contains shared infrastructure clients and technical integrations used by multiple layers.

```text
src/lib/
├── api/
│   └── client.ts
├── supabase/
│   ├── client.ts
│   ├── server.ts
│   └── middleware.ts
└── prisma.ts
```

Responsibilities:

- `api/client.ts`: browser-side helper for calling internal API endpoints when needed by Admin UI.
- `supabase/client.ts`: Supabase browser client.
- `supabase/server.ts`: Supabase server client.
- `supabase/middleware.ts`: helper for updating/reading Supabase session cookies in the request interception flow.
- `prisma.ts`: shared Prisma Client instance, if that is the configured project client entry point.

Do not place business rules in `lib/`. Keep them in the Service layer.

## 8.2 `src/proxy.ts`

The project uses Next.js 16 request interception through `src/proxy.ts`. It is responsible for checking the Supabase session and protecting the `/myadmin` area, following the authentication behavior in `02_ARCHITECTURE.md`.

Do not create a separate `src/middleware/` directory or a root `middleware.ts` for the same protection flow. Keep the application's request-interception entry point in `src/proxy.ts`.

## 8.3 `src/hooks/`

Stores reusable client-side React hooks that are not limited to one feature.

Examples:

```text
src/hooks/
├── useApi.ts
└── useDashboard.ts
```

Feature-specific hooks may live inside their feature folder when they are not shared.

## 8.4 `src/types/`

Stores shared TypeScript types that are used by multiple features or layers.

Examples:

```text
src/types/
├── project.ts
├── certificate.ts
├── experience.ts
├── skill.ts
├── hero.ts
├── about.ts
├── site-settings.ts
└── common.ts
```

Types used only by one feature may remain inside that feature's `types/` directory.

## 8.5 `src/utils/`

Stores reusable, preferably pure helper functions.

Examples:

```text
src/utils/
├── formatDate.ts
├── formatFileSize.ts
├── slugify.ts
└── downloadFile.ts
```

Utilities must not become a place for database queries or business workflows.

## 8.6 `src/constants/`

Stores immutable application-wide values that are not content managed through the CMS.

Examples:

```text
src/constants/
├── routes.ts
├── pagination.ts
└── animation.ts
```

Do not hardcode editable portfolio content, social URLs, Footer copy, or other CMS-managed values in constants. Those values must be retrieved from the corresponding data source.

---

# 9. Prisma and Static Assets

## 9.1 Prisma

The Prisma schema is stored at:

```text
prisma/schema.prisma
```

The schema must remain consistent with `03_DATABASE.md`. In particular, the data model includes the entities and relationships documented there, including project categories, skill categories, project images, project-to-skill associations, CV, and Site Settings.

Database changes must be reviewed against the Database Design Document before changing the schema. Do not assume that a migration directory or a particular migration workflow exists; follow the database-management approach currently configured for the project.

## 9.2 Public Static Assets

`public/` stores files that are part of the source repository and can be served as static assets.

```text
public/
├── images/
├── icons/
├── logos/
├── favicon/
└── og/
```

Rules:

- Keep repository-owned static assets in `public/`.
- Store administrator-uploaded images and PDFs in Supabase Storage.
- The database stores the corresponding file URL and metadata, not the binary file itself.
- Follow the image ratios and optimization guidance in `05_UI_GUIDELINE.md`.

---

# 10. Documentation Directory

All project documents are stored under `docs/` and grouped according to their role.

```text
docs/
│
├── planning/
│   ├── 01_PRD.md
│   ├── 02_ARCHITECTURE.md
│   ├── 03_DATABASE.md
│   └── 04_API_SPEC.md
│
├── design/
│   ├── 05_UI_GUIDELINE.md
│   └── 06_DESIGN_SYSTEM.md
│
├── development/
│   └── 07_PROJECT_STRUCTURE.md
│
└── assets/
    └── references/
```

The `assets/references/` folder may contain the supplied Figma screenshots and other approved visual references. It does not replace the written UI Guideline or Design System.

The current documentation set contains these seven documents. Add additional documents only when the project requires them and their purpose has been agreed.

---

# 11. Naming and Import Conventions

## 11.1 Naming

| Item | Convention | Example |
|---|---|---|
| React component file | PascalCase | `ProjectCard.tsx` |
| React component | PascalCase | `ProjectCard` |
| Hook | camelCase with `use` prefix | `useDashboard.ts` |
| Query function file | camelCase | `getProjects.ts` |
| Controller file | kebab-case with `.controller.ts` suffix | `project.controller.ts` |
| Service file | kebab-case with `.service.ts` suffix | `project.service.ts` |
| Repository file | kebab-case with `.repository.ts` suffix | `project.repository.ts` |
| Route Handler | `route.ts` | `src/app/api/projects/route.ts` |
| Folder | lowercase / kebab-case | `site-settings/` |
| Type / interface | PascalCase | `Project`, `SiteSettings` |
| Database field | snake_case | `created_at`, `project_id` |

## 11.2 Import Aliases

Use the `@/` import alias for `src/` modules when it is configured in `tsconfig.json`.

Example:

```ts
import { ProjectCard } from '@/components/cards/ProjectCard';
import { getProjects } from '@/features/projects/queries/getProjects';
```

Avoid long relative import chains when the configured alias can express the dependency clearly.

## 11.3 Import Boundaries

- `app/` composes routes and pages from feature queries and UI components.
- Public feature queries call Controllers on the server.
- Controllers call Services.
- Services call Repositories and required infrastructure integrations.
- Repositories access Prisma/database operations.
- Shared UI components do not import Controllers, Services, Repositories, or Prisma.
- Lower-level layers must not import higher-level UI or route modules.

---

# 12. Dependency and Data Flow

MyPortfolio has separate data-access paths for public rendering and browser-driven Admin CMS actions.

## 12.1 Public Website — Server Read

```text
Next.js Server Component / Page
             │
             ▼
       Feature Query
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
        Prisma / Supabase
             │
             ▼
       Server-rendered UI
```

Public Server Components must not call the application's own `/api` endpoints merely to retrieve data for the same application. They use feature queries and the server-side application layers.

## 12.2 Admin CMS — Browser Request

```text
Admin Client Component
             │
             ▼
       API Route Handler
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
        Prisma / Supabase
             │
             ▼
      JSON Response → Admin UI
```

Administrator mutations must be authenticated and authorized. UI components must not access Prisma or Supabase database credentials directly.

## 12.3 Dependency Rules

- Dependencies flow toward the data/application layers, not in reverse.
- A Repository must not import a Controller, Route Handler, or React component.
- A Service must not import UI components.
- A shared component must not depend on a feature module.
- Avoid circular imports between features.
- Keep public server reads separate from browser API requests.
- Do not create a duplicate service/repository inside a feature when the corresponding global layer already owns that responsibility.

---

# 13. Development Workflow

When adding a new feature or changing an existing one, follow this workflow:

1. Check the requirement in `01_PRD.md`.
2. Check the relevant architecture and data/API contracts in `02_ARCHITECTURE.md`, `03_DATABASE.md`, and `04_API_SPEC.md`.
3. Check the visual component and responsive rules in `05_UI_GUIDELINE.md` and `06_DESIGN_SYSTEM.md` when the change affects UI.
4. Add or update the required files in the appropriate `src/` directories.
5. Keep public reads and Admin API interactions on their documented data paths.
6. Test the feature at desktop, tablet, and mobile widths.
7. Check keyboard access, visible focus, semantic elements, and image alternative text.
8. Verify API authorization, validation, loading, empty, and error states where applicable.
9. Update the relevant documentation when an approved architecture, data, API, or design decision changes.

Do not create folders, modules, endpoints, database entities, or interactive behavior solely because they appear in an illustrative tree. The implementation must follow the approved scope and the current source-of-truth documents.

---

# End of Document

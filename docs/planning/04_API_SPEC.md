# API Specification

---

# Document Information

| Item         | Value                      |
| ------------ | -------------------------- |
| Project Name | MyPortfolio                |
| Document ID  | MP-API-001                 |
| Version      | 1.1.0                      |
| Status       | Draft for Review          |
| Author       | Raditya Fahrizal & ChatGPT |
| Created Date | July 2026                  |
| Last Updated | December 2026             |

---

# Revision History

| Version | Date          | Description                                                       | Author                     |
| ------- | ------------- | ----------------------------------------------------------------- | -------------------------- |
| 0.1.0   | July 2026     | Initial API Specification                                         | Raditya Fahrizal & ChatGPT |
| 1.0.0   | July 2026     | Approved API Specification                                        | Raditya Fahrizal & ChatGPT |
| 1.1.0   | December 2026 | Added Figma-required project, pagination, and site-settings data | Raditya Fahrizal & ChatGPT |

---

# Table of Contents

1. API Overview
2. Authentication
3. Response Standard
4. Endpoint Convention
5. Error Handling

---

# 1. API Overview

## Purpose

This document defines all API endpoints used by the MyPortfolio application.

The API follows the RESTful API architecture and is implemented using **Next.js Route Handlers**.

---

## Base URL

### Development

```text
http://localhost:3000/api
```

### Production

```text
https://your-domain.com/api
```

---

## API Principles

- RESTful API
- JSON Request & Response
- Stateless
- Secure Authentication
- Consistent Response Format

---

# 2. Authentication

Authentication is handled using **Supabase Auth**.

There are two access levels.

| Role   | Permission          |
| ------ | ------------------- |
| Public | Read portfolio data |
| Admin  | Full CRUD access    |

Only authenticated administrators can access protected endpoints.

---

# 3. Response Standard

## Success Response

```json
{
  "success": true,
  "message": "Success",
  "data": {}
}
```

---

## Error Response

```json
{
  "success": false,
  "message": "Error message"
}
```

---

# 4. Endpoint Convention

The API uses resource-based endpoints.

Example:

```text
GET    /api/projects
GET    /api/projects/by-slug/[slug]

POST   /api/projects

PUT    /api/projects/[id]

DELETE /api/projects/[id]
```

All endpoints return JSON responses.

---

# 5. Error Handling

| Status Code | Description           |
| ----------- | --------------------- |
| 200         | Success               |
| 201         | Created               |
| 400         | Bad Request           |
| 401         | Unauthorized          |
| 403         | Forbidden             |
| 404         | Not Found             |
| 409         | Conflict              |
| 422         | Validation Error      |
| 500         | Internal Server Error |

---

# End of Part 1

# Part 2 ??? Hero API

---

# Hero Endpoints

## 1. Get Hero

### Endpoint

```http
GET /api/hero
```

### Description

Retrieve hero section data displayed on the public homepage.

### Authentication

Public

### Request Body

None.

### Success Response (200)

```json
{
  "success": true,
  "message": "Hero retrieved successfully.",
  "data": {
    "title": "",
    "subtitle": "",
    "description": "",
    "github_url": "",
    "linkedin_url": "",
    "instagram_url": "",
    "primary_cta": "",
    "secondary_cta": "",
    "hero_image_url": ""
  }
}
```

---

## 2. Update Hero

### Endpoint

```http
PUT /api/hero
```

### Description

Update hero section.

### Authentication

Admin

### Request Body

```json
{
  "title": "",
  "subtitle": "",
  "description": "",
  "github_url": "",
  "linkedin_url": "",
  "instagram_url": "",
  "primary_cta": "",
  "secondary_cta": ""
}
```

### Success Response (200)

```json
{
  "success": true,
  "message": "Hero updated successfully."
}
```

---

# About Endpoints

## 1. Get About

### Endpoint

```http
GET /api/about
```

### Authentication

Public

### Success Response (200)

```json
{
  "success": true,
  "message": "About retrieved successfully.",
  "data": {
    "full_name": "",
    "headline": "",
    "bio": "",
    "profile_image_url": "",
    "location": null,
    "email": ""
  }
}
```

---

## 2. Update About

### Endpoint

```http
PUT /api/about
```

### Authentication

Admin

### Request Body

```json
{
  "full_name": "",
  "headline": "",
  "bio": "",
  "profile_image_url": "",
  "location": null,
  "email": ""
}
```

### Success Response (200)

```json
{
  "success": true,
  "message": "About updated successfully."
}
```

---

# CV Endpoints

## 1. Get CV

### Endpoint

```http
GET /api/cv
```

### Authentication

Public

### Description

Retrieve active CV.

---

## 2. Upload CV

### Endpoint

```http
POST /api/cv
```

### Authentication

Admin

### Description

Upload a new CV PDF.

The previous CV will be automatically replaced.

---

## 3. Delete CV

### Endpoint

```http
DELETE /api/cv
```

### Authentication

Admin

### Description

Delete the active CV.

---

# End of Part 2

# Part 3 ??? Experience & Projects API

---

# Experience Module

## Endpoint Summary

| Method | Endpoint                | Auth   | Description           |
| ------ | ----------------------- | ------ | --------------------- |
| GET    | `/api/experiences`      | Public | Get all experiences   |
| GET    | `/api/experiences/[id]` | Public | Get experience detail |
| POST   | `/api/experiences`      | Admin  | Create new experience |
| PUT    | `/api/experiences/[id]` | Admin  | Update experience     |
| DELETE | `/api/experiences/[id]` | Admin  | Delete experience     |

---

## Experience Object

```json
{
  "id": "uuid",
  "title": "",
  "company": "",
  "employment_type": "",
  "location": "",
  "start_date": "",
  "end_date": "",
  "is_current": false,
  "description": ""
}
```

---

# Projects Module

## Endpoint Summary

| Method | Endpoint               | Auth   | Description        |
| ------ | ---------------------- | ------ | ------------------ |
| GET    | `/api/projects`        | Public | Get all projects   |
| GET    | `/api/projects/by-slug/[slug]` | Public | Get project detail by slug |
| POST   | `/api/projects`        | Admin  | Create project     |
| PUT    | `/api/projects/[id]` | Admin  | Update project by UUID |
| DELETE | `/api/projects/[id]` | Admin  | Delete project by UUID |

---

## Thumbnail Endpoints

| Method | Endpoint                       | Auth  | Description      |
| ------ | ------------------------------ | ----- | ---------------- |
| POST   | `/api/projects/[id]/thumbnail` | Admin | Upload thumbnail (UUID) |
| DELETE | `/api/projects/[id]/thumbnail` | Admin | Delete thumbnail (UUID) |

---

## Gallery Endpoints

| Method | Endpoint                              | Auth   | Description          |
| ------ | ------------------------------------- | ------ | -------------------- |
| GET    | `/api/projects/by-slug/[slug]/images` | Public | Get gallery by project slug |
| POST   | `/api/projects/[id]/images` | Admin  | Upload gallery image (UUID) |
| DELETE | `/api/projects/[id]/images/[imageId]` | Admin | Delete gallery image (UUID) |

---

## Query Parameters

| Parameter | Type | Description |
|---|---|---|
| page | Number | Page number; defaults to `1` |
| limit | Number | Number of projects per page; defaults to `6` for the Figma listing layout |
| category | UUID | Optional project-category filter |

Examples:

```http
GET /api/projects?page=1&limit=6
GET /api/projects?category=<category_id>&page=1&limit=6
```

### Paginated List Response

The `GET /api/projects` list endpoint returns project items and pagination metadata:

```json
{
  "success": true,
  "message": "Projects retrieved successfully.",
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 6,
      "totalItems": 0,
      "totalPages": 0
    }
  }
}
```

The Projects page renders category filters and pagination from this response. The supplied Figma does not show a search control, so search is not included in the Version 1.0 listing requirements. The homepage featured-project section uses the existing `is_featured` field and displays a maximum of six items through the public server-side feature query.

---

## Project Object

```json
{
  "id": "uuid",
  "category": {
    "id": "uuid",
    "name": "Web Development"
  },
  "tech_stack": [
    {
      "id": "uuid",
      "name": "Next.js",
      "icon_name": "siNextdotjs",
      "category": {
        "id": "uuid",
        "name": "Front-End"
      }
    }
  ],
  "title": "MyPortfolio",
  "slug": "myportfolio",
  "short_description": "",
  "full_description": "",
  "thumbnail_url": "",
  "github_url": "",
  "demo_url": "",
  "architecture": "Monolith",
  "role": "Fullstack Developer",
  "status": "Completed",
  "lessons_learned": "",
  "start_date": "",
  "end_date": "",
  "is_featured": false,
  "display_order": 0
}
```

### Create / Update Project Payload

The administrator assigns a project category and technologies to a project using IDs of existing records. The association order is stored in `project_skills.display_order`. The following payload excerpt highlights the fields used for these relationships; the other project content fields are defined in the Project Object above.

```json
{
  "title": "MyPortfolio",
  "category_id": "uuid",
  "skill_ids": ["uuid", "uuid"]
}
```

`skill_ids` is persisted through the `project_skills` relationship table. The public project-detail response returns associated technologies as `tech_stack`, ordered by the relationship's `display_order`. The Projects listing response may omit `tech_stack` because the Figma Project Card does not display technology chips. Public project detail and gallery reads use the explicit `/by-slug/[slug]` route. Administrator project mutations and media uploads use the `/[id]` route with a project UUID. These routes use separate static/dynamic path shapes, avoiding conflicting dynamic folder names in Next.js.

---

# Project Categories Module

## Category Object

```json
{
  "id": "uuid",
  "name": "Desktop Application",
  "display_order": 1
}
```

The `GET /api/project-categories` endpoint returns categories ordered by `display_order`. The `All` filter pill is a UI option and does not correspond to a stored category.

## Endpoint Summary

| Method | Endpoint                       | Auth   | Description        |
| ------ | ------------------------------ | ------ | ------------------ |
| GET    | `/api/project-categories`      | Public | Get all categories |
| POST   | `/api/project-categories`      | Admin  | Create category    |
| PUT    | `/api/project-categories/[id]` | Admin  | Update category    |
| DELETE | `/api/project-categories/[id]` | Admin  | Delete category    |

---

# End of Part 3

# Part 4 ??? Certificates, Skills & CV API

---

# Certificates Module

## Endpoint Summary

| Method | Endpoint                 | Auth   | Description          |
| ------ | ------------------------ | ------ | -------------------- |
| GET    | `/api/certificates`      | Public | Get all certificates |
| POST   | `/api/certificates`      | Admin  | Create certificate   |
| PUT    | `/api/certificates/[id]` | Admin  | Update certificate   |
| DELETE | `/api/certificates/[id]` | Admin  | Delete certificate   |

---

## Certificate Image Endpoints

| Method | Endpoint                       | Auth  | Description              |
| ------ | ------------------------------ | ----- | ------------------------ |
| POST   | `/api/certificates/[id]/image` | Admin | Upload certificate image |
| DELETE | `/api/certificates/[id]/image` | Admin | Delete certificate image |

---

## Certificate Object

```json
{
  "id": "uuid",
  "title": "",
  "issuer": "",
  "issue_date": "",
  "certificate_image_url": ""
}
```

---

# Skill Categories Module

## Endpoint Summary

| Method | Endpoint                     | Auth   | Description              |
| ------ | ---------------------------- | ------ | ------------------------ |
| GET    | `/api/skill-categories`      | Public | Get all skill categories, including descriptions and display order |
| POST   | `/api/skill-categories`      | Admin  | Create skill category    |
| PUT    | `/api/skill-categories/[id]` | Admin  | Update skill category    |
| DELETE | `/api/skill-categories/[id]` | Admin  | Delete skill category    |

---

# Skills Module

## Skill Category Object

```json
{
  "id": "uuid",
  "name": "Front-End",
  "description": "Building responsive user interfaces.",
  "display_order": 1
}
```

The `description` is optional. The homepage displays configured categories as category cards and displays all skills in the `All Skills & Tech` icon row.

## Endpoint Summary

| Method | Endpoint           | Auth   | Description    |
| ------ | ------------------ | ------ | -------------- |
| GET    | `/api/skills`      | Public | Get all skills |
| POST   | `/api/skills`      | Admin  | Create skill   |
| PUT    | `/api/skills/[id]` | Admin  | Update skill   |
| DELETE | `/api/skills/[id]` | Admin  | Delete skill   |

---

## Skill Object

```json
{
  "id": "uuid",
  "category": {
    "id": "uuid",
    "name": "Front-End",
    "description": "Building responsive user interfaces."
  },
  "name": "Next.js",
  "icon_name": "siNextdotjs",
  "display_order": 1
}
```

---

# CV Module

## Endpoint Summary

| Method | Endpoint         | Auth   | Description       |
| ------ | ---------------- | ------ | ----------------- |
| GET    | `/api/cv`        | Public | Get active CV     |
| POST   | `/api/cv`        | Admin  | Upload new CV     |
| DELETE | `/api/cv`        | Admin  | Delete current CV |

---

## CV Object

```json
{
  "id": "uuid",
  "file_name": "CV_Raditya_Fahrizal.pdf",
  "file_url": "",
  "updated_at": ""
}
```

---

# Site Settings Module

## Endpoint Summary

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/settings` | Public | Retrieve public site settings used by the Footer and Contact section |
| PUT | `/api/settings` | Admin | Update site settings (brand name, tagline, footer description, contact email, Instagram, LinkedIn, GitHub) |

# 2. Site Settings Object

## Site Settings Object

```json
{
  "brand_name": "Rdtyazall.",
  "tagline": "Selalu belajar untuk menjadi lebih baik lagi.",
  "description": null,
  "email": "radityafd07@gmail.com",
  "instagram_url": "https://instagram.com/rdtyazall",
  "linkedin_url": "https://linkedin.com/in/raditya-fahrizal",
  "github_url": "https://github.com/ijaldisini"
}
```

The `PUT /api/settings` request body uses the same fields:

```json
{
  "brand_name": "Rdtyazall.",
  "tagline": "Selalu belajar untuk menjadi lebih baik lagi.",
  "description": null,
  "email": "radityafd07@gmail.com",
  "instagram_url": "https://instagram.com/rdtyazall",
  "linkedin_url": "https://linkedin.com/in/raditya-fahrizal",
  "github_url": "https://github.com/ijaldisini"
}
```

Only public presentation fields are returned by the GET endpoint. Contact email is retrieved from `/api/about`; GitHub, LinkedIn, and Instagram URLs are retrieved from `/api/hero`.

---

# Contact Form Scope

The Figma includes a visual form with `name`, `email`, and `message` fields and a `Send Message` button. Contact Form Backend remains out of scope for Version 1.0; therefore this API specification defines no contact submission endpoint, message table, email-delivery action, or message persistence.

---

# End of Part 4

# Part 5 ??? Authentication, Upload Flow & API Convention

---

# Authentication

Authentication is handled using **Supabase Auth**.

The API uses resource-based paths such as `/api/hero`, `/api/projects`, `/api/skills`, and `/api/settings` rather than separate `/api/public/*` and `/api/myadmin/*` namespaces.

- Public read operations (normally `GET`) do not require authentication.
- Administrator mutations (`POST`, `PUT`, and `DELETE`) require an authenticated administrator session.
- Authorization is enforced at the Route Handler/controller boundary; the browser must not be treated as a trusted client.


# Authorization

| Role   | Access    |
| ------ | --------- |
| Public | Read-only |
| Admin  | Full CRUD |

---

# File Upload Flow

All uploaded files are stored in **Supabase Storage**.

The database only stores the file URL.

## Supported File Types

| Module       | File Type         |
| ------------ | ----------------- |
| Hero         | Image             |
| About        | Profile Image     |
| Projects     | Thumbnail Image   |
| Projects     | Gallery Images    |
| Certificates | Certificate Image |
| CV           | PDF               |

---

# Upload Rules

Every upload is handled through a dedicated endpoint.

Examples:

```http
POST /api/hero/image

POST /api/about/profile-image

POST /api/projects/[id]/thumbnail

POST /api/projects/[id]/images

POST /api/certificates/[id]/image

POST /api/cv
```

Text data and file uploads are always separated.

---

# API Folder Structure

```text
src/app/api/
????????? auth/
????????? hero/
????????? about/
????????? experiences/
????????? project-categories/
????????? projects/
???   ????????? route.ts
???   ????????? [id]/
???   ???   ????????? route.ts
???   ???   ????????? thumbnail/
???   ???   ???   ????????? route.ts
???   ???   ????????? images/
???   ???       ????????? route.ts
???   ???       ????????? [imageId]/
???   ???           ????????? route.ts
???   ????????? by-slug/
???       ????????? [slug]/
???           ????????? route.ts
???           ????????? images/
???               ????????? route.ts
????????? certificates/
????????? skill-categories/
????????? skills/
????????? cv/
????????? settings/
????????? dashboard/
????????? upload/
```

Public read and admin mutation methods may share the same resource Route Handler. Admin mutations must be protected by Supabase Auth. There is no contact form submission route in Version 1.0 because the Figma contact form is visual-only and its backend is out of scope.

# Naming Convention

## Endpoint

Use **kebab-case**.

Example:

```text
project-categories
skill-categories
```

---

## Database

Use **snake_case**.

Example:

```text
created_at
updated_at
project_id
category_id
```

---

## TypeScript

Use **camelCase**.

Example:

```ts
createdAt;
updatedAt;
projectId;
categoryId;
```

---

## React Component

Use **PascalCase**.

Example:

```text
ProjectCard.tsx

ProjectDetail.tsx

CertificateCard.tsx
```

---

# HTTP Methods

| Method | Description   |
| ------ | ------------- |
| GET    | Retrieve data |
| POST   | Create data   |
| PUT    | Update data   |
| DELETE | Delete data   |

---

# Response Format

## Success

```json
{
  "success": true,
  "message": "Request successful.",
  "data": {}
}
```

---

## Error

```json
{
  "success": false,
  "message": "Something went wrong."
}
```

---

# API Design Principles

- RESTful API
- Resource-based endpoints
- Consistent response format
- Separate upload endpoints
- Public reads and administrator mutations share resource-based paths with method-level authorization
- Slug for public project-detail reads; UUID for administrator project mutations
- Secure authentication using Supabase Auth

---

# End of API Specification

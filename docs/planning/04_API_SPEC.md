# API Specification

---

# Document Information

| Item         | Value                      |
| ------------ | -------------------------- |
| Project Name | MyPortfolio                |
| Document ID  | MP-API-001                 |
| Version      | 1.0.0                      |
| Status       | Approved                   |
| Author       | Raditya Fahrizal & ChatGPT |
| Created Date | July 2026                  |
| Last Updated | July 2026                  |

---

# Revision History

| Version | Date      | Description                 | Author                     |
| ------- | --------- | --------------------------- | -------------------------- |
| 0.1.0   | July 2026 | Initial API Specification   | Raditya Fahrizal & ChatGPT |
| 1.0.0   | July 2026 | Approveed API Specification | Raditya Fahrizal & ChatGPT |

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
GET    /api/projects/[id]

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

# Part 2 — Hero API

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
  "data": {}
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

# Part 3 — Experience & Projects API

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
| GET    | `/api/projects/[slug]` | Public | Get project detail |
| POST   | `/api/projects`        | Admin  | Create project     |
| PUT    | `/api/projects/[id]`   | Admin  | Update project     |
| DELETE | `/api/projects/[id]`   | Admin  | Delete project     |

---

## Thumbnail Endpoints

| Method | Endpoint                       | Auth  | Description      |
| ------ | ------------------------------ | ----- | ---------------- |
| POST   | `/api/projects/[id]/thumbnail` | Admin | Upload thumbnail |
| DELETE | `/api/projects/[id]/thumbnail` | Admin | Delete thumbnail |

---

## Gallery Endpoints

| Method | Endpoint                              | Auth   | Description          |
| ------ | ------------------------------------- | ------ | -------------------- |
| GET    | `/api/projects/[slug]/images`         | Public | Get project gallery  |
| POST   | `/api/projects/[id]/images`           | Admin  | Upload gallery image |
| DELETE | `/api/projects/[id]/images/[imageId]` | Admin  | Delete gallery image |

---

## Query Parameters

| Parameter | Type   | Description             |
| --------- | ------ | ----------------------- |
| limit     | Number | Limit returned projects |
| search    | String | Search project title    |
| category  | UUID   | Filter by category      |

Example:

GET /api/projects?limit=6

GET /api/projects?search=portfolio

GET /api/projects?category=<category_id>

---

## Project Object

```json
{
  "id": "uuid",
  "category": {
    "id": "uuid",
    "name": "Web Development"
  },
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
  "is_featured": false
}
```

---

# Project Categories Module

## Endpoint Summary

| Method | Endpoint                       | Auth   | Description        |
| ------ | ------------------------------ | ------ | ------------------ |
| GET    | `/api/project-categories`      | Public | Get all categories |
| POST   | `/api/project-categories`      | Admin  | Create category    |
| PUT    | `/api/project-categories/[id]` | Admin  | Update category    |
| DELETE | `/api/project-categories/[id]` | Admin  | Delete category    |

---

# End of Part 3

# Part 4 — Certificates, Skills & CV API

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
  "credential_url": "",
  "certificate_image_url": ""
}
```

---

# Skill Categories Module

## Endpoint Summary

| Method | Endpoint                     | Auth   | Description              |
| ------ | ---------------------------- | ------ | ------------------------ |
| GET    | `/api/skill-categories`      | Public | Get all skill categories |
| POST   | `/api/skill-categories`      | Admin  | Create skill category    |
| PUT    | `/api/skill-categories/[id]` | Admin  | Update skill category    |
| DELETE | `/api/skill-categories/[id]` | Admin  | Delete skill category    |

---

# Skills Module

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
    "name": "Frontend"
  },
  "name": "Next.js",
  "icon_name": "siNextdotjs"
}
```

---

# CV Module

## Endpoint Summary

| Method | Endpoint         | Auth   | Description       |
| ------ | ---------------- | ------ | ----------------- |
| GET    | `/api/cv`        | Public | Get active CV     |
| POST   | `/api/cv/upload` | Admin  | Upload new CV     |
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

# End of Part 4

# Part 5 — Authentication, Upload Flow & API Convention

---

# Authentication

Authentication is handled using **Supabase Auth**.

Only authenticated administrators are allowed to access endpoints under:

```text
/api/myadmin/*
```

Public endpoints:

```text
/api/public/*
```

do not require authentication.

---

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
POST /api/myadmin/hero/image

POST /api/myadmin/about/profile-image

POST /api/myadmin/projects/[id]/thumbnail

POST /api/myadmin/projects/[id]/images

POST /api/myadmin/certificates/[id]/image

POST /api/myadmin/cv/upload
```

Text data and file uploads are always separated.

---

# API Folder Structure

```text
app/
└── api/
    ├── public/
    │   ├── hero/
    │   ├── about/
    │   ├── experiences/
    │   ├── project-categories/
    │   ├── projects/
    │   ├── certificates/
    │   ├── skills/
    │   └── cv/
    │
    └── myadmin/
        ├── hero/
        ├── about/
        ├── experiences/
        ├── project-categories/
        ├── projects/
        ├── certificates/
        ├── skill-categories/
        ├── skills/
        └── cv/
```

---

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
- Public and Admin API are separated
- Slug for public routes
- UUID for admin routes
- Secure authentication using Supabase Auth

---

# End of API Specification

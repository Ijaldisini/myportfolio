# Design System

---

# Document Information

| Item         | Value                      |
| ------------ | -------------------------- |
| Project Name | MyPortfolio                |
| Document ID  | MP-DS-001                  |
| Version      | 1.0.0                      |
| Status       | Approved                   |
| Author       | Raditya Fahrizal & ChatGPT |
| Created Date | July 2026                  |
| Last Updated | July 2026                  |

---

# Revision History

| Version | Date      | Description           | Author                     |
| ------- | --------- | --------------------- | -------------------------- |
| 1.0.0   | July 2026 | Initial Design System | Raditya Fahrizal & ChatGPT |

---

# Table of Contents

1. Purpose
2. Design Philosophy
3. Component Hierarchy
4. Folder Structure
5. Naming Convention
6. Component Categories
7. Development Rules

---

# 1. Purpose

The Design System defines all reusable UI components used throughout MyPortfolio.

Its primary goals are:

- Maintain visual consistency.
- Encourage component reusability.
- Improve development speed.
- Simplify maintenance.
- Reduce duplicated code.

This document serves as the implementation reference for all frontend development.

---

# 2. Design Philosophy

The design system follows the Aurora Glass design language defined in `05_UI_GUIDELINE.md`.

Core principles:

- Reusable Components
- Consistent Styling
- Mobile First
- Accessibility
- Performance
- Simplicity
- Scalability

Every UI element should be built once and reused whenever possible.

---

# 3. Component Hierarchy

The component hierarchy follows a simplified Atomic Design approach.

Level 1

Primitive Components

```text
Button

Input

Badge

Icon

Avatar

Divider

Spinner
```

↓

Level 2

Reusable Components

```text
GlassCard

GlassButton

GlassInput

Navbar

Sidebar

Modal

Toast

SearchBar
```

↓

Level 3

Feature Components

```text
ProjectCard

CertificateCard

ExperienceCard

HeroProfileCard

ProjectGallery

TechStackGrid
```

↓

Level 4

Page Sections

```text
HeroSection

AboutSection

ExperienceSection

ProjectsSection

CertificatesSection

ContactSection
```

↓

Level 5

Pages

```text
Home

Projects

Project Detail

Admin Dashboard

Admin Projects

Admin Certificates
```

---

# 4. Folder Structure

```text
components/
│
├── ui/
├── glass/
├── layout/
├── navigation/
├── cards/
├── sections/
├── forms/
├── feedback/
├── icons/
└── shared/
```

Each folder contains reusable components grouped by responsibility.

---

# End of Part 1

# Part 2 — Core Components

---

# 5. Layout Components

Layout Components provide the main structure for every page.

---

## Container

Purpose

Wrap page content with consistent width and spacing.

Used In

- Public Website
- Admin Panel

---

## Section

Purpose

Separate content into logical sections.

Examples

- Hero
- About
- Projects
- Certificates
- Contact

---

## Grid

Purpose

Responsive layout.

Columns

Desktop

12 Columns

Tablet

8 Columns

Mobile

4 Columns

---

## Stack

Purpose

Vertical spacing between components.

---

# 6. Navigation Components

---

## Navbar

Used On

Public Website

Features

- Floating
- Glass Surface
- Sticky
- Blur Background

Navigation

- Home
- About
- Experience
- Projects
- Certificates
- Contact

---

## Sidebar

Used On

Admin Panel

Features

- Glass Surface
- Collapsible
- Sticky

Menu

- Dashboard
- Hero
- About
- Experience
- Skills
- Projects
- Certificates
- Contact
- Settings

---

## Breadcrumb

Used On

- Project Detail
- Admin Pages

Purpose

Display navigation hierarchy.

---

# 7. UI Components

---

## GlassButton

Variants

- Primary
- Secondary
- Outline
- Icon

States

- Default
- Hover
- Active
- Disabled
- Loading

---

## GlassInput

Features

- Floating Label
- Validation
- Error State
- Focus Ring

---

## GlassTextarea

Features

- Auto Height
- Character Counter (Optional)

---

## GlassSelect

Features

- Searchable
- Keyboard Navigation

---

## SearchBar

Used On

Projects Page

Admin Tables

Features

- Search Icon
- Clear Button
- Instant Search

---

## Badge

Variants

- Tech Stack
- Category
- Status

---

## Avatar

Sizes

- Small
- Medium
- Large

---

## Divider

Purpose

Separate content subtly.

---

## Tooltip

Purpose

Provide additional information on hover.

---

## Skeleton

Used During

Loading State

Variants

- Card
- Hero
- Table
- List

---

# End of Part 2

# Part 3 — Feature Components

---

# 8. Glass Components

Glass Components are the foundation of the Aurora Glass design language.

Every floating component should use these base components.

---

## GlassCard

Purpose

Reusable container for displaying content.

Used On

- Hero Profile
- About
- Experience
- Dashboard
- Contact

Features

- Glass Surface
- Soft Blur
- Thin Border
- Aurora Shadow
- Responsive

---

## GlassPanel

Purpose

Main content wrapper inside Admin Panel.

Used On

- Dashboard
- Forms
- Tables
- Settings

---

## GlassModal

Purpose

Display dialogs and confirmations.

Features

- Blur Overlay
- Close Animation
- ESC Support
- Click Outside to Close

Used On

- Delete Confirmation
- Image Preview
- Upload Preview

---

## GlassDropdown

Purpose

Display floating menus.

Used On

- User Menu
- Filter
- Category Selector

---

# 9. Card Components

---

## HeroProfileCard

Purpose

Display profile photo in Hero Section.

Contains

- Profile Image
- Floating Badge

Badge Text

- Let's Build Project
- Available for Work

Animation

- Floating
- Soft Glow

---

## ProjectCard

Purpose

Display project summary.

Contains

- Thumbnail
- Title
- Short Description
- Tech Stack
- Status Badge
- View Detail Button

Hover Effect

- Lift
- Border Glow
- Image Zoom
- Arrow Movement

---

## CertificateCard

Purpose

Display certificate information.

Contains

- Image
- Title
- Issuer
- Issue Date
- Credential Button (Optional)

---

## ExperienceCard

Purpose

Display organization or project experience.

Contains

- Position
- Organization
- Timeline
- Description
- Tech Stack

---

## SkillCard

Purpose

Display grouped technology stacks.

Contains

- Category
- Technology Icons

Examples

- Frontend
- Backend
- Database
- Mobile
- Tools

---

# 10. Form Components

---

## UploadImage

Purpose

Upload images to Supabase Storage.

Features

- Drag & Drop
- Preview
- Progress Indicator
- Remove Image

---

## UploadDocument

Purpose

Upload PDF documents.

Used On

- CV
- Certificate Credential (Optional)

Features

- File Validation
- Preview File Name
- Replace File

---

## SearchFilter

Purpose

Search and filter content.

Used On

- Projects
- Certificates
- Admin Tables

Features

- Search
- Category Filter
- Reset Filter

---

## RichTextarea

Purpose

Long text input.

Used On

- About
- Lesson Learned
- Project Description

---

# 11. Feedback Components

---

## Toast

Variants

- Success
- Error
- Warning
- Info

Position

Top Right

Animation

Fade + Slide

---

## Alert

Purpose

Display important information.

Variants

- Success
- Warning
- Error
- Information

---

## EmptyState

Purpose

Display when no data exists.

Contains

- Illustration
- Title
- Description
- Action Button

---

## LoadingScreen

Purpose

Displayed during the first application load.

Duration

600–800ms

Contains

- Initial Logo
- Aurora Glow
- Fade Animation

---

## SkeletonLoader

Purpose

Display loading placeholders.

Variants

- Hero
- Project Card
- Certificate Card
- Dashboard Card
- Table

---

# End of Part 3

# Part 4 — Section & Admin Components

---

# 12. Section Components

Section Components represent complete sections of a page.

Each section is built using reusable UI components.

---

## HeroSection

Purpose

Display the first impression of the portfolio.

Contains

- Section Heading
- Description
- CTA Buttons
- Social Links
- HeroProfileCard

---

## AboutSection

Purpose

Introduce the developer.

Contains

- About Image
- Biography
- Personal Information
- Download CV Button

---

## ExperienceSection

Purpose

Display organizational and project experiences.

Contains

- ExperienceCard List

Sort

Newest → Oldest

---

## SkillsSection

Purpose

Display grouped technology stacks.

Contains

- Frontend
- Backend
- Database
- Mobile
- Tools

Display Style

Technology Icons Only

---

## ProjectsSection

Purpose

Display featured projects.

Homepage

Maximum

```text
6 Projects
```

Bottom

```text
See All Projects →
```

Projects Page

Displays all projects.

Supports

- Search
- Category Filter
- Pagination

Sort

Newest → Oldest

---

## ProjectDetailSection

Purpose

Display complete project information.

Contains

- Hero Thumbnail
- Gallery Images
- Description
- Architecture
- Tech Stack
- Role
- Timeline
- Lesson Learned
- GitHub Link
- Live Demo (Optional)

Live Demo is only displayed if available.

---

## CertificatesSection

Purpose

Display seminar and course certificates.

Contains

- CertificateCard Grid

Sort

Newest → Oldest

---

## ContactSection

Purpose

Allow visitors to connect.

Contains

- GitHub
- LinkedIn
- Instagram
- Email

---

# 13. Admin Components

Admin Components are exclusive to the CMS.

Route Prefix

```text
/myadmin
```

---

## DashboardWidget

Purpose

Display dashboard statistics.

Examples

- Total Projects
- Total Certificates
- Total Skills
- Last Updated

---

## SidebarMenu

Contains

- Dashboard
- Hero
- About
- Experience
- Skills
- Projects
- Certificates
- Contact
- Settings

---

## DataTable

Features

- Search
- Sort
- Pagination
- Responsive

---

## UploadManager

Purpose

Manage uploaded files.

Supports

- Image Upload
- PDF Upload

Storage

Supabase Storage

---

## GalleryManager

Purpose

Manage multiple project images.

Features

- Upload Multiple Images
- Delete Image
- Reorder Images
- Preview Images

---

## SettingsPanel

Purpose

Manage website settings.

Contains

- Site Information
- SEO
- Social Links
- CV Upload

---

# End of Part 4

# Part 5 — Development Rules & Component Checklist

---

# 14. Component Development Rules

To ensure consistency and maintainability, every component must follow these rules.

---

## Reusability

Every component should be reusable.

Avoid creating duplicate components with similar functionality.

---

## Single Responsibility

Each component should only have one responsibility.

Example

GlassButton

Responsible only for rendering buttons.

ProjectCard

Responsible only for displaying project information.

---

## Composition

Large components should be composed from smaller reusable components.

Example

```text
ProjectCard
│
├── GlassCard
├── TechStackBadge
├── StatusBadge
├── GlassButton
└── Thumbnail
```

Avoid rebuilding the same UI repeatedly.

---

## Props

Every reusable component should receive data through props.

Avoid hardcoded values.

---

## Styling

Use Tailwind CSS utility classes.

Avoid duplicated styling.

Shared styling should be extracted into reusable components.

---

## State

Local state should remain inside the component.

Global state should only be used when necessary.

---

## Accessibility

Every component should support:

- Keyboard Navigation
- Focus State
- ARIA Attributes (when needed)
- Screen Reader Friendly

---

## Performance

Prefer:

- Lazy Loading
- Memoization (when necessary)
- Next.js Image Component

Avoid unnecessary re-rendering.

---

# 15. Naming Convention

Use PascalCase for components.

Examples

```text
GlassButton.tsx

ProjectCard.tsx

HeroSection.tsx

CertificateCard.tsx
```

---

Use camelCase for:

- variables
- functions
- hooks

Examples

```text
useProjects()

handleSubmit()

projectList
```

---

# 16. Development Workflow

Every new component should follow this workflow.

```text
Design

↓

Create Component

↓

Responsive Check

↓

Accessibility Check

↓

Performance Check

↓

Implementation

↓

Testing
```

Never skip the responsive and accessibility stages.

---

# 17. Component Checklist

## Layout

| Component | Status |
| --------- | ------ |
| Container | ⬜     |
| Section   | ⬜     |
| Grid      | ⬜     |
| Stack     | ⬜     |

---

## Navigation

| Component  | Status |
| ---------- | ------ |
| Navbar     | ⬜     |
| Sidebar    | ⬜     |
| Breadcrumb | ⬜     |

---

## UI

| Component     | Status |
| ------------- | ------ |
| GlassButton   | ⬜     |
| GlassInput    | ⬜     |
| GlassTextarea | ⬜     |
| GlassSelect   | ⬜     |
| SearchBar     | ⬜     |
| Badge         | ⬜     |
| Avatar        | ⬜     |
| Divider       | ⬜     |
| Tooltip       | ⬜     |
| Skeleton      | ⬜     |

---

## Glass

| Component     | Status |
| ------------- | ------ |
| GlassCard     | ⬜     |
| GlassPanel    | ⬜     |
| GlassModal    | ⬜     |
| GlassDropdown | ⬜     |

---

## Cards

| Component       | Status |
| --------------- | ------ |
| HeroProfileCard | ⬜     |
| ProjectCard     | ⬜     |
| CertificateCard | ⬜     |
| ExperienceCard  | ⬜     |
| SkillCard       | ⬜     |

---

## Forms

| Component      | Status |
| -------------- | ------ |
| UploadImage    | ⬜     |
| UploadDocument | ⬜     |
| SearchFilter   | ⬜     |
| RichTextarea   | ⬜     |

---

## Feedback

| Component      | Status |
| -------------- | ------ |
| Toast          | ⬜     |
| Alert          | ⬜     |
| EmptyState     | ⬜     |
| LoadingScreen  | ⬜     |
| SkeletonLoader | ⬜     |

---

## Sections

| Component            | Status |
| -------------------- | ------ |
| HeroSection          | ⬜     |
| AboutSection         | ⬜     |
| ExperienceSection    | ⬜     |
| SkillsSection        | ⬜     |
| ProjectsSection      | ⬜     |
| ProjectDetailSection | ⬜     |
| CertificatesSection  | ⬜     |
| ContactSection       | ⬜     |

---

## Admin

| Component       | Status |
| --------------- | ------ |
| DashboardWidget | ⬜     |
| SidebarMenu     | ⬜     |
| DataTable       | ⬜     |
| UploadManager   | ⬜     |
| GalleryManager  | ⬜     |
| SettingsPanel   | ⬜     |

---

## Status Legend

| Icon | Meaning     |
| ---- | ----------- |
| ⬜   | Not Started |
| 🟨   | In Progress |
| 🟩   | Completed   |

---

# Final Notes

The Design System is the primary implementation reference for frontend development.

All components should follow:

- Aurora Glass Design Language
- Mobile-First Approach
- Accessibility Standards
- Responsive Design
- Reusable Component Architecture

Changes to shared components should be made at the component level instead of modifying individual pages.

This document should be updated whenever new reusable components are introduced.

---

# End of Design System

# 18. Component Props Reference

The following table defines the minimum props for the primary reusable components.

---

## GlassButton

| Props    | Type                                    |
| -------- | --------------------------------------- |
| variant  | primary \| secondary \| outline \| icon |
| size     | sm \| md \| lg                          |
| loading  | boolean                                 |
| disabled | boolean                                 |
| icon     | ReactNode                               |
| children | ReactNode                               |
| onClick  | function                                |

---

## GlassInput

| Props       | Type     |
| ----------- | -------- |
| label       | string   |
| placeholder | string   |
| value       | string   |
| onChange    | function |
| error       | string   |
| disabled    | boolean  |

---

## GlassModal

| Props    | Type      |
| -------- | --------- |
| open     | boolean   |
| title    | string    |
| children | ReactNode |
| onClose  | function  |

---

## ProjectCard

| Props        | Type                     |
| ------------ | ------------------------ |
| title        | string                   |
| thumbnail    | string                   |
| description  | string                   |
| technologies | array                    |
| status       | completed \| in_progress |
| githubUrl    | string                   |
| demoUrl      | string (optional)        |

---

## CertificateCard

| Props         | Type              |
| ------------- | ----------------- |
| title         | string            |
| issuer        | string            |
| image         | string            |
| issueDate     | string            |
| credentialUrl | string (optional) |

---

# 19. Animation Mapping

Animations should remain subtle, smooth, and consistent.

| Component         | Animation         |
| ----------------- | ----------------- |
| Navbar            | Fade Down         |
| Hero Profile Card | Floating          |
| Buttons           | Scale + Glow      |
| Project Card      | Lift + Image Zoom |
| Certificate Card  | Lift              |
| Glass Modal       | Fade + Scale      |
| Toast             | Slide In          |
| Sidebar           | Slide             |
| Loading Screen    | Fade              |
| Section           | Fade Up           |

Maximum animation duration:

```text
350ms
```

Exception

Floating Hero Animation

```text
6s Infinite
```

---

# 20. Component Build Order

To improve development efficiency, components should be implemented in the following order.

---

## Phase 1 — Foundation

- Container
- Section
- Grid
- Stack

---

## Phase 2 — Core UI

- GlassButton
- GlassCard
- GlassInput
- GlassTextarea
- GlassSelect
- Badge
- Avatar

---

## Phase 3 — Navigation

- Navbar
- Sidebar
- Breadcrumb
- SearchBar

---

## Phase 4 — Feature Components

- HeroProfileCard
- ProjectCard
- CertificateCard
- ExperienceCard
- SkillCard

---

## Phase 5 — Page Sections

- HeroSection
- AboutSection
- ExperienceSection
- SkillsSection
- ProjectsSection
- ProjectDetailSection
- CertificatesSection
- ContactSection

---

## Phase 6 — Admin Components

- DashboardWidget
- SidebarMenu
- DataTable
- UploadManager
- GalleryManager
- SettingsPanel

---

# 21. Component Testing Checklist

Every reusable component should pass the following checklist before implementation is considered complete.

| Checklist              | Status |
| ---------------------- | ------ |
| Responsive Layout      | ⬜     |
| Mobile Tested          | ⬜     |
| Tablet Tested          | ⬜     |
| Desktop Tested         | ⬜     |
| Keyboard Accessible    | ⬜     |
| Focus State            | ⬜     |
| Screen Reader Friendly | ⬜     |
| Dark Theme Compatible  | ⬜     |
| Performance Checked    | ⬜     |
| No Console Errors      | ⬜     |

A component should only be marked as completed after all checklist items have been verified.

---

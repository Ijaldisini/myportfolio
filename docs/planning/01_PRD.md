# Product Requirement Document (PRD)

---

## Document Information

| Item         | Value            |
| ------------ | ---------------- |
| Project Name | MyPortfolio      |
| Document ID  | MP-PRD-001       |
| Version      | 1.2.0            |
| Status       | Draft for Review          |
| Author       | Raditya Fahrizal |
| Created Date | July 2026        |
| Last Updated | December 2026             |

---

# Revision History

| Version | Date          | Description                                      | Author           |
| ------- | ------------- | ------------------------------------------------ | ---------------- |
| 0.1.0   | July 2026     | Initial Draft                                    | Raditya Fahrizal |
| 1.0.0   | July 2026     | Final PRD Approved                               | Raditya Fahrizal |
| 1.1.0   | December 2026 | Aligned public-page requirements with supplied Figma references | Raditya Fahrizal |
| 1.2.0   | December 2026 | TASK 10D.2 database and storage security closeout: migration hardening, owner-executed storage policy removal, live catalog verification, checksum consistency, automated and manual QA (22/22), authorized compatibility, anonymous rejection, owner-confirmed cleanup | Raditya Fahrizal |

---

# Table of Contents

1. Project Overview
2. Vision
3. Objectives
4. Problem Statement
5. Project Scope
6. Target Users
7. User Roles

---

# 1. Project Overview

## 1.1 Background

Nowadays, a portfolio website is no longer just a place to display projects. It has become a personal branding platform that showcases technical skills, experience, achievements, and professional identity.

Most portfolio websites are built using hardcoded content, requiring developers to modify the source code whenever they want to update project information, experiences, or skills. This approach becomes inefficient as the portfolio grows over time.

To solve this problem, **MyPortfolio** will be developed as a **Portfolio Content Management System (Portfolio CMS)**.

Instead of editing source code, the owner can manage all portfolio content through a dedicated Admin Dashboard.

Every section displayed on the public website will be dynamically retrieved from the database, making the website easier to maintain, scalable, and future-proof.

---

## 1.2 Project Description

MyPortfolio is a modern full-stack web application built using Next.js and Supabase.

The system consists of two main applications within a single project:

- Public Portfolio Website
- Admin Content Management System (CMS)

The Public Website serves as a professional portfolio for visitors such as recruiters, clients, and collaborators.

The Admin CMS allows the owner to manage all displayed information without modifying the application's source code.

---

## 1.3 Project Goals

The primary goals of this project are:

- Build a modern and professional personal portfolio.
- Centralize portfolio content management.
- Reduce the need for manual source code modification.
- Improve maintainability.
- Create a scalable portfolio platform.
- Demonstrate full-stack development capabilities.
- Serve as a long-term personal branding platform.

---

# 2. Vision

To build a modern, scalable, maintainable, and professional Portfolio CMS that not only showcases personal projects and experiences but also reflects software engineering best practices from planning to deployment.

The project should become a showcase of both technical implementation and software architecture quality.

---

# 3. Objectives

The project aims to achieve the following objectives:

### Functional Objectives

- Display portfolio information dynamically.
- Provide a secure admin panel.
- Allow CRUD operations for portfolio content.
- Store media assets securely.
- Support responsive design.
- Support SEO optimization.
- Provide project detail pages.
- Display technology stacks used in every project.
- Support external links (GitHub, Live Demo, Instagram, LinkedIn, Email).

---

### Technical Objectives

- Use modern web technologies.
- Follow clean architecture principles.
- Implement reusable components.
- Separate presentation and business logic.
- Ensure scalability.
- Ensure maintainability.
- Support future feature expansion.

---

### Personal Objectives

This project also serves as:

- Personal branding website.
- Portfolio for internship applications.
- Portfolio for job applications.
- Technical showcase.
- Learning project.
- Open-source quality project.

---

# 4. Problem Statement

Traditional portfolio websites often suffer from several issues:

- Content is hardcoded.
- Every update requires editing source code.
- Difficult to maintain.
- Not scalable.
- Poor content management.
- Limited extensibility.

As the owner's experience grows, manually maintaining the portfolio becomes increasingly inefficient.

MyPortfolio aims to solve these problems by introducing a lightweight CMS specifically designed for portfolio management.

---

# 5. Project Scope

## In Scope

The project will include:

### Public Website

- Hero Section
- About Me
- Experience
- Skills & Tech Stack
- Current Projects (up to six featured cards)
- Projects Listing Page (category filters and pagination)
- Project Detail
- Contact section with contact methods and visual-only form (no submission backend in Version 1.0)
- Footer
- Responsive Layout
- SEO Optimization

---

### Admin CMS

- Authentication
- Dashboard
- Hero Management
- About Management
- Experience Management
- Skills Management
- Project Management
- Social Links Management
- Media Upload
- General Settings

---

### System

- Database Integration
- Authentication
- File Storage
- Image Optimization
- Dynamic Content Rendering
- API Layer
- Deployment

---

## Out of Scope

The following features are intentionally excluded from Version 1.0:

- Contact Form Backend (the Figma form is a visual UI only; message delivery/storage is not included)
- Blog CMS
- Multi-user Administration
- Visitor Analytics Dashboard
- Comment System
- Notification System
- Multi-language Support
- Dark/Light Theme Switcher
- Payment Integration
- Real-time Chat
- Mobile Application

These features may be considered in future releases.

---

# 6. Target Users

The application is intended for several types of users.

## Recruiters

Recruiters can:

- Review professional experiences.
- Explore completed projects.
- View technical skills.
- Access GitHub.
- Download CV.

---

## Clients

Potential clients can:

- Review previous work.
- Explore project details.
- Understand technical capabilities.
- Contact through available social media.

---

## Collaborators

Developers or collaborators can:

- Explore project implementations.
- View technologies used.
- Visit GitHub repositories.

---

## Portfolio Owner

The owner can:

- Update all content.
- Upload media.
- Add new projects.
- Manage skills.
- Maintain the portfolio without changing source code.

---

# 7. User Roles

The system defines two primary roles.

---

## Public Visitor

Authentication is not required.

Capabilities:

- View portfolio.
- View project details.
- Browse experiences.
- Browse skills.
- Open GitHub.
- Open Instagram.
- Open LinkedIn.
- Send email.
- Download CV.
- View responsive website on any device.

---

## Administrator

Authentication is required.

Capabilities:

- Login securely.
- Access dashboard.
- Manage Hero section.
- Manage About section.
- Manage Experiences.
- Manage Skills.
- Manage Projects.
- Upload images.
- Upload CV.
- Manage social media links.
- Configure website settings.
- Logout securely.

---

# End of Part 1

# 8. System Modules

The MyPortfolio application is divided into several independent modules. Each module has a specific responsibility and contributes to the overall functionality of the system.

The modular approach ensures better maintainability, scalability, and future extensibility.

---

## 8.1 Public Website Modules

The following modules are accessible by all visitors without authentication.

| Module              | Description |
| ------------------- | ----------- |
| Hero                | Displays the greeting/name, role, short introduction, two CTA buttons, social shortcuts, and profile frame. |
| About Me            | Displays the owner's name, professional summary/biography, and portrait frame with an availability badge. |
| Experience          | Displays experience entries beside a vertical timeline. |
| Skills & Tech Stack | Displays skill categories as icon-grid cards and an All Skills & Tech icon row. |
| Current Projects    | Displays up to six featured project cards on the homepage and links to the Projects listing page. |
| Projects Listing    | Displays project cards with category filters and pagination. |
| Project Detail      | Displays the project summary, Live Demo/View Code actions, hero image, description, tech-stack panel, project-information panel, and screenshot gallery. |
| Certificates        | Displays certificate artwork cards with concise supporting information. |
| Contact             | Displays Email, Instagram, LinkedIn, and GitHub contact methods plus a visual contact form. |
| Footer              | Displays brand/tagline, email, navigation links, social connections, and copyright. |

---

## 8.2 Admin CMS Modules

The following modules require administrator authentication.

| Module                  | Description                                                                   |
| ----------------------- | ----------------------------------------------------------------------------- |
| Authentication          | Secure administrator login using Supabase Authentication.                     |
| Dashboard               | Displays a quick overview of portfolio statistics and quick actions.          |
| Hero Management         | Manage Hero section content.                                                  |
| About Management        | Manage About Me content.                                                      |
| Experience Management   | Create, update, delete, and organize experiences.                             |
| Project Management      | Manage portfolio projects and project galleries.                              |
| Certificate Management  | Manage certificates and achievements.                                         |
| Skills Management       | Manage categorized technical skills.                                          |
| Social Links Management | Manage GitHub, LinkedIn, and Instagram URLs. Email is managed as About contact information. |
| Media Library           | Upload and manage images, CV files, and project assets.                       |
| Settings                | Manage general website configuration and footer brand/tagline. |

---

# 9. User Stories

This section describes how different users interact with the system.

---

## 9.1 Public Visitor

As a visitor,

I want to immediately understand who the portfolio owner is,

so that I can decide whether to continue exploring the website.

---

As a recruiter,

I want to review projects in detail,

so that I can evaluate the candidate's technical capabilities.

---

As a recruiter,

I want to see the technologies used in each project,

so that I know the candidate's technical expertise.

---

As a recruiter,

I want to download the candidate's CV,

so that I can review additional professional information.

---

As a client,

I want to view previous projects,

so that I can assess the quality of work.

---

As a visitor,

I want to visit the GitHub repository,

so that I can inspect the source code.

---

As a visitor,

I want to open the live demo,

so that I can try the application directly whenever available.

---

As a visitor,

I want to browse certificates,

so that I can understand the owner's learning journey.

---

As a visitor,

I want to access Instagram and LinkedIn,

so that I can connect with the portfolio owner.

---

## 9.2 Administrator

As an administrator,

I want to securely login,

so that only authorized users can manage the portfolio.

---

As an administrator,

I want to create a new project,

so that my portfolio remains up to date.

---

As an administrator,

I want to upload multiple screenshots,

so that visitors can better understand the project.

---

As an administrator,

I want to edit my skills,

so that I can keep my technology stack current.

---

As an administrator,

I want to manage certificates,

so that I can showcase my achievements.

---

As an administrator,

I want to update social media links,

so that visitors can always contact me.

---

As an administrator,

I want to upload a new CV,

so that recruiters always download the latest version.

---

# 10. Functional Requirements

Every functional requirement is uniquely identified using the following convention:

```
FR-[MODULE]-###
```

Example:

```
FR-PROJECT-001
```

This identifier will be referenced by Architecture, Database Design, and API Specification documents.

---

## Hero Module

| ID          | Requirement                                                         |
| ----------- | ------------------------------------------------------------------- |
| FR-HERO-001 | The system shall display the Hero section.                          |
| FR-HERO-002 | The administrator shall be able to edit Hero content.               |
| FR-HERO-003 | The system shall display two CTA buttons.                           |
| FR-HERO-004 | The system shall display GitHub, LinkedIn, and Instagram shortcuts. |
| FR-HERO-005 | The primary `Download CV` CTA shall open a chooser listing all CMS-managed CVs with individual downloads. |

---

## About Module

| ID           | Requirement                                                              |
| ------------ | ------------------------------------------------------------------------ |
| FR-ABOUT-001 | The system shall display About Me information.                           |
| FR-ABOUT-002 | The administrator shall be able to edit About Me content.                |
| FR-ABOUT-003 | The system shall display the owner's professional summary and biography in readable paragraphs; education may be included within the biography. |
| FR-ABOUT-004 | The administrator shall be able to upload a CV.                          |

---

## Experience Module

| ID         | Requirement                                                                                           |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| FR-EXP-001 | The system shall display experience in timeline format.                                               |
| FR-EXP-002 | The administrator shall be able to create experiences.                                                |
| FR-EXP-003 | The administrator shall be able to edit experiences.                                                  |
| FR-EXP-004 | The administrator shall be able to delete experiences.                                                |
| FR-EXP-005 | Experiences shall support Academic, Organization, Internship, Freelance, and Professional categories. |

---

## Project Module

| ID             | Requirement                                                              |
| -------------- | ------------------------------------------------------------------------ |
| FR-PROJECT-001 | The system shall display the portfolio projects stored in the system.    |
| FR-PROJECT-002 | The administrator shall be able to perform CRUD operations for projects. |
| FR-PROJECT-003 | Every project shall have its own detail page.                            |
| FR-PROJECT-004 | Every project shall support multiple screenshots.                        |
| FR-PROJECT-005 | The Project Detail page shall display the technologies associated with the project in its Tech Stack panel. |
| FR-PROJECT-006 | The project record shall retain architecture information; the current Figma does not show a dedicated Architecture panel. |
| FR-PROJECT-007 | The project record shall retain lessons-learned information; the current Figma does not show a dedicated Lessons Learned panel. |
| FR-PROJECT-008 | The Live Demo button shall only appear when a valid demo URL exists. |
| FR-PROJECT-009 | The GitHub repository action shall only appear when a valid GitHub URL exists. |
| FR-PROJECT-010 | The Projects listing shall support filtering by project category. |
| FR-PROJECT-011 | The Projects listing shall support pagination. |
| FR-PROJECT-012 | The homepage Current Projects section shall display up to six featured projects. |
| FR-PROJECT-013 | The project detail page shall display the project's associated tech stack and project category/date information. |

---

## Certificate Module

| ID          | Requirement                                                                  |
| ----------- | ---------------------------------------------------------------------------- |
| FR-CERT-001 | The system shall display certificates.                                       |
| FR-CERT-002 | The administrator shall be able to perform CRUD operations for certificates. |
| FR-CERT-003 | Every certificate shall support an image thumbnail.                          |
| FR-CERT-004 | Certificate records do not include credential verification links or credential IDs. |

---

## Skills Module

| ID           | Requirement                                                            |
| ------------ | ---------------------------------------------------------------------- |
| FR-SKILL-001 | Skills shall be grouped into categories.                               |
| FR-SKILL-002 | Every skill shall display an icon.                                     |
| FR-SKILL-003 | The administrator shall be able to perform CRUD operations for skills. |
| FR-SKILL-004 | The homepage shall display an All Skills & Tech row containing technology icons. |
| FR-SKILL-005 | Skill categories may include a short description displayed below the category title. |

---

## Contact Module

| ID             | Requirement |
| -------------- | ----------- |
| FR-CONTACT-001 | The system shall display GitHub. |
| FR-CONTACT-002 | The system shall display LinkedIn. |
| FR-CONTACT-003 | The system shall display Instagram. |
| FR-CONTACT-004 | The system shall display Email. |
| FR-CONTACT-006 | The system shall render the Figma contact form UI with Name, Email, Message, and Send Message controls. |
| FR-CONTACT-007 | The contact form shall not submit, store, or send messages in Version 1.0 because Contact Form Backend remains out of scope. |

---

# 11. Non-Functional Requirements

| ID      | Requirement                                                                 |
| ------- | --------------------------------------------------------------------------- |
| NFR-001 | The application shall be responsive on desktop, tablet, and mobile devices. |
| NFR-002 | The application shall support SEO optimization.                             |
| NFR-003 | Images shall be optimized for performance.                                  |
| NFR-004 | Authentication shall use Supabase Auth.                                     |
| NFR-005 | Portfolio content shall be dynamically loaded from the database.            |
| NFR-006 | The application shall use reusable UI components.                           |
| NFR-007 | The application shall follow clean coding practices.                        |
| NFR-008 | The application shall support future feature expansion.                     |

---

# 12. High-Level Sitemap

```
Public Website

Home
â”‚
â”œâ”€â”€ Hero
â”œâ”€â”€ About
â”œâ”€â”€ Experience
â”œâ”€â”€ Skills & Tech Stack
â”œâ”€â”€ Current Projects
â”œâ”€â”€ Certificates
â”œâ”€â”€ Contact
â””â”€â”€ Footer

Separate routes:
â”œâ”€â”€ /projects (Projects Listing: category filters and pagination)
â””â”€â”€ /projects/[slug] (Project Detail)

--------------------------------------------------

Admin CMS

Login

Dashboard

â”œâ”€â”€ Hero
â”œâ”€â”€ About
â”œâ”€â”€ Experience
â”œâ”€â”€ Projects
â”œâ”€â”€ Certificates
â”œâ”€â”€ Skills
â”œâ”€â”€ Social Links
â”œâ”€â”€ Media Library
â”œâ”€â”€ Settings
â””â”€â”€ Logout
```

---

# End of Part 2

# 13. Functional Module Specifications

This section describes the detailed specification of every functional module within the MyPortfolio application.

Each module includes its purpose, business rules, managed data, administrator actions, validation rules, and display behavior.

---

# 13.1 Hero Module

## Purpose

The Hero section serves as the first impression of the portfolio website.

It introduces the portfolio owner, highlights their professional identity, and encourages visitors to continue exploring the website.

---

## Business Rules

- Only one Hero section exists.
- Hero information is dynamically loaded from the database.
- Hero content can only be modified by the administrator.
- Social media links are displayed below the CTA buttons.
- Hero image should be optimized before display.

---

## Data Fields

| Field             | Required | Database Field |
| ----------------- | -------- | -------------- |
| Greeting / Name Title | âœ… | `title` |
| Role Subtitle | âœ… | `subtitle` |
| Short Introduction | âœ… | `description` |
| Hero Profile Image | âœ… | `hero_image_url` |
| Primary CTA Text (`Download CV`) | âœ… | `primary_cta` |
| Primary CTA URL | âœ… | CV URL |
| Secondary CTA Text (`Projects`) | âœ… | `secondary_cta` |
| Secondary CTA URL | âœ… | `/projects` |
| GitHub URL | âœ… | `github_url` |
| LinkedIn URL | âœ… | `linkedin_url` |
| Instagram URL | âœ… | `instagram_url` |

---

## Admin Actions

- View Hero
- Update Hero
- Upload Hero Image
- Update CTA Buttons
- Update Social Links

---

## Validation Rules

- Title, subtitle, and description cannot be empty.
- Hero image must be an image file.
- CTA destinations must resolve to a valid internal path or an available external URL. Download CV opens a list of all CMS-managed CVs, newest first with a deterministic tie break.
- Social links must use valid URLs.

---

## Display Rules

Desktop display order and composition:

1. Left column: greeting/name (for example, `Hi, I'm Raditya`).
2. Role subtitle (for example, `Software Developer`).
3. Short introduction paragraph.
4. CTA row: `Download CV` as the primary action and `Projects` as the secondary action.
5. Compact LinkedIn, GitHub, and Instagram icon links below the CTA row when URLs exist.
6. Right column: a simple rounded glass profile frame containing the Hero image.

The Hero image frame must not be filled with unrelated widgets or statistics.

---

## Future Enhancements

- Animated background
- Typing animation
- Availability status

---

# 13.2 About Module

## Purpose

The About section introduces the portfolio owner in greater detail.

This section presents the owner's name, professional headline, and biography beside a portrait frame. The biography may mention education or interests as prose; the Figma does not define separate education or CV controls in this section.

---

## Business Rules

- Only one About section exists.
- The biography supports multiple paragraphs.
- The profile portrait and availability badge are displayed in the media column. In Version 1.0, the badge text is static presentation copy and is not an editable About field because the approved About schema has no availability field.
- CV download is provided by the Hero CTA, not by a separate About-section button.

---

## Data Fields

| Field         | Required |
| ------------- | -------- |
| Full Name     | âœ…       |
| Headline      | âœ…       |
| Biography     | âœ…       |
| Profile Photo | âœ…       |
| Location      | Optional |
| Email         | âœ…       |

---

## Admin Actions

- Update full name, headline, and biography
- Upload profile photo
- Update location and email
- Upload CV through the CV management capability

---

## Validation Rules

- Full name, headline, biography, and profile photo are required.
- Email must be valid.
- CV file validation belongs to the CV management module.

---

## Display Rules

Display order and composition:

1. Centered `About Me` heading.
2. Two-column content area.
3. Text column: owner's name, professional summary/headline, and biography. The biography may contain multiple paragraphs.
4. Media column: rounded portrait frame.
5. Optional availability badge near the lower edge of the portrait frame.

The supplied Figma does not show a separate Education row, Location row, or Download CV button inside this section. Education may be mentioned in the biography. CV download is presented in the Hero section.

---

## Future Enhancements

- Languages
- Interests
- Hobbies

---

# 13.3 Experience Module

## Purpose

Display every meaningful experience related to software engineering regardless of whether it is academic, organizational, freelance, internship, or professional.

---

## Business Rules

Experience does not only represent employment.

Academic software projects may also be included.

Experiences are displayed in descending chronological order.

---

## Data Fields

| Field        | Required |
| ------------ | -------- |
| Position / Title | âœ…       |
| Organization     | âœ…       |
| Category         | âœ…       |
| Start Date       | âœ…       |
| End Date         | Optional |
| Description      | âœ…       |

---

## Admin Actions

- Create Experience
- Update Experience
- Delete Experience
- Reorder Timeline

---

## Validation Rules

- Organization cannot be empty.
- Position cannot be empty.

---

## Display Rules

Display as a vertical timeline with a thin vertical line and glass cards aligned beside it. Each card shows the position/title, organization, category/employment type, date range, and a concise description. Newest experience appears first.

---

## Future Enhancements

- Achievement list
- Team size
- External reference

---

# 13.4 Projects Module

## Purpose

Showcase software projects that represent the portfolio owner's technical abilities.

Projects are the core section of the portfolio.

---

## Business Rules

Every project has its own detail page.

Projects can contain multiple screenshots.

Projects may or may not have a live demo.

Each project retains its associated technologies, displayed in the Project Detail Tech Stack panel. The homepage and Projects listing cards do not display technology badges in the supplied Figma.

Status is maintained as project metadata but is not displayed as a badge on the supplied Figma Project Cards.

---

## Data Fields

| Field             | Required    |
| ----------------- | ----------- |
| Title             | âœ…          |
| Slug              | âœ…          |
| Short Description | âœ…          |
| Full Description  | âœ…          |
| Category          | âœ…          |
| Thumbnail         | âœ…          |
| Gallery           | Optional    |
| Tech Stack        | âœ…          |
| Architecture      | âœ…          |
| Role              | âœ…          |
| Timeline          | âœ…          |
| GitHub URL        | Optional    |
| Live Demo URL     | Optional    |
| Lessons Learned   | Recommended |
| Status            | âœ…          |
| Featured          | Optional    |
| Display Order     | Optional    |

---

## Admin Actions

- Create Project
- Edit Project
- Delete Project
- Upload Gallery
- Change Featured Status
- Assign project category
- Assign and reorder associated tech stacks

---

## Validation Rules

- Slug must be unique.
- Thumbnail is required.
- Live Demo URL is optional.
- GitHub URL is optional.

---

## Display Rules

Homepage Current Projects displays up to six featured projects in a compact card grid and a centered `View All Projects` action.

Project Card displays:

- 16:9 thumbnail with a subtle dark gradient near its lower edge
- Title
- Short description
- Separated bottom action row with `View Details` and a right arrow
- GitHub/code and Live Demo/globe icon links when their URLs exist

Do not display prominent technology or status badges on the Project Card; the supplied Figma card does not show them.

Projects Listing page displays:

- Centered `Project Gallery` title and short subtitle
- Category filter pills, including `All` and the configured project categories (the supplied reference shows Console, Desktop Application, and Mobile Application)
- Three-column card grid on desktop
- Centered pagination below the grid

Project Detail displays:

- `Back to Projects` link
- Large project title and short summary
- `Live Demo` and `View Code` actions when their URLs exist
- Large project hero image
- `About This Project` description in the main column
- `Tech Stack` panel in the side column
- `Project Information` panel containing project date/timeline and category
- `Screenshots` gallery in a two-column desktop grid
- Gallery images linked to the project's gallery records

Architecture, role, and lessons learned remain project data fields, but the supplied Project Detail Figma does not show dedicated panels for them. They must not be inserted into the visible layout unless the design is revised.

---

## Future Enhancements

- Demo video
- Case study
- Challenges
- Project metrics

---

# End of Part 3 (Section A)

# 13.5 Certificate Module

## Purpose

The Certificate module showcases learning achievements, seminars, workshops, bootcamps, competitions, and certifications that support the portfolio owner's continuous learning journey.

Certificates complement projects by providing evidence of ongoing self-development.

---

## Business Rules

- Certificates are displayed in descending order by issue date.
- Certificate image is required.
- Certificate records do not include credential URL or credential ID.

---

## Data Fields

| Field            | Required |
| ---------------- | -------- |
| Title            | âœ…       |
| Issuer           | âœ…       |
| Issue Date       | âœ…       |
| Certificate Image | âœ…      |
| Certificate Image | âœ…       |

---

## Admin Actions

- Create Certificate
- Update Certificate
- Delete Certificate
- Upload Certificate Image

---

## Validation Rules

- Title cannot be empty.
- Certificate image must be an image file.
- Title, slug, issuer, issue date, and certificate image must satisfy the certificate validation schema.

---

## Display Rules

Each certificate card uses the certificate artwork as its main visual element. Supporting information is limited to concise title, issuer, and/or issue-date text when available. The supplied Figma does not show a category chip or a separate prominent action button on the card. The issue date may be formatted as a concise month/year label.

---

## Future Enhancements

- Credential verification
- Search
- Filter by category

---

# 13.6 Skills & Tech Stack Module

## Purpose

Showcase technologies mastered by the portfolio owner.

Skills are categorized to improve readability.

---

## Business Rules

- Skills must belong to one category.
- Icons are displayed instead of proficiency percentages.
- Categories are displayed in predefined order.

---

## Categories

- Front-End
- Back-End
- Mobile
- Database
- DevOps & Cloud
- Tools
- Others

---

## Data Fields

| Field           | Required |
| --------------- | -------- |
| Technology Name | âœ…       |
| Category        | âœ…       |
| Category Description | Optional |
| Icon            | âœ…       |
| Display Order   | âœ…       |

---

## Admin Actions

- Create Skill
- Update Skill
- Delete Skill
- Reorder Skills

---

## Validation Rules

- Technology name cannot be empty.
- Icon is required.

---

## Display Rules

Display grouped by category using compact glass category cards. The supplied homepage reference shows Front-End, Back-End, and Mobile cards, each with a short category description and a grid of technology icons. Below the category cards, display an `All Skills & Tech` row of compact technology icon tiles. Additional categories may exist in the database; the UI should preserve the configured category order and responsive layout.

---

## Future Enhancements

- Featured Skills
- Recently Learned
- Years of Experience

---

# 13.7 Contact & Social Links Module

## Purpose

Provide multiple communication channels for visitors, recruiters, and collaborators.

---

## Business Rules

- Contact information is globally managed.
- Social links appear in Hero and Footer.
- Email address is clickable.
- The Hero Download CV chooser supports multiple published CVs and shows an empty state when none are available.
- The footer brand name and tagline are managed through Site Settings.

---

## Supported Platforms

- GitHub
- LinkedIn
- Instagram

- Email

---

## Data Fields

| Field             | Required |
| ----------------- | -------- |
| Brand name        | âœ…       |
| Tagline           | âœ…       |
| Footer description| Optional |
| Contact email     | Optional |
| GitHub URL        | Optional |
| LinkedIn URL      | Optional |
| Instagram URL     | Optional |


---

## Admin Actions

- Update site settings (brand name, tagline, footer description, contact email, Instagram URL, LinkedIn URL, GitHub URL) through Site Settings (PUT /api/settings).

---

## Validation Rules

- URLs must be valid.
- Email must be valid.
 number must be digits only, optional leading `+`.

---

## Display Rules

Hero

- LinkedIn, GitHub, and Instagram compact icon links below the CTA buttons.

Contact

- Centered `Contact Me` heading.
- A short invitation such as `Let's work together` and supporting sentence.
- Two columns: stacked contact methods on the left (Email, Instagram, LinkedIn, GitHub) and a glass form panel on the right (Name, Email, Message, Send Message).
- Contact methods are links; hide an optional method when its URL is not configured.

Footer

- Three columns: portfolio brand/tagline/email; navigation links; Instagram, LinkedIn, and GitHub connections.
- Divider and copyright row below the columns.

The contact form is visual-only in Version 1.0. There is no message submission endpoint, database persistence, or email-delivery integration. Do not add those behaviors without a separate scope approval.

---

## Future Enhancements

- Discord
- Calendly

---

# 13.8 Dashboard Module

## Purpose

Provide a quick overview of portfolio content for administrators.

---

## Business Rules

Dashboard focuses on content management instead of analytics.

---

## Dashboard Widgets

Projects

Experiences

Certificates

Skills

Last Updated

Quick Actions

---

## Quick Actions

- Add Project

- Add Experience

- Add Certificate

- Add Skill

---

## Future Enhancements

- Recent Activities
- Draft Content
- Storage Usage

---

# 13.9 Media Library Module

## Purpose

Centralized storage management for all uploaded assets.

---

## Supported Files

New image uploads: JPG/JPEG, PNG, and WEBP. Existing SVG assets remain available.

CV uploads: PDF.

---

## Admin Actions

- Upload File
- Delete File
- Replace File
- Copy Public URL

---

## Validation Rules

- Images only for image uploads.
- PDF only for documents.
- TASK 10D deployment follow-up: verify ingress limits for multipart requests. App caps are 5 MiB per image or 10 MiB per CV, plus 64 KiB of request overhead; upstream limits may be lower.
- Contact validation does not enforce a distributed sending quota. Configure and verify shared throttling in TASK 10D.
- Multiple public CVs are intentional. Public responses omit internal timestamps while keeping the fields needed to preview and download each CV.
- CV storage and database writes are not atomic. Failed storage deletion retains the row for retry; a database failure after storage deletion can temporarily leave a broken link. Failed cleanup after replacement may leave an old public object. No persistent retry queue or automatic orphan recovery is provided; concurrent operations on legacy shared objects can also leave an orphan.

---

## Future Enhancements

- Folder Management
- Search
- Drag & Drop Upload

---

# 13.10 Settings Module

## Purpose

Manage global application configuration.

---

## Configurations

Brand Name (required)

Tagline (required)

Footer Description (optional)

Contact Email (optional)


Instagram URL (optional)

LinkedIn URL (optional)

GitHub URL (optional)

---

## Admin Actions

Update brand identity (brand name, tagline, footer description)

Update contact information (contact email)

Update social media links (Instagram, LinkedIn, GitHub)

Save Changes (no double submission; single active record)

---

## Validation Rules

Footer brand name and tagline cannot be empty.

---

## TASK 09 Closeout â€” CONDITIONALLY READY

- The Prisma baseline was recorded and both Site Settings migrations were applied. PostgreSQL singleton constraints were verified.
- Public GET returned HTTP 200. Unauthenticated PUT returned HTTP 401. Invalid admin requests returned HTTP 400. Valid and repeated admin saves returned HTTP 200 and preserved the same singleton record ID.
- Manual checks passed for admin settings persistence and the desktop and mobile Footer. Empty social links stayed hidden. The Footer showed six unique navigation links and no WhatsApp link. CV management displayed normally; no CV data was changed.
- The temporary QA record was removed and the original empty Site Settings state was verified.
- **TASK 10 â€” Security Hardening (pending):** With an authorized authenticated non-admin session, verify that `PUT /api/settings` returns HTTP 403 and leaves Site Settings unchanged. This scenario was not run. Full security verification is not claimed.
- **Recovery limitation:** The public-schema backup archive was inspected, but backup restoration has not been tested.

---

## Future Enhancements

Theme Settings

Language Settings

Maintenance Mode

---

# End of Part 3

# 14. Security Requirements

The application shall implement the following security requirements.

| ID      | Requirement                                                            |
| ------- | ---------------------------------------------------------------------- |
| SEC-001 | Only authenticated administrators can access the Admin CMS.            |
| SEC-002 | Authentication shall use Supabase Authentication.                      |
| SEC-003 | All environment variables shall be stored securely using `.env.local`. |
| SEC-004 | Sensitive credentials shall never be exposed to the client side.       |
| SEC-005 | Uploaded files shall be validated before storage.                      |
| SEC-006 | Public users shall not have access to CMS routes.                      |
| SEC-007 | Database access shall follow Row Level Security (RLS).                 |

## 14.1 TASK 10B Closeout â€” CLOSED â€” CONDITIONALLY READY

- **10A-02 â€” CMS authorization:** Protected CMS layout verifies Supabase identity and current `admin_users` membership on a fresh server render. Hero PUT uses the shared `verifyAdmin` guard; protected APIs retain their authorization checks.
- **10A-03 â€” Login session protection:** Login returns only `success` and `message`, with `Cache-Control: no-store`. Session cookie writes are staged until admin membership is verified; rejected logins do not publish newly issued credentials.
- **10A-09 â€” Session lifecycle:** Proxy preserves refreshed session cookies and SDK cache headers on the final response, including redirects. Logout returns an error if sign-out fails; the UI shows an error and stays on the current page on HTTP or network failure.

**Verification evidence (not rerun at closeout):**

- **Mocked regressions:** 14/14 passed; baseline was 12 failures and 2 passes. Run `node --import tsx --test tests/auth.test.cjs`. Authenticated non-admin `PUT /api/settings` returned 403 before body parsing or mutation in the mocked test only.
- **Static and local checks:** TypeScript, production build with a loopback database fixture, and implementation diff check passed. ESLint had 0 errors and 2 pre-existing warnings. Targeted source review found no additional confirmed defects.
- **User-confirmed live browser QA:** 15/15 passed. Anonymous access redirected without showing protected content; existing admin login succeeded with a minimal response body and `no-store`. Dashboard, Hero, and Settings navigation worked. Hard refresh preserved the session. Logout succeeded and direct protected access redirected back to login.

**Carry forward to TASK 10E:** Live authenticated non-admin `PUT /api/settings` remains blocked until an authorized non-admin session is available; verify 403 and unchanged data. Verify actual token rotation, client navigation after admin membership revocation, and live logout failure handling. Session persistence is not proof of token rotation. Backup restoration and isolated Prisma migration replay remain untested.

**Open release blockers:** 10A-01 (Next.js dependency advisories), 10A-10 (Supabase grants and RLS verification), and 10A-11 (remaining dependency advisories). This closeout does not establish production security readiness.

---

## 14.2 TASK 10C Closeout â€” CLOSED â€” CONDITIONALLY READY

- **10A-04 â€” PARTIAL (Contact):** Zod input validation, a streamed 32 KiB request limit, malformed JSON rejection, header-injection prevention, HTML escaping, fixed sender and recipient addresses, and stable errors are implemented. Distributed rate limiting is deferred to TASK 10D. No real test emails were sent.
- **10A-05 â€” PASS (Local Verification):** `GET /api/projects/[id]`, `GET /api/cv`, `GET /api/experience/[id]`, and `GET /api/skills/[id]` return stable public errors. Detail routes validate UUIDs and distinguish malformed identifiers, missing records, and internal failures. Tested failures did not disclose raw exceptions.
- **10A-06 â€” PASS (Local Verification):** Multiple publicly downloadable CVs are intentional, not a security defect. The multi-CV modal, individual downloads, deterministic newest-first ordering, minimal public metadata, and protected admin management are preserved. Failed storage deletion retains the database row; retry can proceed if the object is already absent. Conditional database mutations protect against a concurrent replacement. If replacement succeeds but old-object cleanup fails, the new CV remains available and the CMS shows a warning. Database and storage operations are not atomic, and orphan recovery is not guaranteed.
- **10A-07 â€” PASS (Local Verification):** HTTP(S) and managed storage origin and bucket validation are implemented. Supported external links and legitimate local asset paths remain valid. No existing stored URLs were rewritten.
- **10A-08 â€” PASS (Local Verification):** Admin authorization precedes parsing. Multipart requests and files are bounded; MIME, extension, and signature checks run before storage. New SVG uploads are rejected; existing SVG assets are preserved. JPG/JPEG, PNG, WEBP, and CV PDFs remain supported. These checks do not establish complete malware detection or deployment ingress protection.

**Verification evidence (not rerun at closeout):**

- **Mocked automated regressions:** 51/51 passed: 37/37 TASK 10C and 14/14 existing TASK 10B authentication tests. RED runs reproduced contact validation, error disclosure, CV cleanup, URL validation, and upload defects; the final suite passed after the fixes.
- **Static checks:** TypeScript and `git diff --check` passed. ESLint reported 0 errors and 2 pre-existing warnings.
- **Build:** Production build passed using a safe loopback database fixture. This was not live runtime verification.
- **Project-owner-confirmed live browser QA: 17/17 passed.**
  - **Public CV (5/5):** Download CV button worked; all available CVs appeared; newest-first ordering worked; individual downloads worked; the mobile modal displayed correctly.
  - **Contact form (3/3):** Form displayed correctly; empty fields and invalid email were rejected.
  - **Admin CV management (4/4):** Settings loaded after login; all existing CVs remained visible; preview/download worked; edit and delete dialogs opened and could be cancelled.
  - **Image upload and portfolio (5/5):** Hero and About pickers excluded SVG; Project and Certificate pickers excluded SVG; JPG, PNG, and WEBP remained selectable; existing images and assets rendered correctly; social, project, and certificate links worked.
  - Browser QA did not exercise successful email delivery, live uploads, CV replacement/deletion, or storage failure recovery. File picker checks did not verify server-side upload enforcement.

**Carry forward to TASK 10D:** Configure and verify reliable distributed contact rate limiting, subject to platform and plan support. Verify deployment ingress request limits and reconcile them with application caps: 5 MiB per image and 10 MiB per CV PDF, plus 64 KiB multipart overhead. All other TASK 10D scope remains unchanged.

**Carry forward to TASK 10E:** Preserve every verification item in Â§14.1. Verify live contact delivery and abuse controls with approved safe fixtures. Verify live uploads and CV mutations with authorized isolated fixtures, including storage deletion retry and replacement partial-failure recovery. Review existing public storage URL exposure and orphan recovery limitations.

**Residual CV risks:** A database failure after storage deletion can leave a broken link until retry. Failed replacement cleanup can leave an old public object. Concurrent deletion of legacy records that share an object can leave an orphan. An ambiguous database response can report replacement failure after commit; admins should reload and inspect the current CV before retrying. No persistent orphan recovery queue exists.

**Open release blockers:** 10A-01 (Next.js dependency advisories), 10A-10 (Supabase grants and RLS verification), and 10A-11 (remaining dependency advisories). This closeout does not establish production security readiness.

---

# 15. Performance Requirements

| ID       | Requirement                                                   |
| -------- | ------------------------------------------------------------- |
| PERF-001 | Homepage should load within 2 seconds on a stable connection. |
| PERF-002 | Images shall be optimized using Next.js Image Optimization.   |
| PERF-003 | Lazy Loading shall be implemented where appropriate.          |
| PERF-004 | API responses should be under 500 ms for normal operations.   |

---

# 16. SEO Requirements

The public portfolio should be optimized for search engines.

## Requirements

- Dynamic page title
- Meta description
- Open Graph metadata
- robots.txt
- sitemap.xml
- Canonical URL
- Semantic HTML
- Structured heading hierarchy (H1-H3)

---

# 17. Accessibility Requirements

The application should follow basic accessibility practices.

## Requirements

- Keyboard navigation
- Alt text for images
- Accessible button labels
- Color contrast compliance
- Responsive typography

---

# 18. Design Philosophy

The supplied Figma frames and `05_UI_GUIDELINE.md` are the visual reference for the public website. The PRD defines functional scope and content behavior; it does not replace the detailed visual tokens in the UI Guideline and Design System.

The overall product follows three principles.

## Professional

The website should present a professional image suitable for recruiters and clients.

## Minimalist

Only meaningful information should be displayed. Avoid unnecessary visual clutter.

## Maintainable

Every public content should be manageable from the Admin CMS without modifying the source code.

---

# 19. Success Metrics

The project will be considered successful if:

- All portfolio content is managed through the CMS.
- Public website is fully responsive.
- SEO metadata is implemented.
- Projects support detailed case study pages.
- Admin can perform CRUD operations without modifying code.
- Deployment is completed successfully.

---

# 20. Assumptions

- Only one administrator manages the system.
- Internet connection is available.
- Supabase services are operational.
- Vercel is used for deployment.
- Visitors do not require authentication.

---

# 21. Risks

| Risk                       | Mitigation                                       |
| -------------------------- | ------------------------------------------------ |
| Supabase downtime          | Backup database regularly.                       |
| Image upload failure       | Validate files before upload.                    |
| Broken external links      | Periodically review social links.                |
| Growing project complexity | Maintain documentation and modular architecture. |

---

# 22. Future Roadmap

## Version 1.1

- Blog Module
- Search Projects
- Search Certificates

---

## Version 1.2

- Dark Mode
- Multi-language
- Visitor Analytics
- Contact Form

---

## Version 2.0

- Multi-admin support
- Portfolio Templates
- Public REST API
- Headless CMS

---

# 23. Glossary

| Term | Description                       |
| ---- | --------------------------------- |
| CMS  | Content Management System         |
| CTA  | Call To Action                    |
| CRUD | Create, Read, Update, Delete      |
| RLS  | Row Level Security                |
| SEO  | Search Engine Optimization        |
| API  | Application Programming Interface |

---

# 24. Final Approval

| Item                        | Status   |
| --------------------------- | -------- |
| Project Scope               | Approved |
| Features                    | Approved |
| Functional Requirements     | Approved |
| Non-Functional Requirements | Approved |
| Design Philosophy           | Approved |
| Development Ready           | âœ… Yes   |

---


---

# 25. TASK 10D.1 â€” Conditional Closeout (Dependency Remediation)

**Status:** CONDITIONALLY COMPLETE â€” LOCAL VERIFICATION PASSED; RESIDUAL SECURITY RISKS AND RELEASE BLOCKERS REMAIN.

## Accepted Results
- CSRF protection and route-level verification.
- Supabase Auth and server configuration validation.
- Security headers (CSP report-only; HSTS deferred to verified HTTPS ingress).
- Next.js 16.5.3 historical advisory remediation.
- Critical and compatible transitive dependency remediation (cross-spawn 7.1.2, proxy-addr 2.0.8, body-parser 2.4.0, ip-address 10.7.8, brace-expansion 5.1.6/1.1.22, systeminformation 5.33.42, undici 7.30.5, fast-uri 3.1.9, js-yaml 4.3.3, nanoid 3.3.20, source-map-js 1.3.0).
- shadcn 4.24.1 upgrade (devDependencies placement approved).
- Prisma and Prisma Client retained at 7.9.0 (temporary deferral).
- 103/103 regression tests passing.
- TypeScript, ESLint, git diff --check, and safe loopback production build passing.
- Two pre-existing ESLint warnings (react-hooks/incompatible-library).

## Audit History Correction
- Original TASK 10A production audit: 3 critical, 21 high, 9 moderate (total 33).
- Final TASK 10D.1 production audit: 0 critical, 7 high, 1 moderate (total 8).
- Final full audit: 0 critical, 7 high, 9 moderate (total 16).
- Production entry count decreased by 75.76%. This is not a quantified security-risk reduction.

## Residual Risks
- Finding 11 remains open. See §29 for the owner's temporary risk acceptance.
- Prisma 7.10.1 provides partial remediation but retains vulnerable effect and mysql2 dependencies.
- Retaining Prisma 7.9.0 is a temporary deferral, not permanent risk acceptance.
- Exact advisory-level residual exposure and runtime reachability remain incompletely verified.
- CSP remains report-only.
- HSTS remains deferred to verified HTTPS ingress.
- Finding 10 Supabase permissions remains a release blocker.
- Shared contact rate limiting and upload ingress verification remain pending hosting capabilities.
- TASK 10E live verification remains pending.

## Documented Scope Deviations
- Dependency version overshoots during compatible remediation (npm update resolved above approved targets), subsequently approved by owner.
- shadcn placement moved from devDependencies to dependencies by npm install, then restored to devDependencies.

## Note
TASK 10D is not complete. MyPortfolio is not release-ready. Residual security risks and release blockers remain. TASK 10D.2 has not begun.

## Manual QA Closeout (Owner-Confirmed)
- Manual browser QA: 19/19 PASS.
- Security correction and retest: 9/9 PASS.
- Admin login, Site Settings save, logout, and post-logout CMS access denial work correctly.
- No new browser runtime errors.
- All five expected browser security headers present.
- Exposed admin session revoked.
- Exposed database password rotated; local connection configuration updated.

### Logout Regression Resolution
- Root cause: missing trusted-origin configuration (`NEXT_PUBLIC_SITE_URL` and `CSRF_DEVELOPMENT_ORIGINS` unset) in local `.env`, not application logic.
- Correction: set `CSRF_DEVELOPMENT_ORIGINS=http://localhost:3000` in `.env` and restart `next dev`.
- Redundant `Content-Type` workaround in `LogoutButton.tsx` reverted; CSRF helper unchanged.

### Required Trusted-Origin Configuration
- Development: `CSRF_DEVELOPMENT_ORIGINS=http://localhost:3000` (comma-separated exact origins, no trailing slash).
- Production: `NEXT_PUBLIC_SITE_URL=https://<production-origin>` (exact origin, no trailing slash).
- `.env` must remain ignored and never committed.

### Credential Remediation (Owner-Confirmed)
- Exposed admin session revoked; exposed database password rotated and local connection configuration updated.
- No credential values, tokens, connection strings, or complete environment contents recorded.

---

# 26. TASK 10D.2 — Final Database Security Verification and Closeout

**Status:** CONDITIONALLY COMPLETE — CONDITIONAL READINESS; NOT UNCONDITIONAL PRODUCTION READY.

## 26.1 Database Audit and Findings

- 16 approved public tables: RLS enabled 16, FORCE RLS 0.
- Effective anon table privileges: 0/128.
- Effective authenticated table privileges: 0/128.
- Effective postgres table privileges: 128/128.
- Effective service_role table privileges: 128/128.
- Explicit column ACL count: 0.
- Postgres schema-specific default ACL remediation verified: tables `{postgres=arwdDxtm/postgres, service_role=arwdDxtm/postgres}`, sequences `{postgres=rwU/postgres, service_role=rwU/postgres}`, functions `{postgres=X/postgres, service_role=X/postgres}`.
- supabase_admin default ACL entries unchanged (outside approved remediation scope).
- Residual PUBLIC EXECUTE/USAGE and managed default privileges remain outside approved remediation scope.
- Finding 10 remediated within approved scope; residual risks documented.

## 26.2 Backup Scope, Structural Verification, and Recovery Limitations

- Fresh backup archive structurally validated.
- Isolated restoration and migration replay remain untested.
- Storage object bytes are not backed up.
- Strict TLS certificate-chain verification unresolved.
- DIRECT_URL DNS resolution unresolved; Prisma configuration uses DATABASE_URL (session pooler).

## 26.3 Approved Application-Schema Hardening Migration

- Migration `20261227213000_hardening_public_objects` applied successfully.
- Four migrations total: all with `finished_at` populated, `rolled_back_at` null.
- Migration checksums verified (SHA-256 on raw bytes, all 4 match live Prisma checksums exactly).
- No FORCE RLS applied.
- No storage policy changes in migration.
- No global default revocations.
- Migration file uncommitted in git (untracked).

## 26.4 Owner-Executed Storage Policy Removal

- Owner removed `Allow upload portfolio` INSERT policy via Supabase Dashboard Storage Policies interface (successful deletion notification).
- `Allow read portfolio` SELECT policy retained (PERMISSIVE, SELECT, roles public, USING bucket_id='portfolio', WITH CHECK null).
- No other storage policy changes authorized.
- storage.objects RLS enabled, FORCE disabled.
- No unexpected storage write policies remain.
- certificates, cv, and portfolio buckets remain public with null file_size_limit and null allowed_mime_types.

## 26.5 Live Catalog Verification

- 16 public tables: RLS enabled 16, FORCE RLS 0.
- Effective anon/authenticated table privileges: 0/128 each.
- Effective postgres/service_role table privileges: 128/128 each.
- Explicit column ACL count: 0.
- storage.objects RLS enabled, FORCE disabled.
- Direct anonymous storage upload rejected with HTTP 403 in all three buckets (portfolio, certificates, cv) — RLS violation "new row violates row-level security policy".
- Anonymous CMS image upload rejected with HTTP 401 (POST /api/upload).
- Anonymous CMS CV upload rejected with HTTP 401 (POST /api/cv).

## 26.6 Migration Checksum Consistency

All four migration checksums match exactly between live Prisma and local SHA-256:

| Migration | Match |
|---|---|
| `0_init` | yes |
| `20261227000000_add_site_settings` | yes |
| `20261227000001_enforce_site_settings_singleton` | yes |
| `20261227213000_hardening_public_objects` | yes |

No applied migration modified. No `migrate resolve` or redeploy executed.

## 26.7 Automated and Manual QA Results

**Automated regression (not rerun at closeout):** 103/103 passed.
- auth.test.cjs: 20/20
- cv-security.test.cjs: 16/16
- input-security.test.cjs: 14/14
- public-api.test.cjs: 9/9
- server-config.test.cjs: 12/12
- task-10d-env.test.cjs: 19/19
- task-10d-headers.test.cjs: 1/1
- task-10d.test.cjs: 12/12

**Static checks (not rerun at closeout):** TypeScript exit 0; ESLint 0 errors, 2 pre-existing warnings (react-hooks/incompatible-library); production build exit 0 (37/37 static pages).

**Manual QA:** 22/22 passed.
- Previous 16/16: public-page, CMS-read, login/logout, and download checks.
- Final 6/6: CMS Settings write/persistence/restoration, authorized image upload, authorized PDF/CV upload, public CV visibility and download, disposable CV deletion, disposable image cleanup.

**Live verification (agent-executed):** Server reachability (200), GET /api/cv public read (200), public CV PDF download (200), anonymous upload rejection (401 x2), direct anon storage upload rejection (403 x3).

## 26.8 Authorized Application Compatibility

Owner-confirmed live browser QA:
- CMS Settings write, persistence, and restoration: PASS.
- Authorized image upload: PASS.
- Authorized PDF/CV upload: PASS.
- Public CV visibility and download: PASS.
- Disposable CV deletion: PASS.
- Disposable image cleanup: PASS.

Authorized application compatibility verified via owner-reported live browser evidence.

## 26.9 Anonymous Upload Rejection

- POST /api/upload (anonymous): 401 Unauthorized.
- POST /api/cv (anonymous): 401 Unauthorized.
- Direct anon storage upload — portfolio: 403 RLS violation.
- Direct anon storage upload — certificates: 403 RLS violation.
- Direct anon storage upload — cv: 403 RLS violation.

## 26.10 Owner-Confirmed Fixture Cleanup

- Disposable CV row and storage object removed (owner-confirmed).
- Disposable image object removed from portfolio bucket (owner-confirmed).
- No residual disposable fixtures remain (owner-confirmed).
- Fixture absence not independently verified by database or storage catalog queries.

## 26.11 Remaining Limitations and Release Verification Requirements

Retain as outstanding (carry into TASK 10E):
- Strict TLS certificate-chain verification unresolved.
- DIRECT_URL DNS resolution unresolved.
- Isolated backup restoration and migration replay untested.
- Storage object bytes not backed up.
- Authenticated non-admin direct storage upload test blocked (no authorized non-admin session).
- Live authenticated untrusted-origin upload rejection unverified.
- Independent fixture absence verification not performed (owner-confirmed only).
- Data API remains enabled.
- Managed supabase_admin defaults and residual PUBLIC privileges remain outside approved scope.
- Bucket-level MIME and size restrictions unchanged (null limits).
- Earlier migration execution skipped some requested preflight corrections.
- Remaining Prisma dependency advisories from TASK 10D.1.
- Shared contact rate limiting and hosting ingress constraints remain for TASK 10D.3.
- Do not claim unconditional production readiness.

**Final TASK 10D.2 status:** CONDITIONALLY COMPLETE.

---

## 27. TASK 10D.3B.2B — Isolated Contact Rate-Limiter Verification

**Status: CONDITIONALLY COMPLETE.** PostgreSQL 17.12 and real PrismaPg passed in an isolated loopback fixture. This does not authorize live migration or deployment. See the [security runbook and 10D.3B.2C handoff](../security/task-10d-3b/rollback-runbook.md#task-10d3b2b--isolated-verification-closeout).

- **Migration defect:** The ownership query alias `r` collided with the declared PL/pgSQL `r RECORD`, raising `record "r" is not assigned yet`. Renamed only the query alias to `owner_role`. Final SHA-256 for `20261227220000_add_contact_rate_limit`: `b56248e7c1d8c70a72f3b8b5c2fb8712e73166e55efa121f2933bed21f05921f`. All five migrations replayed in order; history and file checksums matched. Four historical migrations unchanged.
- **PrismaPg defect:** RED: UTC passed (exit 0), but `Asia/Jakarta` admitted an expected daily denial (exit 1). The adapter discarded the offset on reads and serialized offset-free Date parameters. GREEN: database epoch milliseconds and explicit UTC ISO timestamp parameters restored correct window matching under `Asia/Jakarta` (exit 0).
- **Security:** `postgres` ownership; RLS on, FORCE off; no policies or column ACLs; composite PK, expiry index and nonnegative check present. Default ACL hardening retained. Effective privileges including `MAINTAIN`: anon/authenticated 0/8 each, postgres/service_role 8/8 each. Both unprivileged roles were denied SELECT.
- **Runtime:** Basic 5/IP hourly, 20 global hourly and 50 global daily quotas passed; latest blocked reset wins and denials do not write. Concurrent admitted/denied: 5/4 same client, 20/6 distinct, 1/7 at daily 49. Lock visibility, timeout and release passed; injected second-increment and cleanup failures rolled back. Cleanup removed 100 expired rows, skipped locked rows and preserved active rows. Rollback SQL removed only the intended table and dependents in isolation; Prisma history was not edited.
- **Final checks:** Targeted 27/27; full 130/130; TypeScript passed; ESLint zero errors and two existing warnings; fixture production build 37/37 static pages. All exited 0. Graceful shutdown exited 0; readiness probe exited 2, and the postmaster, listener and disposable workspace were absent.
- **Gate D and Gate E complete (development only):** Standard Prisma deploy exited 0 after a verified fresh archive. Read-only Gate E verification at `2026-12-28T04:51:21.716Z` used portable `psql` 17.12 over strict TLS and exited 0. Five migration entries matched local raw-byte checksums; all were finished and none rolled back. The new table matched the pinned migration and was empty. All 17 public tables, 544 effective privilege checks, default ACLs and Storage baseline matched. See the [readiness plan](../security/task-10d-3b/readiness-plan.md) for evidence.
- **TASK 10D.3B conditionally complete:** Production HMAC provisioning, live contact and abuse testing, and deployment remain pending. Actual UTC boundary crossings and backup restoration were not tested. Storage object bytes are excluded from backup. `DIRECT_URL` DNS remains unresolved. Prisma CLI hostname verification is source-qualified; no runtime mismatch test ran. TASK 10D.3C was not started at that handoff.

### TASK 10D.3C — Upload ingress hardening

New image and PDF uploads share a 4 MiB (4,194,304-byte) file cap. The 65,536-byte multipart allowance gives a 4,259,840-byte request cap, 240,160 bytes below the assessed Vercel Hobby function limit. Actual hosted ingress behavior remains pending.

Image upload, CV creation, and CV replacement retain authorization and CSRF checks before body parsing, streamed byte counting, HTTP 413 rejection, and MIME, extension, and signature checks. JPEG, PNG, WEBP, and PDF support are unchanged; new SVG uploads remain unsupported. Storage authorization and CV replacement and deletion safeguards are unchanged. The cap applies only to new uploads, not stored files, public download links, multiple public CVs, or metadata-only edits.

CMS upload coverage: Hero image, About profile image, project thumbnail, certificate image, and CV creation and replacement. Project gallery, Skills, and Tech Stack have no multipart file upload. The CMS checks new file size before submission, handles non-JSON HTTP 413 responses, and rejects invalid success payloads.

**Status: CONDITIONALLY COMPLETE.** Hosted Vercel ingress boundaries and actual platform-generated HTTP 413 behavior remain pending deployment verification on the authorized custom domain.

Automated verification: baseline Node suite 130/130, focused 39/39, and full 139/139 across 11 test files. Local TypeScript, ESLint, and isolated Webpack build exited 0. ESLint reported two existing React Hook Form warnings. The build generated 37/37 static pages using a physical dependency copy, dummy environment values, and the established Node TCP guard. Tracked CRLF-aware diff and new-file whitespace checks passed. All five applied migrations matched their recorded raw SHA-256 values.

Process deviations: The original TDD RED phase was skipped. The recovery client test initially failed to load its not-yet-created helper, not on a behavioral assertion. The earlier in-tree build lacked environment and network isolation controls. No evidence establishes whether it accessed live services. Exact-limit CV creation was verified through owner manual QA, not a dedicated API-level regression test.

**Owner-reported localhost manual QA: 21/21 PASS.**

- **CMS image upload (7/7):** Hero, About profile, project thumbnail, and certificate image each display the 4 MiB limit. A valid image exactly 4 MiB uploaded successfully. A file one byte over was rejected. SVG was rejected.
- **CMS CV upload (7/7):** CV creation and replacement each display the 4 MiB limit. A valid PDF exactly 4 MiB uploaded successfully. A PDF one byte over was rejected. Oversized replacement preserved the original CV. Metadata-only rename and valid PDF replacement succeeded.
- **Public compatibility (4/4):** Existing images remained visible. The Download CV modal displayed all CVs. Individual downloads succeeded. The owner reported that existing files larger than 4 MiB remained accessible where available.
- **Cleanup and session (3/3):** The owner reported deleting only disposable QA files, restoring original data, and confirming original CVs remained available. Logout succeeded and unauthenticated CMS access was denied.

Fixture cleanup and the existence of legacy oversized files were not independently verified.

---

### TASK 10D.3D.2A — Runtime database TLS and pooling

PrismaPg runtime requires a trusted CA and DNS hostname for strict TLS. The pool starts at one connection per pool with a 2,000 ms connection/acquisition timeout and 10,000 ms idle eviction. These are provisional, not deployment-wide limits. Prisma CLI configuration and applied migrations are unchanged. Supavisor transaction mode remains a qualification candidate, not an approved runtime endpoint. See the [runtime qualification runbook](../security/task-10d-3d/runtime-database.md) for owner configuration and release gates.

Initial Webpack preload failed before Next.js startup on a Windows path. The corrected, quoted forward-slash path retained the TCP guard and passed (exit 0, 37/37 static pages). Final review added required database identity fields, single percent-decoding of the database name, and current CA validity checks. Final review RED: 8/39 expected failures; GREEN: 51/51 focused and 178/178 full. TypeScript and ESLint exited 0; two existing React Hook Form warnings remain. The post-review guarded Webpack build also exited 0 with 37/37 static pages. The isolated build does not qualify the live endpoint or hosted connection budgets.

### TASK 10D.3D — Simplified production configuration

1. **TASK 10D.3D — Conditionally complete.** The owner confirmed that a read-only `SELECT 1` passed through the application’s PrismaPg runtime over strict TLS against the Supabase transaction pooler on port 6543. This confirms basic connectivity only. Hosted configuration remains pending; see the [owner checklist](../security/task-10d-3d/production.md). No automatic fallback.
2. **TASK 10E:** Local functional and security QA complete, subject to hosted smoke testing.
3. **Deployment and launch:** Proceed after owner configuration and QA sign-off. Leave Preview unused initially.

The app retains strict runtime TLS, explicit pooling, CSRF checks, CSP Report-Only and existing security headers. Production auth cookies use `Secure`. The build runs no migrations or seeds.

Closeout evidence (reused): 180/180 automated tests passed. TypeScript and ESLint passed with two existing React Hook Form warnings from ESLint. The isolated production build generated 37/37 static pages. All five migrations are unchanged.

**Backlog, not launch gates:** Advanced TLS integration tests, database stress and connection-budget testing, a dedicated least-privilege runtime role, backup restoration drills, and advanced CSP enforcement. No restore drill or load qualification is claimed; CSP remains report-only.

### TASK 10E - Final QA closeout

**Status: Complete, subject to hosted smoke testing.** Owner-reported local QA: **22/22 passed** — public website 5/5, CV 3/3, CMS 5/5, file uploads 4/4, contact form 2/2, and basic security 3/3.

The contact form returned HTTP 503 because `RATE_LIMIT_HMAC_SECRET` was missing or invalid. The owner corrected the local environment and confirmed the form worked. No application code change was required.

Reused evidence: 180/180 automated tests passed; TypeScript and ESLint passed with two existing ESLint warnings; the isolated production build generated 37/37 static pages; the owner confirmed basic strict-TLS PrismaPg connectivity on port 6543. No checks were rerun for this closeout. Advanced security enhancements remain in the backlog above.

#### Deployment checklist

- **Vercel Hobby:** Use Node.js 22.x and `npm run build`, with no migration or seed hooks. Set [Production variables](../security/task-10d-3d/production.md), including a valid `RATE_LIMIT_HMAC_SECRET`. Keep Preview unused.
- **Supabase Free:** Confirm the target project has the existing schema and Storage buckets. Configure the port 6543 runtime URL and trusted CA. Set Auth Site URL to the canonical HTTPS origin; keep public signup disabled.
- **Resend Free:** Publish the DNS records Resend provides and confirm the sending domain is verified. Set the Production sending key, verified sender, and owner recipient.
- **Custom domain:** Add the domain to Vercel and configure DNS. Confirm HTTPS and redirect alternate hostnames to the canonical domain. Set `NEXT_PUBLIC_SITE_URL` to the exact canonical origin, without a trailing slash.
- **Before launch:** On the custom domain, smoke-test public pages and CVs, CMS sign-in and sign-out, one disposable upload, and one approved contact delivery. Confirm anonymous admin access is denied and clean up disposable data.

## UI Finalization

**Status: Completed and owner-approved.** The owner approved the public portfolio, CMS login, and CMS dashboard. See §28 for accepted verification evidence, including owner-reported manual QA (40/40 passed).

Design requirements: Match the public portfolio to the supplied Figma at 1440px and preserve responsive layouts at 1024px, 768px, and 390px. Keep CMS content, public interactions, and backend behavior unchanged.

# 28. Final Regression & UI Verification

**Owner accepted: CONDITIONALLY COMPLETE — Ready for Production Readiness Assessment.** This closes local regression review only. It does not authorize production configuration or deployment.

## 28.1 Automated and isolated build evidence

Baseline: `main` at `a35a565`, with the accepted correction in `tests/runtime-database.test.cjs`. The fixture now compares canonical LF certificate text strictly across LF, CRLF, and escaped-newline inputs. Production TLS behavior did not change. Explicit CRLF coverage increased the suite from 198 to 199 tests.

- Full regression: 199/199 passed. Focused runtime TLS: 40/40 passed. TypeScript exited 0. Full ESLint reported zero errors and the two previously documented React Hook Form warnings.
- Guarded isolated production build: exit 0. Next.js 16.5.3, Webpack compilation 57 seconds, TypeScript 25.8 seconds, static generation 37/37. Used the actual generated Prisma client and declarations, without a type-check bypass or real service credentials.
- Both results predate the subtitle correction in `src/app/(public)/projects/page.tsx` from `I?ve` to `I’ve`. No layout or styling changed. Scoped ESLint and whitespace checks passed for both corrections. No full rerun for closeout.

## 28.2 Browser observations and owner QA

Isolated production browser checks used synthetic data. Homepage screenshots at 1440, 1024, 768, and 390px showed no horizontal overflow or hero overlap. Checks covered navigation, project filters and pagination, empty results, detail rendering, CV ordering, reduced motion, and unauthenticated CMS redirect. The read-only fixture lacked an authenticated session and usable gallery and certificate images. Automated CMS CRUD, gallery and certificate interactions remained blocked. These checks do not establish live integration.

**Owner-reported local QA: 40/40 passed, zero failed or skipped.** These observations are separate from automated browser evidence.

- **Public portfolio 10/10:** Homepage sections, smooth navigation and Home, cross-page navigation and history, lens gestures, project filters and pagination, details and gallery, lightbox and certificate preview, modal dismissal, CV downloads, and dynamic footer.
- **Visual and responsive 9/9:** Hero reload without visible flash, ScrollReveal, Recess lighting return, desktop fit, tablet and mobile layouts, mobile navigation, keyboard focus, reduced motion, and acceptable physical-device scrolling.
- **CMS 15/15:** Dashboard counts, nine destinations, sidebar and drawer, Hero and About editing, experience, project, certificate, skill and category CRUD, screenshot management, CV management, rejection above 4 MiB, preservation after failed replacement, settings and footer synchronization, confirmation, cancellation and validation.
- **Authentication 6/6:** Anonymous redirect, incorrect password rejection, admin login redirect, smoke and loader, logout, and access rejection after logout.

## 28.3 Performance and remaining checks

Headless Edge on Windows, 1440×850, DPR 1. Three approximately four-second programmatic homepage scrolls. Frame intervals in milliseconds:

| Run | Intervals | Median | P95 | P99 | Worst |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 240 | 16.7 | 17.1 | 17.2 | 17.3 |
| 2 | 239 | 16.7 | 17.0 | 17.4 | 33.4 |
| 3 | 240 | 16.7 | 16.9 | 17.3 | 18.4 |

One interval exceeded 25 ms; none exceeded 50 ms. No long tasks or non-input layout shifts were recorded in these windows. Owner feedback is qualitative. These traces do not establish universal 60 FPS or rule out intermittent stutter. No further animation optimization is authorized.

Retain the [production checklist](../security/task-10d-3d/production.md), [runtime qualification](../security/task-10d-3d/runtime-database.md), and existing security limitations. Prior basic TLS connectivity does not qualify hosted configuration.

- **Hosted verification pending:** Authentication and session lifecycle, live non-admin rejection and membership revocation, refresh and logout failure, upload ingress and platform errors, database connectivity and TLS, contact delivery and shared rate limiting.
- **Not independently verified:** Contact browser feedback, browser lifecycle edge cases, fixture cleanup and restoration of edited records.
- **Deferred:** Remaining dependency advisories, backup restoration and storage object recovery. Preserve existing backlog and release-gate distinctions.

# 29. Production Readiness — PR.2 Residual Dependency Decision

**CONDITIONALLY COMPLETE — TEMPORARY RESIDUAL DEPENDENCY RISK ACCEPTED.** Owner decision: 2026-12-30. Review by 2027-01-29. Finding 11 remains open, not remediated.

## 29.1 Investigation outcomes

- **PR.2A:** `npm audit --omit=dev --json` exited 1: eight affected packages, zero critical, seven high and one moderate. These package ratings reflect seven underlying advisories across `deepmerge-ts`, `effect`, `find-my-way`, `valibot` and `mysql2`. `prisma`, `@prisma/config` and `@prisma/dev` inherit findings. No application-runtime exploit was demonstrated. This does not prove safety or hosted exclusion.
- **PR.2B–C:** CLI isolation initially appeared feasible with conditions. Moving `prisma` to `devDependencies` failed: npm retained the optional peer chains through `@prisma/client` in the production-only install. The owner rejected and restored both manifest changes.
- **PR.2D:** Separate CLI tooling was conditionally feasible but not recommended. It adds operational complexity, and cross-project client generation remains unverified. Prisma 7.10.1 offers partial remediation only. Prisma 8 compatibility and complete remediation were not established.

## 29.2 Owner acceptance and launch conditions

- Retain Prisma CLI, Client and PostgreSQL adapter at resolved version 7.9.0. Restrict CLI workflows to trusted inputs in private, owner-operated environments. Never expose Prisma Studio or development servers in production. No automatic migrations or client generation during hosted builds.
- Before public launch, inspect hosted function artifacts for the CLI and affected packages. Local traces alone cannot establish exclusion. Stop and reassess before launch if hosted evidence contradicts the current exposure assessment.
- Review advisories and supported fixes by **2027-01-29**. Reassess sooner if relevant advisories change, a coordinated fix becomes available, runtime packaging changes or MySQL is introduced. Any extension requires a new explicit owner decision. This is a maintenance deadline, not an application expiration date.

This decision authorizes neither deployment nor public launch. Other security and recovery gates remain unchanged. PR.3 — Recovery and Target Database Baseline requires owner approval before work begins.

# 30. PR.3 — Recovery and target database closeout

**CONDITIONALLY COMPLETE — LOCAL DATABASE AND STORAGE RECOVERY VERIFIED**

The [owner recovery runbook](../security/production-recovery/README.md) records the 2026-12-30 07:07:49 UTC paired backup, initial fingerprint mismatch, UTC resolution and successful local drill. All 17 tables and 26 objects recovered in 83.616 seconds including cleanup. Back up within 24 hours of mutable content changes and before consequential changes. Retain at least two verified generations. The four-hour local target was met; one business day for hosted recovery remains unverified.

PR.3D verified target identity over strict TLS on session pooler 5432. Five completed migrations matched raw committed checksums. All 56 recorded relations, 128 column definitions and 26 named constraints matched; every constraint was validated. Not every unique index definition was independently compared. Application row freshness was not checked.

All 17 tables were owned by postgres with RLS enabled, FORCE disabled and no public policies. All 544 effective privilege checks and six scoped default ACL entries matched. No unexpected column access was found. The rate-limit table matched four required columns, count default zero, composite key, nonnegative check and expiry index.

All 26 Storage metadata records matched. The three buckets remain public without bucket-level MIME or size limits. Storage objects retain RLS and only the portfolio SELECT policy, with no write policies. Catalog checks do not prove authenticated non-admin denial.

Auth identity and managed-service recovery, hosted Storage restoration and an encrypted offline copy remain pending. The hosted runtime credential was not inspected; least privilege remains unresolved. Finding 11 remains open under §29 temporary acceptance, review due 2027-01-29. No new risk acceptance is granted.

All hosted gates remain: packaging, canonical HTTPS and ingress, Preview isolation, runtime TLS and pooling, authentication and session lifecycle, non-admin denial, uploads, contact delivery and shared rate limiting. The next owner decision is domain acquisition, followed by PR.4 Provider and Environment Configuration. Neither deployment nor public launch is authorized.

# 31. PR.6A — Hosted public and SEO verification

**CONDITIONALLY COMPLETE — not final production launch approval.** This status supersedes the public verification portion of the §30 readiness snapshot only.

## 31.1 Production and public checks

The owner confirmed `https://rdtyazall.bandit.my.id` as the production origin. `rdtyazall.vercel.app` permanently redirects there (HTTP 308), and HTTP redirects to HTTPS. The detached apex `bandit.my.id` is reserved for future projects. Resend continues to use `mail.bandit.my.id`.

- Initial checks on the former origin returned HTTP 200 for the homepage, project gallery and project detail. `/about`, `/certificates` and `/contact` redirected to their homepage sections. The final origin returned 200 for all three main pages. Owner browser QA on the final hostname passed 6/6.
- All eight sampled public APIs returned 200 JSON: settings, hero, about, projects, certificates, skills, experience and CV. Both CV records exposed only `id`, `fileName`, `fileUrl` and `fileSize`. Both PDF downloads, a project image and a certificate image returned 200 on HEAD.
- Initial homepage headers included HSTS (`max-age=63072000`), CSP Report-Only, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, Referrer-Policy and Permissions-Policy. HTML used private/no-store caching; sampled APIs required revalidation. These checks do not establish authenticated access controls or runtime TLS.

## 31.2 SEO and verification evidence

`4ac072e` corrected titles, added page-specific canonicals and preserved Open Graph previews. Database lookup failures propagate rather than becoming missing records. Hosted HTML showed one canonical and matching `og:url` per valid page: `/` (origin without trailing slash accepted), `/projects` and `/projects/portfolio-cms`. Titles were `MyPortfolio`, `Project Gallery | MyPortfolio` and `Portfolio CMS | MyPortfolio`. Browser and Twitterbot requests agreed on descriptions, site name and indexing directives.

Before the asset correction, full regression passed 205/205. The guarded isolated Webpack build generated 37/37 static pages. Loopback rendering used mocked Prisma records, not live services. After `a7e6b6f` added the dedicated preview, focused SEO tests passed 7/7, TypeScript and scoped lint passed, and whitespace checks passed.

On **2027-01-01 at 11:17 UTC**, hosted GET `/og/portfolio.png` returned HTTP 200, `image/png`, a valid PNG signature, 1200 × 630 pixels and 105698 bytes. Homepage and gallery Open Graph and Twitter images matched this URL and declared dimensions. The detail retained its project-specific Open Graph thumbnail, previously verified as 200 `image/png`. No obsolete `/images/hero.png` social references remained.

## 31.3 Remaining launch gates

Missing projects still return streamed HTTP 200, temporarily accepted. Hosted responses contained the not-found payload and `noindex` without a canonical or conflicting robots or Googlebot directives. The missing `/images/hero.png` fallback in `HeroSection` remains a separate latent issue. Third-party social cache refresh remains unverified.

Outstanding gates remain: hosted dependency packaging and §29 risk review, Preview isolation, runtime TLS, pooling and least privilege, authentication and session lifecycle, non-admin denial, Storage and uploads, contact delivery and shared rate limiting, and §30 recovery requirements. No additional risk acceptance or launch approval follows from PR.6A.

# 32. PR.6B - Hosted authentication and authorization verification

**Status: CONDITIONALLY COMPLETE.** Production origin: `https://rdtyazall.bandit.my.id`. PR.6B.1 is **COMPLETE**: local authentication architecture and the controlled verification plan were reviewed.

## Hosted anonymous and administrator authentication

- **PR.6B.2 — CONDITIONALLY COMPLETE.** Anonymous dashboard and About CMS requests returned 307 to `/myadmin/login` with `private, no-store`. The exact About redirect body remains unconfirmed. Login returned 200 with a generic form. Public revalidation of that page was not evidence of sensitive caching. `GET /api/dashboard` returned generic 401. No unexpected session cookies or sensitive markers were detected. Owner browser QA passed 5/5.
- **PR.6B.3 — CONDITIONALLY COMPLETE.** The owner confirmed the intended Ready production deployment; the exact revision was not recorded. Invalid login passed 5/5 checks. Administrator login returned 200 with a minimal response. Session cookies used Secure, mixed HttpOnly, SameSite Lax, path `/`, production-host scope and valid persistent expiry.
- Authenticated login, dashboard document and API used `private, no-store`. The API returned 200, Age 0 and Vercel MISS. Initial document status and cache indicator transcription errors were resolved by the owner's refresh checklist. Session persistence and independent anonymous isolation passed 8/8 checks. At 2027-01-01 14:52:49 UTC, an independent anonymous dashboard API request returned generic 401, Age 0 and Vercel MISS. One cross-client check does not establish isolation across all cache locations.

## CSRF and logout verification

- **PR.6B.5 — CONDITIONALLY COMPLETE.** Six credential-free malformed JSON requests to `POST /api/auth/login` passed on 2027-01-01 between 14:56:53 and 14:56:57 UTC. Trusted Origin and trusted Referer fallback each returned 400. Untrusted Origin, conflicting Origin and Referer, both headers absent, and literal `Origin: null` each returned 403. All responses used `private, no-store`, with no unexpected session cookies, redirects or sensitive disclosures. No Supabase authentication was attempted.
- **PR.6B.6 — CONDITIONALLY COMPLETE.** Installed Supabase SDK source confirmed the default global sign-out scope. The owner explicitly approved its account-wide impact, signed in privately and accessed the dashboard. `POST /api/auth/logout` returned 200 at 2027-01-01 15:04:03 UTC with `private, no-cache, no-store, must-revalidate, max-age=0`. The owner confirmed a minimal success response, navigation to login, protected CMS denial and generic dashboard API 401, then closed the isolated browser.
- The server instructed the browser to expire a session cookie with `Max-Age=0`. Actual browser removal was not independently inspected. Neither logout success nor the subsequent 401 independently proves server-side revocation.

## Deferred and unverified checks

- **PR.6B.4 — BLOCKED / DEFERRED.** Source-level membership enforcement was reviewed and mocked non-admin authorization tests previously passed. No supported same-origin non-admin sign-in path was identified. The owner deferred additional test infrastructure. No disposable identity or temporary administrator membership was created. Hosted authenticated non-admin 403, non-admin mutation denial and live membership-removal enforcement remain **UNVERIFIED**. Anonymous 401 does not establish authenticated 403.
- **UNVERIFIED:** Browser cross-site behavior and authenticated mutation CSRF protection. The six login cases tested server-side origin enforcement only.
- **UNVERIFIED:** Actual token refresh and rotation, browser session-cookie removal, independent server-side revocation and hosted logout failure. Session persistence does not prove rotation. Prior mocked logout failure coverage remains in place.

## Sanitized security-handling incident

An administrator session credential was inadvertently included in shared request-header evidence during manual logout verification. Global logout had returned success. The owner was advised not to reuse or share the exposed credential and to wait for the existing access token to expire before further authenticated testing. Actual expiry, independent revocation and absence of misuse were not verified.

## Conditional closeout and remaining launch gates

PR.6B records bounded evidence only. Deferred checks are not passes or final launch risk acceptance. Previous risk decisions remain unchanged. PR.6C, PR.6D, PR.6E, PR.6F and PR.7 remain open. No launch approval follows from this closeout.

# 33. PR.6C - Hosted database and Storage verification

## Recovery baseline (PR.6C.1B)

The paired production backup at 2027-01-01 15:53:23.361 UTC took 41.746 seconds. Two verified generations were retained. The 45,134-byte custom archive had 123 numbered TOC entries, definitions and data for 17 public tables, and five completed migrations matching committed checksums. All 26 Storage objects (17,382,698 bytes) passed size, mapping and hash checks. Nine managed references resolved. Before and after backup, application fingerprints, schema, migration history, security metadata and Storage inventory matched. All three rate-limit rows were unchanged.

The one-time exception allowed normal contact rate-limit counter changes while other writers paused. It does not amend recovery policy. PostgreSQL 17.12 source established native pg_dump repeatable-read, read-only transaction behavior. Separate inventory queries used explicit read-only transactions over the session pooler on port 5432 with TLS verify-full. The role itself was not restricted to reads.

## Owner-reported hosted QA (PR.6C.2–4)

After confirming the waiting period had passed, the owner completed Skill and Experience CRUD and deleted both QA-6C2-7F3D9A fixtures. The skill icon changed from react to typescript and the experience description changed. Exact counts and individual HTTP statuses were not supplied. Elapsed time does not establish token expiry, revocation or absence of misuse.

The owner created QA 82F1 Temporary Certificate with a small PNG, verified CMS and public display, replaced it with a 4,194,304-byte PNG and verified both views again. The 4,194,305-byte selection was rejected. A 32-byte signature mismatch produced a broken preview. The owner cancelled without submitting it. The original image survived both checks. The owner deleted the fixture.

The owner uploaded a small PDF, opened the public download and renamed it to QA-82F1 Temporary CV.pdf without replacing the file. Displayed date, order and content stayed unchanged. Exact uploadedAt equality and object identity during rename were not established. Oversized (4,194,305 bytes) and invalid PDF selections were rejected. The original remained intact. A 4,194,304-byte replacement downloaded and opened with updated content. The owner deleted the fixture and reported original CV count, order and downloads intact.

## Independent comparison (PR.6C.5 - CONDITIONALLY COMPLETE)

The original fingerprint procedure was unavailable. Offline pg_restore extracted COPY data into memory without a restore or database connection. Live JSONB rows came from an explicit UTC repeatable-read, read-only snapshot. Comparison decoded COPY escapes, normalized nulls, timestamps, integers and booleans, and matched every column by primary key, including composite keys. Archive counts, column coverage, key uniqueness, row-order independence and escape handling were checked. No new hashes were compared with historical fingerprints.

All 17 counts matched. Fourteen of 15 application tables matched exactly. All five skill keys matched, with one existing row differing only in updated_at. A second snapshot confirmed this. The owner confirmed intentionally editing and saving an existing skill to correct its icon during QA and accepted the timestamp difference. This plausibly explains the difference, but the causal link was not independently established. Final visible fields, including the icon, matched the archive. No rollback was required.

Five migration records matched the archive and all five checksums matched committed Git bytes. The scoped schema and security inventory matched, including 56 relations, 128 columns, 26 constraints, 39 indexes, 30 roles, 24 default ACL entries, one policy and 238 grants. Both original CV records and order by uploaded_at, created_at and ID descending matched. No known QA labels remained. Three rate-limit rows matched separately.

Paginated HTTPS listings across portfolio, certificates and cv matched all 26 keys and 17,382,698 bytes, with no additions or omissions. Available metadata matched excluding last_accessed_at. All nine original managed references matched and resolved. The comparison took 4.809 seconds, with 2,676,495 bytes peak traced Python allocations, 259,287 SQL output bytes and three listing requests, excluding follow-up and client memory. No objects were downloaded. Inventory agreement does not prove byte equality or individual deletion history.

## PR.6C.6 - CLOSED CONDITIONALLY COMPLETE

Selection checks do not establish backend signature or oversized rejection, HTTP statuses or the Vercel ingress cutoff. Project and gallery upload lifecycles remain deferred pending a reliable cleanup workflow. Fresh restore, atomic cross-service consistency, managed Auth recovery, encrypted offline retention and hosted Storage restoration remain unverified. This closeout is neither full security qualification nor launch authorization. PR.6D and later gates remain open.

# 34. PR.6D - Hosted contact and shared rate limiting

**CLOSED CONDITIONALLY COMPLETE.** On 2027-01-01 at 16:33 UTC, an empty JSON object and an invalid email each returned HTTP 400, the same generic validation error and Cache-Control: no-store. No sensitive details appeared. Read-only PostgreSQL observations before and after showed zero active client, global hourly and global daily reservations.

The owner reported HTTP 503 at about 16:36 UTC. Runtime logs indicated missing or invalid sender or recipient configuration. The owner corrected both Production secrets and redeployed the same revision without source changes. At about 16:46 UTC the owner confirmed Gmail delivery from contact@mail.bandit.my.id, subject New Message from QA PR6D 82F1 via Portfolio, correct name and message, and correct reply-to without sending a reply.

At 16:50:53 UTC, independent read-only observation showed three reservations in one client bucket (3/5), three globally for 16:00–17:00 UTC (3/20) and three globally for the UTC day (3/50). All observed counts remained within limits. Source places quota reservation before sender and recipient validation. The known failure and success plausibly account for two reservations. The third remains unattributed. The owner recalls a possible retry but cannot confirm it. Concurrent traffic and shared fallback grouping remain possible. The owner accepts this attribution limitation.

Prior local real-PostgreSQL integration evidence covers concurrency and failure paths, not hosted enforcement. Hosted 429 boundaries, concurrency and failure injection remain deferred. These observations do not establish exact request attribution or full hosted limiter qualification.

# 35. PR.6E - Hosted runtime security

**CLOSED CONDITIONALLY COMPLETE under revised owner acceptance.** Owner dashboard evidence showed Ready and Latest on main, commit message `docs(qa): record hosted authentication verification and deferred checks`, and a same-revision redeployment after Production contact configuration changes. Exact SHA was not independently displayed. Resources listed 44 functions and 90 static assets. Visible functions used Node.js 22.x with a displayed maximum duration of 300 seconds. Middleware matched `/myadmin/:path*`. The inspected view offered navigation, path copying, observability, logs and analytics, not complete function manifests or bundle inspection.

Source specifies Node.js 22.x, a Next.js build without migration or seed hooks, and certificate verification for production database connections. Hosted workflows demonstrated connectivity, not the deployed TLS settings or pooler port. Prior owner-confirmed strict TLS transaction-pooler connectivity was separate. Preview credential exclusion was not independently established.

The owner explicitly revised §29.2: actual hosted packaging inspection is deferred until **2027-01-29**, not passed. Prisma 7.9.0 remains temporarily accepted. Finding 11 stays open. Historical audit: zero critical, seven high and one moderate affected packages. The 98 local trace manifests do not prove hosted exclusion. No public exploit path was identified in the reviewed PostgreSQL application. Vulnerabilities are not claimed remediated. Review earlier if advisories, supported fixes, runtime exposure evidence or architecture change. No automatic extension; any extension requires a new owner decision. Other §29 safeguards remain in force.

# 36. PR.6F and PR.7 - Final hosted smoke check and launch readiness

**PR.6F CLOSED CONDITIONALLY COMPLETE.** Read-only checks at https://rdtyazall.bandit.my.id returned HTML 200 for `/` and `/projects`, JSON 200 for `/api/settings` and `/api/cv`, and generic JSON 401 for anonymous `/api/dashboard`. Both CV records exposed only ID, filename, URL and size. HTTP returned plain text 308 to the canonical HTTPS homepage. Basic response checks found no unexpected sensitive markers. CV and dashboard responses were rechecked after correcting smoke assertions to match the source response envelopes. This was not a comprehensive security scan.

**PR.7 READY FOR OWNER LAUNCH APPROVAL.** No unresolved mandatory blocker remains under the revised acceptance. The owner retains the launch decision. Sections 31–35 document the custom domain, HTTPS, public pages, CMS authentication and representative CRUD, Certificate and CV uploads, database and Storage comparison with the accepted skill timestamp difference, actual email delivery and reply-to, shared reservations with incomplete attribution, and two retained recovery generations.

Earlier limitations remain in force: deferred authentication checks and independent token revocation, dedicated least-privilege role assessment, CSP Report-Only, non-atomic Storage cleanup, project and gallery uploads, backend rejection and ingress limits, hosted quota boundaries and failure paths, packaging exclusion and recovery gaps. This is not full security or disaster recovery qualification. Availability and free-tier terms are not guaranteed.

## Maintenance handover

- Review Finding 11 and hosted packaging by 2027-01-29 or sooner on the triggers above.
- Back up before consequential changes and within 24 hours of mutable content changes. Retain at least two verified generations.
- Track domain renewal, Supabase inactivity, provider quotas and pricing. Monitor contact delivery and failures.
- Revisit deferred security checks, orphan cleanup, encrypted offline retention and hosted recovery drills.

# End of Document

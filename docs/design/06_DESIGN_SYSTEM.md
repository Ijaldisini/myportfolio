# Design System

---

## Document Information

| Item | Value |
|---|---|
| Project Name | MyPortfolio |
| Document ID | MP-DS-001 |
| Version | 1.1.0 |
| Status | Draft for Review |
| Author | Raditya Fahrizal |
| Last Updated | December 2026 |
| Visual Reference | `05_UI_GUIDELINE.md` and the supplied Figma screenshots |

## Revision History

| Version | Date | Description | Author |
|---|---|---|---|
| 1.0.0 | July 2026 | Initial Design System | Raditya Fahrizal & ChatGPT |
| 1.1.0 | December 2026 | Updated tokens, component hierarchy, and page components to match the supplied Figma design | Raditya Fahrizal |

## Table of Contents

1. Purpose and Principles
2. Design Tokens
3. Component Hierarchy
4. Folder Structure
5. Core Components
6. Navigation and Layout Components
7. Glass Components
8. Feature Components
9. Page Sections
10. Page Composition
11. Component Props Reference
12. Responsive and Accessibility Rules
13. Development Workflow
14. Component Checklist

---

# 1. Purpose and Principles

The Design System defines reusable UI components and implementation rules for MyPortfolio. It is the implementation companion to `05_UI_GUIDELINE.md`.

Goals:

- Maintain the visual appearance shown in the supplied Figma references.
- Reuse UI components across homepage, Projects, Project Detail, and Admin routes.
- Keep shared styling consistent and centralized.
- Separate reusable presentation components from feature-specific data and business logic.
- Support responsive layouts, accessibility, and performance.

Core principles:

1. **Consistency:** shared components use the same tokens and interaction states.
2. **Composition:** complex sections are composed from smaller components.
3. **Single responsibility:** each component has a clear presentation or interaction role.
4. **Data through props:** reusable components do not hardcode project or profile content.
5. **Accessibility:** controls support keyboard interaction, labels, and visible focus.
6. **Responsive behavior:** components adapt without causing horizontal page overflow.

---

# 2. Design Tokens

All shared styles should use these tokens instead of introducing arbitrary per-component values.

## 2.1 Color Tokens

| Token | Value | Intended Use |
|---|---|---|
| `color-background` | `#091A2F` | Main page background |
| `color-background-deep` | `#08192E` | Dark variation and footer |
| `color-aurora-indigo` | `#171A4A` | Gradient transition |
| `color-aurora-purple` | `#2F1975` | Homepage purple region |
| `color-glass` | `rgba(255,255,255,0.08)` | Standard glass surface |
| `color-glass-strong` | `rgba(35,52,74,0.78)` | Stronger glass panel |
| `color-glass-border` | `rgba(203,213,225,0.30)` | Glass outlines |
| `color-accent` | `#DCCEFF` | Primary lavender accent |
| `color-text-primary` | `#F8FAFC` | Headings and primary text |
| `color-text-body` | `#E2E8F0` | Body text |
| `color-text-muted` | `#B8C3D3` | Secondary descriptions |
| `color-text-subtle` | `#94A3B8` | Metadata |
| `color-success` | `#22C55E` | Success state |
| `color-warning` | `#F59E0B` | Warning state |
| `color-error` | `#EF4444` | Error state |

## 2.2 Background Tokens

| Token | Value / Rule |
|---|---|
| `background-grid-line` | `rgba(148,163,184,0.08)` |
| `background-grid-size` | `100px`–`120px` |
| `background-aurora` | Vertical transition from navy through indigo/purple and back to navy on the homepage |
| `background-project-pages` | Navy with subtle square grid; no prominent purple wash |
| `background-footer` | Solid deep navy |

The grid and aurora are decorative background layers and must sit behind the content.

## 2.3 Typography Tokens

| Token | Font | Weight | Size Guideline |
|---|---|---:|---:|
| `font-hero` | General Sans | 800 | 48px–64px |
| `font-page-title` | General Sans | 700 | 48px–56px |
| `font-section-title` | General Sans | 700 | 28px–36px |
| `font-card-title` | General Sans | 600 | 16px–20px |
| `font-body` | Inter | 400 | 16px |
| `font-supporting` | Inter | 400 | 14px |
| `font-metadata` | Inter | 400–500 | 12px–14px |

Line height: approximately `1.2` for headings and `1.6`–`1.7` for body text.

## 2.4 Radius Tokens

| Token | Value | Usage |
|---|---:|---|
| `radius-sm` | 8px | Compact controls |
| `radius-md` | 12px | Buttons and inputs |
| `radius-lg` | 20px | Cards and image frames |
| `radius-xl` | 24px | Large panels |
| `radius-pill` | 999px | Navbar and filter chips |

## 2.5 Surface and Shadow Tokens

| Token | Rule |
|---|---|
| `glass-blur` | `16px`–`24px` |
| `glass-border` | `1px solid rgba(203,213,225,0.30)` |
| `shadow-card` | Soft dark shadow; use only when separation is needed |
| `shadow-hover` | Slightly stronger than `shadow-card`, never harsh |
| `glow-accent` | Subtle lavender glow used only for hover/focus emphasis |

## 2.6 Spacing Tokens

Use a consistent spacing scale based on 4px increments. Important layout references:

- Section spacing: `80px`–`120px` on desktop.
- Card padding: `16px`–`24px`.
- Grid gap: `20px`–`24px`.
- Form field gap: `12px`–`16px`.

---

# 3. Component Hierarchy

The component hierarchy follows a simplified Atomic Design approach.

```text
Page
└── Page Sections
    ├── Feature Components
    │   ├── Cards
    │   ├── Panels
    │   └── Feature-specific Controls
    └── Shared Components
        ├── Layout
        ├── Navigation
        ├── Glass Surfaces
        ├── UI Primitives
        └── Feedback
```

## 3.1 UI Primitives

- Button
- IconButton
- Input
- Textarea
- Badge / Chip
- Avatar
- Divider
- Skeleton
- Tooltip

## 3.2 Shared Components

- Container
- Section
- Grid
- Stack
- GlassCard
- GlassPanel
- GlassButton
- GlassInput
- Navbar
- Footer
- Pagination
- Modal
- Toast

## 3.3 Feature Components

- HeroProfileCard
- ProjectCard
- CertificateCard
- ExperienceCard
- SkillCategoryCard
- TechIconTile
- ProjectInfoPanel
- ProjectGallery
- ContactMethodItem

---

# 4. Folder Structure

Reusable components are grouped by visual responsibility.

```text
components/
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
│   └── TechIconTile.tsx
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

The tree describes component responsibilities. It does not require creating every listed file immediately; add components when their corresponding feature is implemented.

---

# 5. Core Components

## 5.1 Container

**Purpose:** keeps page content aligned to a shared maximum width.

Requirements:

- Center content horizontally.
- Use a maximum width of approximately `1200px` on desktop.
- Apply responsive horizontal padding.
- Do not set a fixed page width.

## 5.2 Section

**Purpose:** provides consistent vertical spacing and semantic section structure.

Requirements:

- Accept `id`, `className`, and children.
- Support the spacing rules from the UI Guideline.
- Avoid embedding feature-specific business logic.

## 5.3 Grid

**Purpose:** creates consistent responsive layouts.

Common patterns:

- Projects listing: 3 columns on desktop, 2 on tablet, 1 on narrow mobile.
- Homepage featured projects: use the same card component and grid behavior.
- Certificates: responsive grid that preserves image legibility.
- Project screenshot gallery: 2 columns on desktop, 1 on narrow mobile.

## 5.4 Button and GlassButton

GlassButton supports four variants:

| Variant | Appearance | Intended Use |
|---|---|---|
| `primary` | Lavender fill with dark navy text | Main CTA, e.g. Download CV, submit action |
| `secondary` | Blue-gray glass fill with subtle light border | Supporting action, e.g. Projects, Live Demo, View Code |
| `outline` | Transparent background, lavender border and text | Alternative action or selected outline control |
| `icon` | Compact glass/icon surface | Icon-only action |

States:

- Default
- Hover
- Focus-visible
- Active
- Disabled
- Loading (when the action is asynchronous)

Rules:

- Buttons use `8px`–`12px` radius unless the control is intentionally pill-shaped.
- Keep button height and horizontal padding consistent within the same action row.
- A button must receive its label/children and behavior through props.
- Use an anchor for navigation and a button for actions; do not use a button for a link destination.

## 5.5 GlassCard

**Purpose:** a reusable translucent card surface.

Used by:

- ProjectCard
- CertificateCard
- ExperienceCard
- SkillCategoryCard
- ContactMethodItem
- Project information panels

Style:

- Standard glass surface or stronger blue-gray glass surface.
- Thin light border.
- Rounded corners (`20px`–`24px`).
- Soft shadow only where required.
- Optional backdrop blur.

## 5.6 GlassPanel

**Purpose:** a larger information surface, especially for project metadata and admin content.

The panel should share the same glass tokens as GlassCard but may use stronger surface opacity for text-heavy content.

## 5.7 Badge / Chip

**Purpose:** compact labels such as technology, category, date, or project type.

Style:

- Compact horizontal padding.
- Rounded-full shape.
- Blue-gray translucent background.
- Thin subtle border.
- Small but readable text.

## 5.8 Input and Textarea

**Purpose:** reusable glass form fields.

Requirements:

- Visible label.
- Glass background and subtle border.
- Lavender focus ring.
- Error text connected to the relevant field.
- Keyboard access and clear disabled state.

---

# 6. Navigation and Layout Components

## 6.1 Navbar

The public navbar is a centered floating pill.

Items, in order:

- Home
- About
- Experience
- Skills
- Projects
- Certificates
- Contact

Appearance:

- Rounded-full glass surface.
- Compact height and typography.
- Thin border and subtle blur.
- Active/hover state uses lavender emphasis.

Behavior:

- Links to homepage sections use their section IDs.
- Links to independent routes navigate to those routes.
- At small widths, preserve a single-row navigation pattern or use an accessible compact alternative; do not wrap the labels into multiple lines.

## 6.2 Breadcrumb / Back Link

Used on Project Detail and nested admin pages.

Project Detail starts with a `Back to Projects` text link and a left-arrow icon. It should be visually quieter than the project title.

## 6.3 Pagination

Used on Projects listing and admin tables.

- Centered row on the public Projects page.
- Previous and Next controls use secondary glass buttons.
- Current page uses the lavender active style.
- Disabled states must be visually and semantically clear.

## 6.4 Footer

The public footer is a three-column desktop layout:

1. Brand name, tagline, and email.
2. Navigation list.
3. Social connections with icon and readable text.

A thin divider separates the columns from the copyright row. On mobile, the columns stack in the same order.

---

# 7. Glass Components

## 7.1 GlassCard

Base surface for small and medium content blocks. It should not contain feature-specific data retrieval.

## 7.2 GlassPanel

Larger glass surface for metadata, settings, forms, and admin content.

## 7.3 GlassModal

Used for confirmation, upload preview, and image preview.

Required behavior:

- Blur/dim overlay.
- Close button.
- Escape-key support.
- Click-outside behavior when safe for the current action.
- Focus management and accessible dialog labeling.

## 7.4 GlassDropdown

Used for filters, user menus, and category selection. Must support keyboard navigation and visible focus.

---

# 8. Feature Components

## 8.1 HeroProfileCard

Purpose: displays the profile image in the Hero section.

Contains:

- Profile image in a rounded glass frame.
- Optional small availability badge near the lower edge.

Do not add unrelated metrics, statistics, or extra content to the frame.

## 8.2 ProjectCard

The same component is used on the homepage featured-project grid and the Projects listing page.

Composition:

1. Project thumbnail (`16:9`).
2. Subtle dark gradient at the lower image edge.
3. Project title.
4. Short description.
5. Divider.
6. Bottom action row: `View Details` with arrow on the left; GitHub/code and live-demo icons on the right when URLs exist.

Props:

- `title`
- `slug` or `detailHref`
- `thumbnail`
- `description`
- `githubUrl` (optional)
- `demoUrl` (optional)
- `className` (optional)

Do not require technology/status badges in this card; the supplied Figma card does not show them. Technology details are displayed on Project Detail.

## 8.3 CertificateCard

Contains:

- Certificate image.
- Title.
- Issuer and/or issue date when available.
- Optional credential link.

The image is the main focus. Keep metadata concise.

## 8.4 ExperienceCard

Contains:

- Position/title.
- Organization.
- Employment type when available.
- Date range.
- Concise description.

The card is used beside a vertical timeline line.

## 8.5 SkillCategoryCard

Contains:

- Category title, e.g. Front-End, Back-End, Mobile.
- Short category description, when provided by the design/content.
- Technology icon grid.

## 8.6 TechIconTile

Displays one technology icon in a compact rounded tile. Use brand icons where available, with accessible text or tooltip so the technology name is not communicated by imagery alone.

## 8.7 ProjectInfoPanel

Used in Project Detail sidebar.

Variants:

- `tech-stack`: title and technology chips.
- `project-information`: date/timeline and project category/type chips.

Both variants use the same GlassPanel styling.

## 8.8 ProjectGallery

Displays screenshots for a project in a consistent grid. Images preserve their intended aspect ratio, use rounded corners, and open a preview interaction only when implemented and accessible.

## 8.9 ContactMethodItem

Displays one contact method in a compact glass row/card with an icon, label, and value/link.

## 8.10 ContactForm

Visual fields shown in Figma:

- Name
- Email
- Message
- Submit button

The component may render the visual form, but its submission behavior must follow the PRD scope. The current PRD excludes Contact Form Backend; do not create persistence or email-delivery behavior without an explicit scope update.

---

# 9. Page Sections

## 9.1 HeroSection

Composition:

- Intro heading and role.
- Short description.
- Primary `Download CV` button.
- Secondary `Projects` button.
- Social links.
- HeroProfileCard on the opposite column.

## 9.2 AboutSection

Composition:

- Centered section heading.
- Text block with name and biography.
- About profile frame on the opposite column.
- Small availability badge near the image frame.

## 9.3 ExperienceSection

Composition:

- Centered heading.
- Vertical timeline.
- ExperienceCard list.

## 9.4 SkillsSection

Composition:

- Centered heading.
- SkillCategoryCard collection.
- `All Skills & Tech` label and compact TechIconTile row.

## 9.5 ProjectsSection

Homepage composition:

- Centered `Current Projects` heading.
- Featured ProjectCard grid (the supplied screenshot shows six cards).
- Centered `View All Projects` CTA.

## 9.6 CertificatesSection

Composition:

- Centered heading.
- CertificateCard grid.

## 9.7 ContactSection

Composition:

- Centered `Contact Me` heading.
- Short invitation heading and supporting copy.
- ContactMethodItem list on the left.
- ContactForm panel on the right.

## 9.8 Project Listing Page

Composition:

- Centered `Project Gallery` title and subtitle.
- Category filter row.
- Three-column ProjectCard grid on desktop.
- Centered pagination.

The supplied categories include All, Console, Desktop Application, and Mobile Application. Actual filter values must come from supported project categories; do not hardcode categories that do not exist in the data.

## 9.9 Project Detail Page

Composition:

- Back to Projects link.
- Large title and short description.
- Live Demo and View Code secondary actions when links exist.
- Wide hero thumbnail.
- Main About This Project text column.
- Sidebar containing Tech Stack and Project Information panels.
- Screenshots heading and gallery.

## 9.10 Footer

Composition:

- Brand/contact column.
- Navigation column.
- Connect/social column.
- Divider.
- Copyright row.

---

# 10. Page Composition

```text
Homepage
├── Floating Navbar
├── HeroSection
├── AboutSection
├── ExperienceSection
├── SkillsSection
├── ProjectsSection
├── CertificatesSection
├── ContactSection
└── Footer

Projects Page
├── Page Heading and Subtitle
├── Category Filters
├── ProjectCard Grid
├── Pagination
└── Footer

Project Detail Page
├── Back to Projects
├── Project Heading and Summary
├── Project Actions
├── Project Hero Image
├── Project Information Layout
│   ├── About This Project
│   └── Sidebar
│       ├── Tech Stack Panel
│       └── Project Information Panel
├── Screenshots Gallery
└── Footer
```

---

# 11. Component Props Reference

The following are the minimum presentation props. Extend them only when required by the actual feature/data contract.

## 11.1 GlassButton

| Prop | Type |
|---|---|
| `variant` | `primary \| secondary \| outline \| icon` |
| `size` | `sm \| md \| lg` |
| `loading` | `boolean` |
| `disabled` | `boolean` |
| `icon` | `ReactNode` (optional) |
| `children` | `ReactNode` |
| `onClick` | `function` (optional) |

## 11.2 ProjectCard

| Prop | Type |
|---|---|
| `title` | `string` |
| `slug` / `detailHref` | `string` |
| `thumbnail` | `string` |
| `description` | `string` |
| `githubUrl` | `string` (optional) |
| `demoUrl` | `string` (optional) |

## 11.3 CertificateCard

| Prop | Type |
|---|---|
| `title` | `string` |
| `issuer` | `string` |
| `image` | `string` |
| `issueDate` | `string` |
| `credentialUrl` | `string` (optional) |

## 11.4 ExperienceCard

| Prop | Type |
|---|---|
| `title` | `string` |
| `organization` | `string` |
| `employmentType` | `string` (optional) |
| `startDate` | `string` / `Date` |
| `endDate` | `string` / `Date` / `null` |
| `description` | `string` |

## 11.5 ContactMethodItem

| Prop | Type |
|---|---|
| `label` | `string` |
| `value` | `string` |
| `href` | `string` |
| `icon` | `ReactNode` |

## 11.6 GlassInput

| Prop | Type |
|---|---|
| `label` | `string` |
| `placeholder` | `string` |
| `value` | `string` |
| `onChange` | `function` |
| `error` | `string` (optional) |
| `disabled` | `boolean` (optional) |

---

# 12. Responsive and Accessibility Rules

## 12.1 Responsive Rules

- Desktop projects grid: 3 columns.
- Tablet projects grid: 2 columns.
- Narrow mobile projects grid: 1 column.
- Project detail main/sidebar layout stacks on narrow screens.
- Project screenshot gallery changes from 2 columns to 1 when required for legibility.
- Homepage split sections stack when the available width cannot support readable columns.
- Footer columns stack in brand, navigation, connect order.
- No component may cause horizontal page overflow.

## 12.2 Accessibility Rules

- Use semantic elements and correct heading hierarchy.
- Provide accessible names for icon-only links and buttons.
- Keep visible focus states using the lavender accent.
- Support keyboard interaction for dropdowns, filters, modals, and pagination.
- Provide alt text for meaningful images.
- Maintain sufficient contrast on glass surfaces.
- Support reduced-motion preferences.
- Ensure touch targets remain usable on mobile.

---

# 13. Development Workflow

Every reusable component follows this workflow:

```text
Review Figma Reference
        ↓
Confirm Component Responsibility and Props
        ↓
Build or Reuse Shared Primitive
        ↓
Implement Responsive Layout
        ↓
Check Keyboard and Accessibility States
        ↓
Check Hover, Focus, Disabled, and Loading States
        ↓
Integrate with Feature Data
        ↓
Test in the Relevant Page
```

Rules:

- Do not duplicate an existing shared component for a small visual variation; use a variant or composition where appropriate.
- Keep business logic and data retrieval outside shared presentational components.
- Do not hardcode portfolio content inside reusable cards or page sections.
- Update this document when a shared component or token changes.
- Keep `05_UI_GUIDELINE.md` as the visual source of truth and this document as the implementation/component reference.

---

# 14. Component Checklist

| Component | Status |
|---|---|
| Container | ⬜ |
| Section | ⬜ |
| Grid | ⬜ |
| Stack | ⬜ |
| GlassButton | ⬜ |
| GlassCard | ⬜ |
| GlassPanel | ⬜ |
| GlassInput | ⬜ |
| Navbar | ⬜ |
| Breadcrumb / Back Link | ⬜ |
| Pagination | ⬜ |
| Footer | ⬜ |
| HeroProfileCard | ⬜ |
| ProjectCard | ⬜ |
| CertificateCard | ⬜ |
| ExperienceCard | ⬜ |
| SkillCategoryCard | ⬜ |
| TechIconTile | ⬜ |
| ProjectInfoPanel | ⬜ |
| ProjectGallery | ⬜ |
| ContactMethodItem | ⬜ |
| ContactForm (visual scope) | ⬜ |
| Toast | ⬜ |
| EmptyState | ⬜ |
| Skeleton | ⬜ |

Status legend:

- ⬜ Not Started
- 🟨 In Progress
- 🟩 Completed

A component should only be marked completed after its responsive, accessibility, and interaction states have been checked in the relevant page.

---

# End of Design System

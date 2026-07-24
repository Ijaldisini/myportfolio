# UI Guideline

---

# Document Information

| Item         | Value                      |
| ------------ | -------------------------- |
| Project Name | MyPortfolio                |
| Document ID  | MP-UI-001                  |
| Version      | 1.0.0                      |
| Status       | Approved                   |
| Author       | Raditya Fahrizal & ChatGPT |
| Created Date | July 2026                  |
| Last Updated | July 2026                  |

---

# Revision History

| Version | Date      | Description           |
| ------- | --------- | --------------------- | -------------------------- |
| 1.0.0   | July 2026 | Initial UI Guideline  | Raditya Fahrizal & ChatGPT |

---

# Table of Contents

1. Design Philosophy
2. Visual Identity
3. Color Palette
4. Typography
5. Glass Design System
6. Layout System
7. Component Guidelines
8. Animation Guidelines
9. Responsive Guidelines
10. Accessibility
11. UI Inspirations

---

# 1. Design Philosophy

## Vision

Create a portfolio website that feels premium, modern, and memorable while maintaining excellent usability and performance.

The website should showcase projects in a clean, elegant, and professional manner without unnecessary visual distractions.

---

## Design Style

The overall interface adopts a **Modern Liquid Glass** design language.

Characteristics:

- Dark Mode Only
- Minimalist
- Premium
- Elegant
- Soft Glass Surface
- Smooth Motion
- Spacious Layout
- High Readability

---

## Core Principles

- Simplicity first
- Content over decoration
- Consistent spacing
- Smooth interactions
- Mobile-first
- Performance-oriented

---

# 2. Visual Identity

The visual identity combines:

- Apple Human Interface
- Linear.app
- Vercel
- Raycast

The goal is to create a modern developer portfolio with a premium SaaS aesthetic.

The UI should feel calm, clean, and sophisticated.

---

# 3. Color Palette

## Primary Background

Deep Navy Blue

```text
#0A1A2F
```

Used for:

- Website background
- Dashboard background
- Footer

---

## Surface

Glass Surface

```text
rgba(255,255,255,0.04)
```

Used for:

- Cards
- Navbar
- Modal
- Input
- Sidebar

---

## Glass Border

```text
rgba(255,255,255,0.08)
```

Used for all glass components.

---

## Primary Accent

Soft Lavender

```text
#DCD0FF
```

Used for:

- Buttons
- Active navigation
- Hover state
- Links
- Icons

---

## Heading

White

```text
#FFFFFF
```

---

## Body Text

Muted Silver

```text
#B0B7C0
```

---

## Success

```text
#22C55E
```

---

## Warning

```text
#F59E0B
```

---

## Error

```text
#EF4444
```

---

# End of Part 1

# Part 2 — Typography & Design System

---

# 4. Typography

Typography should prioritize readability, consistency, and modern aesthetics.

---

## Font Family

### Primary Font

**General Sans**

Used for:

- Headings
- Navigation
- Buttons
- Cards
- Dashboard

Fallback:

```css
sans-serif
```

---

### Secondary Font

**Inter**

Used for:

- Body text
- Description
- Form
- Metadata
- Footer

Fallback:

```css
sans-serif
```

---

## Font Weight

| Weight | Usage        |
| ------ | ------------ |
| 400    | Body         |
| 500    | Navigation   |
| 600    | Card Title   |
| 700    | Heading      |
| 800    | Hero Heading |

---

## Heading Scale

| Element    | Size |
| ---------- | ---- |
| Hero Title | 64px |
| H1         | 48px |
| H2         | 36px |
| H3         | 28px |
| H4         | 24px |
| H5         | 20px |
| Body       | 16px |
| Small      | 14px |

---

## Line Height

Heading

```text
120%
```

Body

```text
170%
```

---

# 5. Aurora Background System

The website uses a layered background instead of a solid color.

The background consists of:

- Deep Navy Base
- Aurora Gradient
- Soft Blur Lights
- Noise Texture

---

## Background Layer

Layer 1

Deep Navy

```text
#0A1A2F
```

---

Layer 2

Purple Aurora

```text
#DCD0FF
```

Opacity

```text
20%
```

Blur

```text
200px
```

---

Layer 3

Blue Aurora

```text
#7DD3FC
```

Opacity

```text
12%
```

Blur

```text
220px
```

---

Layer 4

Animated Noise

Opacity

```text
3%
```

Animation

Very Slow

---

# 6. Glass Design System

All floating UI components use Liquid Glass.

Supported Components

- Navbar
- Cards
- Sidebar
- Modal
- Input
- Dashboard Widgets

---

## Glass Surface

```css
background: rgba(255, 255, 255, 0.05);
```

---

## Glass Blur

```css
backdrop-filter: blur(24px);
```

---

## Border

```css
1px solid rgba(255,255,255,.08)
```

---

## Shadow

```css
0 12px 40px rgba(0,0,0,.35)
```

---

## Hover Shadow

```css
0 18px 60px rgba(0,0,0,.45)
```

---

## Glow

Hover only.

Glow Color

```text
#DCD0FF
```

Opacity

```text
25%
```

---

## Border Radius

Cards

```text
24px
```

Buttons

```text
16px
```

Input

```text
16px
```

Modal

```text
28px
```

Badge

```text
999px
```

---

# End of Part 2

# Part 3 — Components & Interaction

---

# 7. Layout System

The layout follows a spacious and clean structure to improve readability and create a premium user experience.

---

## Container Width

| Device  | Max Width |
| ------- | --------- |
| Desktop | 1280px    |
| Laptop  | 1140px    |
| Tablet  | 768px     |
| Mobile  | 100%      |

---

## Section Spacing

Between sections

```text
120px
```

Inside section

```text
80px
```

Card padding

```text
24px
```

---

# 8. Component Guidelines

All components should follow the Aurora Glass design language.

---

## Navbar

Style

- Floating
- Glass Surface
- Blur Background
- Sticky
- Rounded Full

Behavior

- Transparent when at top
- Glass effect while scrolling
- Smooth transition

Navigation

- Home
- About
- Experience
- Projects
- Certificates
- Contact

---

## Hero Section

The Hero section is the primary focus of the website.

Layout

```text
Left
- Heading
- Description
- CTA
- Social Links

Right
- Glass Profile Card
```

---

### Glass Profile Card

Contains only:

- Profile Photo

Floating Badge

```text
Let's Build Project
```

or

```text
Available for Work
```

Position

Bottom Right

The card should remain clean and minimalist without additional information.

---

## Buttons

### Primary Button

Style

- Soft Lavender Background
- White Text
- Rounded
- Soft Glow on Hover

Examples

- Download CV
- View Projects

---

### Secondary Button

Style

- Glass Surface
- Border
- Transparent Background

Examples

- GitHub
- LinkedIn

---

## Project Card

Each project card contains:

- Thumbnail
- Project Title
- Short Description
- Tech Stack Badge
- Status Badge
- View Detail Button

Hover Effect

- Card slightly lifts
- Thumbnail zooms in
- Border changes to Soft Lavender
- Soft Glow appears
- Arrow moves slightly to the right

---

## Tech Stack Badge

Style

- Glass Background
- Rounded Full
- Small Padding

Example

```text
Next.js

TypeScript

Supabase

Tailwind CSS
```

---

## Status Badge

Completed

Green

In Progress

Orange

---

## Certificate Card

Contains

- Certificate Image
- Certificate Title
- Issuer
- Issue Date
- Credential Button (optional)

---

## Social Icons

Icons

- GitHub
- LinkedIn
- Instagram

Style

- Lucide Icons
- Outline
- Rounded Button

Hover

- Soft Glow
- Slight Scale

---

# 9. Motion & Interaction

Animations should be subtle and meaningful.

Avoid excessive motion.

---

## Page Load

Show a short loading animation.

Duration

```text
600–800ms
```

The loading screen should feel smooth without delaying access to the website.

---

## Page Transition

Animation

- Fade
- Blur
- Slide Up

Duration

```text
250–350ms
```

---

## Card Hover

Duration

```text
250ms
```

Effects

- Lift
- Border Glow
- Shadow Increase
- Image Zoom

---

## Button Hover

Duration

```text
200ms
```

Effects

- Slight Scale
- Glow
- Background Transition

---

## Cursor Aurora

A soft Aurora Glow follows the cursor.

Rules

- Very low opacity
- Large blur radius
- No harsh colors
- No distracting movement

The effect should enhance immersion without affecting readability.

---

## Floating Animation

Only applied to:

- Glass Profile Card

Movement

```text
Up & Down

4px–6px
```

Duration

```text
6s
```

Infinite

Ease In Out

---

## Smooth Scrolling

Entire website uses smooth scrolling.

---

# End of Part 3

# Part 4 — Component Library

---

# 10. Component Library

All UI components must follow the Aurora Glass Design System.

Every component should be reusable, responsive, and consistent across both the public website and the admin panel.

---

# Buttons

## Primary Button

Purpose

Primary Call-to-Action.

Examples

- Download CV
- View Projects
- Save Changes

Style

- Soft Lavender background
- White text
- Rounded (16px)
- Soft glow on hover

---

## Secondary Button

Purpose

Secondary actions.

Examples

- GitHub
- LinkedIn
- Cancel

Style

- Glass surface
- Thin border
- Transparent background

---

## Outline Button

Purpose

Alternative action.

Style

- Transparent
- Lavender border
- Lavender text

---

## Icon Button

Purpose

Icon-only interaction.

Examples

- Edit
- Delete
- Search
- Menu

Shape

Rounded Square

---

# Cards

## Glass Card

Used for

- Hero Profile
- Dashboard Widget
- About
- Experience
- Contact

Style

- Glass Surface
- Blur
- Border
- Soft Shadow

---

## Project Card

Contains

- Thumbnail
- Title
- Description
- Tech Stack
- Status
- View Detail Button

---

## Certificate Card

Contains

- Image
- Title
- Issuer
- Date
- Credential Button

---

# Form Components

## Glass Input

Features

- Rounded
- Glass Surface
- Focus Glow

---

## Textarea

Features

- Auto Height
- Glass Style

---

## Select

Style

Glass Dropdown

---

## Search Input

Used on

Projects Page

Features

- Search Icon
- Clear Button

---

# Badges

Types

- Tech Stack
- Status
- Category

Style

Rounded Full

Glass Background

---

# Modal

Used for

- Delete Confirmation
- Upload Image
- Preview

Style

Glass Surface

Blur Background

Large Radius

---

# Toast Notification

Position

Top Right

Types

- Success
- Error
- Warning
- Info

Animation

Fade

Slide

---

# Loading

Use Skeleton Loader.

Avoid Spinner whenever possible.

---

# Empty State

Contains

- Illustration
- Title
- Description
- CTA

---

# Pagination

Used on

Projects

Admin Tables

Style

Rounded

Glass

---

# Tables

Used only inside Admin Panel.

Features

- Search
- Filter
- Pagination
- Sorting

---

# Avatar

Shape

Rounded

Used for

- Profile
- Admin

---

# Image Preview

Every uploaded image should have a preview before saving.

---

# File Upload

Support

- Drag & Drop
- Click Upload

Display

- Upload Progress
- Success State
- Error State

---

# Icons

UI Icons

Lucide

Technology Icons

Simple Icons

---

# End of Part 4

# Part 5 — Responsive, Accessibility & Design Principles

---

# 11. Responsive Guidelines

The website is designed using a Mobile-First approach.

Every page must provide an optimal experience across Desktop, Tablet, and Mobile devices.

---

## Breakpoints

| Device  | Width    |
| ------- | -------- |
| Mobile  | < 768px  |
| Tablet  | ≥ 768px  |
| Laptop  | ≥ 1024px |
| Desktop | ≥ 1280px |

---

## Grid System

Desktop

12 Columns

Gap

24px

---

Tablet

8 Columns

Gap

20px

---

Mobile

4 Columns

Gap

16px

---

## Hero Layout

Desktop

```text
Text | Profile Card
```

Tablet

```text
Text
Profile Card
```

Mobile

```text
Text

CTA

Profile Card
```

---

## Project Grid

Desktop

```text
3 Columns
```

Tablet

```text
2 Columns
```

Mobile

```text
1 Column
```

---

## Dashboard Layout

Desktop

Sidebar + Content

Tablet

Collapsible Sidebar

Mobile

Drawer Navigation

---

# 12. Design Tokens

To maintain consistency across the application, every UI element should use predefined design tokens.

---

## Radius Scale

| Token       | Radius |
| ----------- | ------ |
| Small       | 12px   |
| Medium      | 16px   |
| Large       | 24px   |
| Extra Large | 32px   |
| Pill        | 999px  |

---

## Shadow Scale

### Small

```css
0 4px 16px rgba(0,0,0,.20)
```

---

### Medium

```css
0 12px 40px rgba(0,0,0,.35)
```

---

### Large

```css
0 18px 60px rgba(0,0,0,.45)
```

---

### Aurora Glow

```css
0 0 40px rgba(220,208,255,.15)
```

---

## Icon Size

| Token       | Size |
| ----------- | ---- |
| Small       | 16px |
| Medium      | 20px |
| Large       | 24px |
| Extra Large | 32px |

---

## Z-Index

| Component      | Value |
| -------------- | ----- |
| Navbar         | 100   |
| Dropdown       | 150   |
| Modal          | 200   |
| Toast          | 300   |
| Loading Screen | 999   |

---

# 13. Image Guidelines

All uploaded images should follow consistent dimensions to ensure visual consistency.

---

## Hero Profile

Ratio

```text
4 : 5
```

---

## About Profile

Ratio

```text
4 : 5
```

---

## Project Thumbnail

Ratio

```text
16 : 9
```

Displayed on:

- Homepage
- Project Page

---

## Project Gallery

Multiple Images

Displayed only on:

Project Detail Page

---

## Certificate

Ratio

```text
16 : 9
```

---

# 14. Loading & Empty States

Loading should always use Skeleton Loader.

Avoid using traditional loading spinner.

---

## Skeleton Components

- Hero Skeleton
- Project Card Skeleton
- Certificate Skeleton
- Dashboard Widget Skeleton
- Table Skeleton

---

## Empty State

Every empty page should contain:

- Illustration
- Title
- Description
- Call-to-Action

Example

```text
No Projects Yet

Start adding your first project.
```

---

# 15. Accessibility

The interface should remain accessible without compromising aesthetics.

---

Requirements

- Keyboard Navigation
- Visible Focus State
- Alt Text for Images
- Sufficient Color Contrast
- Semantic HTML

---

## Focus Ring

Color

```text
Soft Lavender
```

Applied to

- Button
- Input
- Select
- Link

---

# 16. Performance Guidelines

The UI should prioritize fast loading and smooth interactions.

---

Guidelines

- Use Next.js Image Component
- Lazy Load Images
- Dynamic Import for Heavy Components
- Font Optimization
- Minimize Animation on Initial Load
- Optimize Image Size before Upload

---

# 17. Admin Panel Design

The Admin Panel follows the same Aurora Glass Design System while prioritizing productivity.

---

Characteristics

- Functional First
- Minimal Animation
- Reduced Glow
- Spacious Layout
- Glass Sidebar
- Glass Cards
- Responsive Dashboard

---

Sidebar

Glass Surface

Rounded

Sticky

---

Dashboard Cards

Glass Surface

Soft Shadow

Simple Information Hierarchy

---

Tables

Features

- Search
- Filter
- Sort
- Pagination

---

Forms

- Glass Input
- Drag & Drop Upload
- Image Preview
- Inline Validation

---

# 18. UI Principles

## Do

- Keep layouts clean and spacious.
- Use Aurora Glass consistently.
- Use Lucide Icons for UI.
- Use Simple Icons for Tech Stack.
- Keep animations subtle.
- Maintain consistent spacing.
- Prioritize readability.
- Reuse components whenever possible.

---

## Don't

- Do not use more than two accent colors.
- Do not mix icon styles.
- Do not overuse blur effects.
- Do not use excessive animations.
- Do not use heavy borders.
- Do not clutter the Hero Section.
- Do not sacrifice usability for visual effects.

---

# Final Design Direction

MyPortfolio follows a premium Aurora Glass design language with a dark-only interface, subtle animations, reusable components, and a strong focus on readability, performance, and user experience.

This document serves as the primary visual reference for the entire project.

---

# End of UI Guideline

# UI Guideline

---

## Document Information

| Item | Value |
|---|---|
| Project Name | MyPortfolio |
| Document ID | MP-UI-001 |
| Version | 1.1.0 |
| Status | Draft for Review |
| Author | Raditya Fahrizal |
| Last Updated | December 2026 |
| Design Reference | Figma screenshots supplied for Homepage, Projects, Project Detail, and Footer |

## Revision History

| Version | Date | Description | Author |
|---|---|---|---|
| 1.0.0 | July 2026 | Initial UI Guideline | Raditya Fahrizal & ChatGPT |
| 1.1.0 | December 2026 | Updated visual direction and page layouts to match the supplied Figma references | Raditya Fahrizal |

## Table of Contents

1. Design Direction
2. Visual Identity and Color
3. Background and Surface System
4. Typography
5. Layout and Spacing
6. Public Website Design
7. Responsive Guidelines
8. Interaction and Motion
9. Accessibility
10. Asset and Image Guidelines
11. Admin Panel Design
12. Design Rules

---

# 1. Design Direction

## 1.1 Design Goal

MyPortfolio uses a dark, modern portfolio interface with a restrained glassmorphism treatment. The visual direction should feel professional, calm, and distinctive. Content remains the priority; glow, blur, gradients, and decorative elements must not reduce readability.

## 1.2 Visual Characteristics

- Dark navy foundation.
- Subtle square grid lines over the page background.
- Deep blue-to-purple gradient in selected homepage sections.
- Soft lavender as the primary accent.
- Blue-gray translucent glass surfaces with thin light borders.
- Rounded cards and compact rounded buttons.
- Clear, spacious typography and consistent alignment.
- Minimal, purposeful animation.

## 1.3 Figma References

The supplied references define the following page compositions:

| Reference | Visual requirements |
|---|---|
| Homepage | Floating pill navbar; split hero; centered section headings; About split layout; experience timeline; category-based skills; featured project cards; certificate cards; two-column contact area |
| Projects | Centered page title and subtitle; category filter pills; three-column project grid on desktop; pagination |
| Project Detail | Back link; project title and summary; Live Demo and View Code actions; large project image; About section with information sidebar; screenshot gallery |
| Footer | Three desktop columns for brand/contact, navigation, and social connections; divider and copyright row |

The supplied images are the visual source of truth for composition and appearance. Any responsive behavior not visible in those frames should preserve readability and usable touch targets rather than forcing a desktop layout onto a narrow screen.

---

# 2. Visual Identity and Color

## 2.1 Core Palette

| Token | Color | Usage |
|---|---|---|
| Background / Navy | `#091A2F` | Main public-page background and footer |
| Background / Deep Navy | `#08192E` | Alternate dark surface and subtle background variation |
| Aurora / Indigo | `#171A4A` | Beginning of the homepage gradient area |
| Aurora / Purple | `#2F1975` | Strongest purple area around the middle homepage sections |
| Surface / Glass | `rgba(255, 255, 255, 0.08)` | Cards, navbar, panels, and compact controls |
| Surface / Glass Strong | `rgba(35, 52, 74, 0.78)` | Content cards that need stronger separation |
| Border / Glass | `rgba(203, 213, 225, 0.30)` | Glass card and button outlines |
| Accent / Lavender | `#DCCEFF` | Primary actions, active filter, highlighted text, and interactive states |
| Text / Primary | `#F8FAFC` | Headings and important content |
| Text / Body | `#E2E8F0` | Main descriptions and paragraphs |
| Text / Muted | `#B8C3D3` | Supporting text, subtitles, and metadata |
| Text / Subtle | `#94A3B8` | Secondary metadata and low-emphasis labels |
| Success | `#22C55E` | Success feedback only |
| Warning | `#F59E0B` | Warning feedback only |
| Error | `#EF4444` | Error feedback only |

The navy value is taken from the dominant background visible in the supplied references. The remaining values define the implementation palette to reproduce the displayed navy, purple, lavender, and blue-gray appearance consistently.

## 2.2 Accent Usage

- Lavender is the primary accent and should be used consistently for active navigation, selected filters, primary buttons, and focus states.
- White and silver remain the primary text colors.
- Do not introduce unrelated bright accent colors into the public interface.
- Success, warning, and error colors are reserved for status feedback and must not become decorative accents.

---

# 3. Background and Surface System

## 3.1 Page Background

The default background is deep navy (`#091A2F`). A subtle square grid is layered over it to match the supplied Projects and Project Detail references.

Grid treatment:

- Thin, low-contrast horizontal and vertical lines.
- Suggested line color: `rgba(148, 163, 184, 0.08)`.
- Suggested grid cell size: approximately `100px` to `120px`.
- Grid must remain behind content and must not compete with text or images.
- Grid alignment should remain consistent across a page.

## 3.2 Homepage Aurora Gradient

The homepage uses a vertical color transition rather than one uniform purple background:

1. Hero begins on deep navy.
2. About and Experience transition into dark indigo.
3. Skills and Current Projects use the strongest purple region.
4. Certificates and Contact transition back toward deep navy.
5. Footer uses a solid deep navy background.

The gradient should be broad and soft. Avoid bright neon gradients, hard color bands, or excessive blur blooms.

## 3.3 Glass Surfaces

Glass surfaces are used for the navbar, cards, profile frames, filters, buttons, information panels, inputs, and contact items.

| Property | Guideline |
|---|---|
| Background | `rgba(255, 255, 255, 0.08)` or a darker blue-gray translucent surface |
| Backdrop blur | Approximately `16px` to `24px` where supported |
| Border | `1px solid rgba(203, 213, 225, 0.30)` |
| Shadow | Soft dark shadow; avoid heavy black outlines |
| Card radius | `20px` to `24px` |
| Button radius | `8px` to `12px`; pill shape for filters and navbar |

Use blur selectively. Text and controls must remain legible even when backdrop filtering is unavailable.

---

# 4. Typography

## 4.1 Font Family

- Primary font: **General Sans** for headings, navigation, buttons, and card titles.
- Secondary font: **Inter** for body text, descriptions, forms, metadata, and footer text.
- Use a sans-serif fallback if either font cannot be loaded.

The supplied references use a clean geometric sans-serif appearance. Maintain the existing General Sans and Inter font roles unless the Figma file specifies a different font family explicitly.

## 4.2 Weight

| Weight | Usage |
|---|---|
| 400 | Body text and descriptions |
| 500 | Navigation, labels, and supporting controls |
| 600 | Card titles and emphasized body text |
| 700 | Section headings and page titles |
| 800 | Main hero heading and strong project heading |

## 4.3 Type Scale

| Element | Desktop guideline |
|---|---:|
| Hero title | 48px–64px |
| Public page title | 48px–56px |
| Section heading | 28px–36px |
| Project detail title | 32px–40px |
| Card title | 16px–20px |
| Body | 16px |
| Supporting text | 14px |
| Metadata | 12px–14px |

Use responsive scaling on smaller viewports. Heading line height should be approximately `1.2`; body line height should be approximately `1.6` to `1.7`.

---

# 5. Layout and Spacing

## 5.1 Container

- Public desktop content should use a centered container with a maximum width of approximately `1200px`.
- Project Detail content should remain narrower than the full viewport and preserve the proportions shown in the reference.
- Use consistent horizontal page padding; reduce it fluidly on tablet and mobile.
- Do not let long text touch the viewport edges.

## 5.2 Spacing

| Context | Guideline |
|---|---:|
| Between major homepage sections | 80px–120px |
| Inside a section | 24px–48px |
| Card padding | 16px–24px |
| Card grid gap | 20px–24px |
| Form field gap | 12px–16px |

Spacing may be reduced on mobile while preserving the same visual hierarchy.

---

# 6. Public Website Design

## 6.1 Floating Navbar

The navbar is a compact, horizontally arranged pill near the top center of the homepage.

Navigation order:

1. Home
2. About
3. Experience
4. Skills
5. Projects
6. Certificates
7. Contact

Appearance and behavior:

- Rounded-full glass surface.
- Small, readable navigation labels.
- Thin subtle border and restrained blur.
- Active or hovered item uses the lavender accent.
- Remains visually lightweight and must not dominate the hero.
- Navigation links scroll to their corresponding homepage sections; page navigation is used for separate routes such as Projects and Project Detail.

## 6.2 Hero Section

Desktop composition is a two-column layout:

**Left column**

- Greeting and name, such as `Hi, I'm Raditya`.
- Role subtitle, such as `Software Developer`.
- Short introduction paragraph.
- Two CTA buttons: `Download CV` and `Projects`.
- Social icon links below the CTA row.

**Right column**

- Large portrait/profile frame with a glass surface.
- The frame remains visually simple and is not filled with extra text or unrelated widgets.

Button hierarchy:

- `Download CV`: primary lavender button with dark navy text.
- `Projects`: secondary glass button with a subtle border.

Social links use compact icon buttons for the available profiles, such as LinkedIn, GitHub, and Instagram.

## 6.3 About Section

- Center the `About Me` section heading.
- Use a two-column content layout.
- Text column contains the owner's name, professional summary, and biography.
- Media column contains a large rounded glass portrait frame.
- A small availability badge may sit near the lower edge of the portrait frame, matching the supplied reference.
- Keep paragraphs readable and avoid overly dense text blocks.

## 6.4 Experience Section

- Center the section heading.
- Display experiences as a vertical timeline.
- Use a thin vertical timeline line and glass experience cards aligned beside it.
- Each card may show role/title, organization, employment type, date range, and concise description.
- Preserve chronological ordering as defined by the data layer; this guideline does not redefine data sorting.

## 6.5 Skills and Tech Section

- Center the section heading.
- Group skills into compact category cards. The supplied homepage reference shows Front-End, Back-End, and Mobile categories.
- Each category card contains a short category label and a grid of technology icons.
- Below the category cards, provide an `All Skills & Tech` row containing compact technology icon tiles.
- Use technology brand icons consistently; do not mix unrelated icon illustration styles.

## 6.6 Current Projects Section

- Use a centered `Current Projects` heading.
- Display featured projects in a compact card grid; the homepage reference shows six cards.
- Each project card follows the composition in Section 6.7 and should maintain equal visual height within a row where possible.
- Place a centered `View All Projects` CTA below the grid.
- The number of projects displayed is controlled by the PRD/data requirements; this guideline describes the visual arrangement only.

## 6.7 Project Card

The project card shown in the Figma Projects reference contains:

1. A wide thumbnail at the top.
2. A dark gradient overlay near the lower edge of the thumbnail to blend into the card body.
3. A project title.
4. A short description.
5. A separated bottom action row.
6. `View Details` with a right arrow on the left.
7. GitHub/code and live-demo/globe icon links on the right when those URLs exist.

Visual rules:

- Rounded glass card with a thin light border.
- Image uses a `16:9` ratio and fills the card width.
- Body uses consistent internal padding.
- Title is emphasized; description is smaller and muted but readable.
- Do not add prominent status or technology badges to the card unless the Figma design is updated to include them.
- Hide an external-link icon when its URL is unavailable.
- Hover may slightly lift the card and zoom the thumbnail without changing the card's overall layout.

## 6.8 Certificates Section

- Use a centered `Certificates` heading.
- Display certificate cards in a consistent grid.
- Certificate artwork is the main visual element.
- Supporting title, issuer, or date text should remain concise and legible.
- Use rounded corners and the same glass/border language as project cards.

## 6.9 Contact Section

- Center the `Contact Me` heading.
- Place a short invitation heading such as `Let's work together` and one supporting sentence below it.
- Use a two-column layout:
  - Left: stacked contact methods such as Email, WhatsApp, Instagram, LinkedIn, and GitHub.
  - Right: a glass form panel with name, email, message, and a lavender submit button, matching the supplied Figma composition.

**Scope note:** the PRD version 1.0 lists Contact Form Backend as out of scope. The Figma reference defines the visual form only; implementing message storage, email delivery, or a server-side submission workflow requires a separate scope decision. Do not silently add backend behavior through this UI guideline.

## 6.10 Projects Listing Page

- Use a centered page heading: `Project Gallery`.
- Place a short descriptive subtitle underneath.
- Show category filters in a centered row of rounded buttons, including `All` and the categories supported by the project data (the supplied reference shows Console, Desktop Application, and Mobile Application).
- The active filter uses a filled lavender surface with dark text.
- Inactive filters use transparent glass surfaces with a thin border.
- Use a three-column project grid on desktop, matching the supplied reference.
- Place pagination below the grid, centered horizontally.
- Selected page number uses the lavender active style; previous/next controls use glass buttons.

## 6.11 Project Detail Page

The page follows this order:

1. `Back to Projects` link with a left arrow.
2. Project title in a large bold heading.
3. Short project summary.
4. Action buttons: `Live Demo` and `View Code`, when the corresponding URLs exist.
5. Large project thumbnail/hero image.
6. Two-column information area:
   - Main column: `About This Project` heading and full project description.
   - Side column: `Tech Stack` glass panel and `Project Information` glass panel.
7. `Screenshots` heading.
8. Screenshot gallery in a two-column grid on desktop.

Visual rules:

- Keep the page background navy with the same subtle grid used on the Projects page.
- Use a centered content container and generous vertical spacing.
- The hero image should be wide, rounded, and use the project's primary image.
- The information panels use dark blue-gray glass surfaces, thin borders, and compact technology/date/category chips.
- Gallery images use consistent rounded corners and a uniform grid gap.
- On narrower screens, stack the information sidebar below the description and collapse the gallery to a single column when necessary.

## 6.12 Footer

The desktop footer uses three columns:

**Column 1 — Brand and Contact**

- Portfolio wordmark/name.
- Short personal tagline.
- Email address with an envelope icon.

**Column 2 — Navigation**

- Heading `Navigation`.
- Links to About, Experience, Skills, Projects, Certificates, and Contact.

**Column 3 — Connect**

- Heading `Connect`.
- Social links such as Instagram, LinkedIn, and GitHub with recognizable icons and readable labels/handles.

A thin horizontal divider spans the footer content. A copyright line appears below it, aligned to the left in the supplied desktop reference.

The footer uses the solid navy background, lavender-tinted headings/icons, muted body text, and no large glass card wrapper.

---

# 7. Responsive Guidelines

## 7.1 Breakpoints

| Device | Width |
|---|---:|
| Mobile | `< 768px` |
| Tablet | `>= 768px` |
| Laptop | `>= 1024px` |
| Desktop | `>= 1280px` |

## 7.2 Responsive Behavior

- Navbar must remain on one row; when the full label set cannot fit, use a compact accessible navigation pattern rather than wrapping labels into multiple rows.
- Hero and About columns may stack when the available width cannot support both columns comfortably.
- Experience timeline must remain readable and may move the card to one side of the line on small screens.
- Skill category cards should reflow without horizontal page overflow.
- Project grid: three columns on desktop, two on tablet, and one on narrow mobile screens.
- Certificate grid should reflow to preserve image and text legibility.
- Project Detail information columns stack on mobile; screenshot gallery becomes one column when two columns would make images too narrow.
- Contact columns stack on mobile.
- Footer columns stack vertically on mobile while preserving the same content order.
- No page may introduce horizontal scrolling at supported viewport widths, except for intentionally scrollable controls such as a compact navigation/filter row.

The supplied mobile homepage reference is a visual composition reference. Where it shows very compact cards, implementation must still preserve readable text and accessible touch targets at the actual device width.

---

# 8. Interaction and Motion

## 8.1 General Rules

- Motion should communicate interaction, not decorate every element.
- Use smooth transitions and avoid large movement.
- Respect `prefers-reduced-motion`.

## 8.2 Suggested Durations

| Interaction | Duration |
|---|---:|
| Button hover | 150ms–200ms |
| Card hover | 200ms–250ms |
| Page/section reveal | 250ms–350ms |
| Navbar state change | 200ms–250ms |

## 8.3 Hover and Active States

- Buttons may slightly scale or brighten on hover.
- Project cards may lift subtly, with a slight thumbnail zoom and lavender border emphasis.
- Active filters use a filled lavender background.
- Links and icons use lavender emphasis on hover/focus.
- Avoid strong glow effects around every card or link.

---

# 9. Accessibility

- Use semantic HTML for headings, navigation, sections, lists, forms, and footer content.
- Every meaningful image must have descriptive alt text; decorative grid/aurora layers must be hidden from assistive technology.
- All controls must be keyboard accessible.
- Provide visible focus states using the lavender accent.
- Maintain sufficient contrast for body text and metadata against navy/glass surfaces.
- Icon-only links must have accessible labels.
- Do not communicate active/selected status through color alone.
- Maintain usable touch targets on mobile.

---

# 10. Asset and Image Guidelines

| Asset | Ratio / Treatment |
|---|---|
| Hero profile image | `4:5`, rounded glass frame |
| About profile image | `4:5`, rounded glass frame |
| Project thumbnail | `16:9` |
| Project detail hero | Wide image, preferably `16:9` |
| Project screenshots | Preserve source ratio; align in a consistent gallery grid |
| Certificate image | `16:9` |
| Social icons | Consistent icon size and visual style |

Use optimized images and Next.js Image where appropriate. Do not stretch images; use intentional cropping with `object-fit: cover` when the source ratio differs.

---

# 11. Admin Panel Design

The Admin Panel uses the same navy, lavender, typography, and glass tokens so that it belongs to the same product. Its emphasis is operational rather than promotional.

- Keep the admin interface functional and information-dense without becoming crowded.
- Use glass panels/cards for sidebar, forms, widgets, and tables.
- Reduce aurora intensity and decorative grid visibility behind data-heavy areas.
- Keep animation minimal.
- Use clear form labels, validation messages, table hierarchy, and confirmation dialogs.
- Public page layouts in this document do not force the same section composition onto admin routes.

---

# 12. Design Rules

## Do

- Use the navy background and subtle grid consistently on public project pages.
- Use the homepage gradient only in the sections shown by the Figma reference.
- Use lavender consistently for primary and active states.
- Use blue-gray glass surfaces with thin borders.
- Follow the documented section and page compositions.
- Keep typography readable and spacing consistent.
- Use the same project-card structure across homepage and Projects listing.
- Reuse shared components from the Design System.

## Don't

- Do not replace the navy background with pure black.
- Do not use bright neon gradients or unrelated accent colors.
- Do not overuse blur, glow, shadows, or animated effects.
- Do not add content blocks or badges that are not present in the Figma design without a product/design decision.
- Do not make project cards or footer content visually inconsistent between pages.
- Do not implement a contact-form backend solely because the Figma contains a form UI; follow the PRD scope.
- Do not sacrifice readability or accessibility to imitate a scaled-down mockup literally.

---

# End of UI Guideline

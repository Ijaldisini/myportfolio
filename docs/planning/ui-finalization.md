# UI Finalization implementation plan

- Scope Poppins, the navy/purple gradient (`#311979` at 127/255 alpha), lavender actions, and glass surfaces to the public UI. Keep the Figma grid behind Hero, Skills, and Contact. Use flow layout instead of the 1440 × 7168 canvas.
- Fit `FloatingNavbar`, `HeroSection`, and `AboutSection` to the reference pill, headline scale, portrait ratios, and availability placement. Keep navigation, CMS fields, and CV actions.
- Narrow `ExperienceSection` to the timeline. Use responsive three/two/one-column grids for `SkillSection`, `ProjectSection`, and `CertificateSection`. Let content grow; do not add records to fill slots.
- Restyle `ContactSection` as contact rows beside stacked form fields. Carry tokens into the footer, public routes, and CV dialog without touching handlers.
- Compare read-only desktop and narrower captures, then run types, lint, tests, and the guarded production build. Stop at owner review.

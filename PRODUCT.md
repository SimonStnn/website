# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Fellow developers** (primary): looking at the projects, the technical choices and the GitHub repositories behind them.
- **Professional contacts** (primary): people who know or have just met Simon Stijnen and want to see what they build.
- **Recruiters and employers** (secondary): there is no active job or internship search. They scan quickly and want proof of skill: real projects, the tech used, and a resume.

## Product Purpose

Personal portfolio of Simon Stijnen, with a focus on AI and efficient software development. Simon graduated from VIVES University of Applied Sciences in 2026 (Electronics-ICT, magna cum laude) and now studies Information Engineering Technology (industriële wetenschappen: informatica) at Ghent University, while working part-time as a student developer at Steadit. The site makes no distinction between the bridging year and the master.

The site mainly builds professional reputation; it is not a job application. Success means a visitor **explores the projects**: opens project pages, demos and repositories, and leaves convinced of the work's quality. Contact and the resume download support that goal but are not the main action.

## Positioning

The proof is real, built work (AI, IoT, automation, LLM tooling) rather than claims. Every skill on the site is derived from the projects that use it, so the skills list is backed by evidence by construction.

## Operating Context

- Visitors arrive from a CV, LinkedIn, GitHub or a direct link, on desktop and phone.
- `/resume` renders the resume; `postbuild` prints it to `public/download/resume.pdf`, so the resume page must also work as a print layout.
- Content is authored as Markdown + YAML (`content/projects/`) and JSON (`content/achievements/`).

## Capabilities and Constraints

- Next.js 16 (app router), React 19, Tailwind CSS 4, shadcn/ui (new-york, slate). Docker standalone output.
- Pages: home, projects overview, project detail (`/projects/[slug]`), resume, privacy, contact dialog.
- Skills table (sortable, filterable) and related projects come from project technologies.
- Featured projects are `order` 1-6.
- three.js (Beams background) must stay out of the main bundle (`next/dynamic`, `ssr: false`).
- Light and dark themes are equally important.
- Open: analytics does not yet check cookie consent, although the privacy page promises it (planned fix, tracked separately).
- Public facts are hardcoded in `lib/config.ts`; only the phone number, analytics IDs and webhook come from environment variables.
- Terminology: keep "Software Engineering & AI" in the job title and introductions (owner's choice).

## Brand Commitments

Binding direction from the owner (chosen in an earlier session; implementation in PR #36):

- **Reference**: the Aston Martin Valiant Q-commission: full green exposed carbon fibre with gold accents. Classic and distinctive rather than generic.
- **Gold accent color**: must be kept. Gold is used as **fine accents only**, never as a large fill.
- **Serif typography**: serif for character and a classic feel (Cormorant Garamond for headings, Domine for body).
- **Light mode** is cream/ivory; **dark mode** is deep green. Both are first-class.
- **Texture**: subtle satin grain (chosen over a carbon weave pattern).
- **Beams background** stays, tinted green-gold.
- **Buttons** follow the GitHub banner button style: equal 1px borders, smooth and natural hover and press.
- **Motion**: "eye-catching but clean".

## Evidence on Hand

- 12 project write-ups with images in `content/projects/` and `public/images/projects/{slug}/`; videos live on the GitHub `media` release.
- Achievements in `content/achievements/`, including the VIVES Technology prize for best bachelor thesis (2026).
- Resume data in `lib/data/resume.ts` and `lib/data/experience.ts`, including one professional reference (CERM nv).
- No testimonials, client logos, metrics or press: do not invent any.

## Product Principles

1. The projects are the product; layout and chrome serve them and step back.
2. Show, don't claim: every statement about skills points to real work.
3. Fast to scan for a first-time visitor, deep enough for a developer.
4. Craft is part of the message: details (borders, motion, contrast) must be flawless in every browser and in both themes.

## Accessibility & Inclusion

- WCAG AA contrast in both themes, including text selection colors and the hero name over the Beams background (established in the redesign work).
- Respect `prefers-reduced-motion` everywhere: the animated background, transitions and all future animation (confirmed requirement).

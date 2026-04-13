# Gagan Portfolio

A modern, responsive developer portfolio built with Next.js App Router, TypeScript, Tailwind CSS, and Framer Motion.

The project showcases featured work, skills, and testimonials with smooth animations, dark mode support, and project detail pages.

## Live Website

- Production domain: [gaganpkumar.me](https://gaganpkumar.me)

## Tech Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Framer Motion
- next-themes (theme switching)
- Lucide React (icons)

## Features

- Responsive, mobile-first portfolio layout
- Animated hero and section transitions
- Dark/light theme support
- Theme-aware favicon (`Favicon-G` for light, white variant for dark)
- Dynamic project detail pages via route segment: `/work/[projectName]`
- Reusable UI components for cards, buttons, nav, and typography effects
- Centralized content configuration for projects, skills, and testimonials

## Project Structure

```text
app/
	layout.tsx                # Root layout + global metadata
	page.tsx                  # Home page
	work/[projectName]/       # Dynamic project detail page
	_components/              # Reusable UI and section components
	_lib/constants.ts         # Portfolio content (projects, testimonials, tech cards)
	_styles/globals.css       # Global styles
public/
	imgs/                     # Avatars, logos, and project images
```

## Getting Started

### 1. Prerequisites

- Node.js 18.17+ (or Node.js 20+ recommended)
- npm (or any compatible package manager)

### 2. Install dependencies

```bash
npm install
```

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Run production server
- `npm run lint` - Run Next.js lint checks

## Customizing Content

Most portfolio content is configured in:

- `app/_lib/constants.ts`

Update the arrays in that file to change:

- Skills/technology cards
- Featured projects
- Testimonials and social proof

## Styling and Theming

- Tailwind setup: `tailwind.config.ts`
- Global styles: `app/_styles/globals.css`
- Theme provider: `app/_components/ThemeProvider.tsx`

The app uses `next-themes` with class-based dark mode.

## Favicon Setup

Root metadata is configured in `app/layout.tsx` to serve theme-specific icons:

- Light theme: `public/imgs/logos/Favicon-G.svg`
- Dark theme: `public/imgs/logos/Favicon-G-white.svg`

## Build and Deployment

### Production build

```bash
npm run build
npm run start
```

### Domain

Custom domain is configured via `CNAME`:

- `gaganpkumar.me`

## Notes

- This project uses path aliases (`@/*`) configured in `tsconfig.json`.
- If you add a new route or component folder, keep imports alias-based for consistency.

## License

This project is provided for personal portfolio use.

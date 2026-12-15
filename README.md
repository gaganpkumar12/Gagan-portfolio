# Gagan Prasanna’s portfolio

A Next.js portfolio for [gaganpkumar.me](https://www.gaganpkumar.me). It includes three engineering case studies, production experience at Clean Fanatics, and a downloadable résumé.

## Run locally

Use Node.js 20.9 or later.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run lint` and `npm run build` before merging. To check the production build locally, run `npm start`.

## Update the content

- Edit `app/_lib/constants.ts` for project details, experience, skills, and contact links.
- Project IDs generate the case-study routes at `/work/<project-id>`.
- Replace `public/resume/Gagan-Prasanna-Resume.pdf` when the résumé changes.
- Shared styles and theme tokens live in `app/_styles/globals.css`.

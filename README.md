# Gagan Prasanna’s portfolio

A Next.js portfolio for [gaganpkumar.me](https://www.gaganpkumar.me). It includes six engineering case studies, production experience at Clean Fanatics, and a downloadable résumé.

## Run locally

Use Node.js 20.9 or later.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run lint` and `npm run build` before merging. To check the production build locally, run `npm start`.

## Update the content

- Edit `app/_lib/constants.ts` for project details, experience, skills, and contact links.
- Keep the local comparisons in `app/work/[projectName]/ProjectResults.tsx` in sync with the synthetic reports in `public/evidence/` when rerunning benchmarks.
- The three downloadable case studies include public Markdown and synthetic invoice evidence in `public/fieldnotes/`. Keep the downloads in sync with the case studies.
- Project IDs generate the case-study routes at `/work/<project-id>`.
- `public/demos/` contains the browser-only editions of Settlement Lab, Gateway Lab, and rollout.dev. Settlement Lab uses synthetic replay data, Gateway Lab uses captured local traces, and rollout.dev uses its sanitized release archive. The case studies load these editions without a backend.
- Replace `public/resume/Gagan-Prasanna-Resume.pdf` when the résumé changes.
- Shared styles and theme tokens live in `app/_styles/globals.css`.

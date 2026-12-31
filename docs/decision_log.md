# Decision Log

| Date | Decision | Why | Who |
| :--- | :--- | :--- | :--- |
| 2026-12-31 | Confirmed official name: `Bangladeshi Academic Women's Society in Sweden (BAWSIS)` | Resolves naming ambiguity across the 3 draft variations in `PROJECT_MEMORY.md` | Raj (Lead) |
| 2026-12-31 | Team structured as 3 members: **Raj** (Lead), **A**, and **B** | Reflects actual 3-person roster while keeping clean separation of Frontend/Brand, Backend/Integrations, and Lead QA/Core | Raj (Lead) |
| 2026-12-31 | Host both BAWSIS site and Mission Control on **Vercel**; use **Supabase** for BAWSIS backend/DB/Auth | Provides strong Postgres/Auth/Storage scalability alongside zero-config static + Python serverless hosting | Raj (Lead) |
| 2026-12-31 | Use **FastAPI + Upstash Redis REST** (with in-memory fallback) for Mission Control `/api/state` and `/api/action` | Enables live shared team state on Vercel serverless without requiring a persistent server or blocking local dev | Raj (Lead) |
| 2026-12-31 | Enforce `part-<name>` branch isolation + `css/variables.css` + `js/config.js` contracts | Prevents merge conflicts and hardcoded styles/copy during parallel builds | Raj (Lead) |
| 2027-01-01 | Completed Phase 2 Critic audit & merged all 7 `part-*` branches into `main` (`2c22f62`) | Verified 100% file-scope compliance, zero hardcoded tokens/copy, zero 404s, and responsive `375px`/`1280px` QA | Raj (Lead) |
| 2027-01-01 | Deployed `main` to Vercel production (`https://bawsis-website.vercel.app`, `dpl_Dmur9yv7KdiKTaYUt9wNG6DZnzkV`) | Live BAWSIS site, all 8 photos + 2 videos, `/api/health` (`200 OK`), and downloadable QR PNG (`bawsis-website-qr.png`) verified with zero console errors | Raj (Lead) |

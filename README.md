# Penuel Pentecostal Church — Render deployment

This repository is a complete full-stack deployment for Render:

- React 19 + Vite frontend
- Express API
- Prisma ORM
- Render Postgres
- One Render Web Service serving both the website and `/api`
- Database migrations on deploy
- One-time administrator/data seed on the first deployment

## Deploy

1. Push the repository to GitHub/GitLab.
2. In Render, choose **New → Blueprint** and select the repository.
3. Render reads the root `render.yaml` and provisions:
   - `penuel-church` web service
   - `penuel-postgres` PostgreSQL database
4. During the first Blueprint creation, enter values for:
   - `SEED_ADMIN_EMAIL`
   - `SEED_ADMIN_PASSWORD`
5. The password must be at least 12 characters and contain uppercase, lowercase, a number, and a symbol.
6. Point `penuelpentecostalchurch.org` DNS to the Render web service when Render provides the required DNS records.

The frontend uses the same origin for the API (`/api`), so no `VITE_API_URL` is required in production.

## Render build/runtime

Render builds with:

```text
npm install --prefix backend && npm install --prefix frontend && npm run build --prefix frontend && npm run db:deploy --prefix backend
```

and starts with:

```text
npm start --prefix backend
```

Because the Render Web Service is configured on the Free plan, migrations and the idempotent database seed run during the build command. Render Free services do not support `preDeployCommand`.

## Local development

Backend:

```text
cd backend
npm install
npm run db:deploy
npm run db:seed
npm start
```

Frontend:

```text
cd frontend
npm install
npm run dev
```

For local frontend development, set `VITE_API_URL=http://localhost:4000/api` in `frontend/.env.local`.

## Important

Do not commit `.env` files or real production credentials. Render injects production secrets through the Blueprint/environment settings.

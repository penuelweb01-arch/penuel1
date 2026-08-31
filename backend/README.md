# Penuel Pentecostal Church API

The Express API is deployed together with the React/Vite frontend on the same Render Web Service.

- API base: `/api`
- Health check: `/healthz`
- Database: Render Postgres via Prisma
- Migrations: `npm run db:deploy`
- Initial administrator/data seed: `npm run db:seed`

For production deployment, use the repository-root `render.yaml` Blueprint.

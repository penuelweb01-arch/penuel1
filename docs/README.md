# Deployment notes

The production deployment is managed by the root `render.yaml` Blueprint.
It provisions one Render Web Service plus a Render Postgres database. The web
service serves the built React frontend and Express API from the same origin.

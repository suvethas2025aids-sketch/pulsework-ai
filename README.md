# PulseWorks AI

PulseWorks AI is a Vite/React frontend with an Express API in `pulseworks-backend`.

## Deploy the frontend to Vercel

Use the repository root as the Vercel project root directory. Configure:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable `VITE_API_BASE_URL`: the public backend API URL, including `/api` (for example, `https://your-backend.example.com/api`)

The frontend defaults to the existing Render API URL in production. Set `VITE_API_BASE_URL` in Vercel if your backend uses a different URL. Redeploy after changing environment variables.

## Deploy the backend

Deploy `pulseworks-backend` as a separate Node.js service, with that directory as its root and `npm start` as its start command. Configure `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, and `CORS_ORIGINS` with the exact deployed Vercel origin. The service must be running and connected to MongoDB for login and registration to work.

If you intend to use the demo accounts shown on the login screen, run `npm run seed` once against the production database.

## Local development

Run the backend from `pulseworks-backend` with `npm install` and `npm run dev`. Run the frontend from the repository root with `npm install` and `npm run dev`. The frontend uses `http://localhost:4000/api` in development.

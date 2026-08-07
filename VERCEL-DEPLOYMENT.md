# ChatSphere Vercel deployment

Deploy this repository as TWO Vercel projects.

## 1. Backend project

Import the same GitHub repository and configure:

- Root Directory: `backend`
- Framework Preset: Other
- Install Command: `npm ci`
- Build Command: leave blank
- Output Directory: leave blank

Environment variables:

- `MONGODB_URL`
- `JWT_SECRET`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLIENT_URL`
- `NODE_ENV=production`

After the backend deploys, copy its production URL.

## 2. Frontend project

Import the same GitHub repository again and configure:

- Root Directory: `frontend`
- Framework Preset: Vite
- Install Command: `npm ci`
- Build Command: `npm run build`
- Output Directory: `dist`

Environment variables:

- `VITE_API_URL=https://YOUR-BACKEND.vercel.app/api`
- `VITE_SOCKET_URL=https://YOUR-BACKEND.vercel.app`

Deploy the frontend.

## 3. Final backend CLIENT_URL

Return to the backend Vercel project and set:

`CLIENT_URL=https://YOUR-FRONTEND.vercel.app`

Redeploy the backend after changing this variable.

Do not add trailing slashes to the URLs.

## Local development

Backend `.env`:

`CLIENT_URL=http://localhost:5173`
`PORT=5001`

Frontend `.env`:

`VITE_API_URL=http://localhost:5001/api`
`VITE_SOCKET_URL=http://localhost:5001`

# Furever Home

Furever Home is a full-stack pet adoption platform built with a React + Vite frontend and an Express + MongoDB backend. It supports pet discovery, adoption requests, saved pets, shelter management, messaging, notifications, adoption stories, and a personality-based matching flow.

## Features

- Role-based authentication for adopters, shelters, and admins
- Public pet browsing with detailed pet pages
- Shelter dashboard for adding, editing, and managing pets
- Adoption request workflow for adopters and shelters
- Favorites system for saving pets
- In-app messaging tied to adoption requests
- Notifications for request and message activity
- Adoption stories with likes and comments
- Personality match flow for adopters
- Responsive frontend with Tailwind CSS and Framer Motion

## Tech Stack

- Frontend: React 18, Vite, React Router, Axios, Tailwind CSS, Framer Motion
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs
- Tooling: Nodemon, Concurrently

## Project Structure

```text
Furever Home/
|-- backend/
|   |-- app.js
|   |-- server.js
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   `-- utils/
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- context/
|   |   |-- pages/
|   |   `-- services/
|   `-- vite.config.js
|-- package.json
`-- README.md
```

## Main Frontend Routes

- `/` home page
- `/browse-pets` pet listing page
- `/pet-details/:id` pet details
- `/stories` adoption stories
- `/login` and `/register` authentication
- `/dashboard/*` adopter dashboard
- `/shelter-dashboard/*` shelter dashboard
- `/add-pet` create pet listing
- `/edit-pet/:id` edit pet listing
- `/profile` user profile
- `/personality-match` adopter matching flow

## API Routes

### Health

- `GET /health`

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`

### Pets

- `GET /api/pets`
- `GET /api/pets/:id`
- `POST /api/pets`
- `PUT /api/pets/:id`
- `DELETE /api/pets/:id`

### Adoption Requests

- `POST /api/requests/:petId`
- `GET /api/requests/user`
- `GET /api/requests/shelter`
- `GET /api/requests`
- `PUT /api/requests/:id`

### Users and Favorites

- `GET /api/users/me`
- `PUT /api/users/me`
- `POST /api/users/favorites`
- `DELETE /api/users/favorites/:petId`
- `GET /api/users/favorites`

### Messages

- `POST /api/messages`
- `GET /api/messages/unread`
- `GET /api/messages/:adoptionRequestId`

### Notifications

- `GET /api/notifications`
- `GET /api/notifications/unread`
- `PUT /api/notifications/:id/read`
- `PUT /api/notifications/mark-all-read`

### Stories

- `GET /api/stories`
- `POST /api/stories`
- `POST /api/stories/:id/comments`
- `DELETE /api/stories/:id/comments/:commentId`
- `POST /api/stories/:id/like`
- `DELETE /api/stories/:id`

### Matching

- `POST /api/match-pets`

## Getting Started

### 1. Install dependencies

From the project root:

```bash
npm run install:all
```

Or install each app separately:

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment variables

Create `backend/.env` with values like:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/petpro
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Notes:

- The backend currently supports both `MONGODB_URI` and `MongoDB_URL`
- If `PORT` is not set, the backend falls back to `5001`
- The frontend can optionally use `VITE_API_BASE_URL` or `VITE_API_URL`

### 3. Run the project

Run frontend and backend together from the root:

```bash
npm run dev
```

Run backend only:

```bash
cd backend
npm run dev
```

Run frontend only:

```bash
cd frontend
npm run dev
```

## Available Scripts

At the root:

- `npm run dev` starts backend and frontend together
- `npm run start` starts the backend
- `npm run start:frontend` builds and previews the frontend
- `npm run build` builds the frontend
- `npm run install:all` installs root, backend, and frontend dependencies

## Current Backend Entry Points

- Backend app: `backend/app.js`
- Backend server: `backend/server.js`
- Default backend URL: `http://localhost:5000` if set in `.env`
- Health check: `http://localhost:5000/health`

## Notes

- Authentication is token-based and stored in local storage on the frontend
- Protected frontend routes are enforced by role
- Messaging and notifications require login
- Adoption stories support likes and comments for signed-in users

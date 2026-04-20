# Petttttpt - Frontend

A modern React + Vite frontend for pet management.

## Features

- ⚡ **Vite** - Lightning-fast build tool
- ⚛️ **React 18** - Latest React with hooks
- 🧭 **React Router v6** - Client-side routing
- 🎨 **Tailwind CSS** - Utility-first CSS
- 🔄 **Axios** - HTTP client for API calls
- 📁 **Clean Architecture** - Organized folder structure

## Project Structure

```
src/
├── components/      # Reusable UI components
├── pages/          # Page components for routes
├── services/       # API and utility services
├── context/        # React Context for state management
├── App.jsx         # Main app component
├── main.jsx        # Entry point
└── index.css       # Tailwind imports
```

## Getting Started

### Installation

1. Navigate to the frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

### Development

Start the development server:
```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Build

Build for production:
```bash
npm run build
```

Preview the build:
```bash
npm run preview
```

## Available Routes

- `/` - Home page
- `/pets` - Pets management
- `/profile` - User profile
- `/*` - 404 Not Found

## Environment Variables

- `VITE_API_BASE_URL` - Backend API URL (default: `/api` in development, proxied to `http://localhost:5000`)

## Technologies Used

- **React 18** - UI library
- **Vite 5** - Build tool
- **React Router 6** - Routing
- **Tailwind CSS 3** - Styling
- **Axios** - HTTP client
- **PostCSS** - CSS processing
- **ESLint** - Code linting

## Notes

- Components are functional components only
- Uses React Hooks for state management
- Tailwind CSS is configured for custom colors (primary, secondary, accent)
- API proxy is configured for development - `/api/*` calls are forwarded to `http://localhost:5000`

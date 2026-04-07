# Express.js Server Setup

A clean, modern Express.js server with MongoDB integration, CORS, and environment configuration.

## Features

- ✓ Express.js server initialization
- ✓ MongoDB connection with Mongoose
- ✓ CORS middleware enabled
- ✓ Environment variables with dotenv
- ✓ Basic GET route (`/`)
- ✓ Modular route structure
- ✓ Graceful shutdown handling
- ✓ ES6 modules

## Project Structure

```
.
├── server.js          # Main server file
├── routes/
│   └── api.js         # Example API routes
├── .env               # Environment variables
├── .gitignore         # Git ignore rules
├── package.json       # Dependencies
└── README.md          # This file
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Ensure MongoDB is running locally or update `MONGODB_URI` in `.env`

## Environment Variables

Create a `.env` file in the root directory:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/express-server
NODE_ENV=development
```

## Scripts

- **Start server**: `npm start`
- **Development mode** (with auto-reload): `npm run dev`

## Routes

### Basic Routes
- `GET /` - Returns "Server is running"

### API Routes (`/api`)
- `GET /api/hello` - Returns a hello message
- `POST /api/data` - Accepts JSON data and echoes it back

## Example Requests

### Check server status
```bash
curl http://localhost:5000/
```

### Call API route
```bash
curl http://localhost:5000/api/hello
```

### Post data
```bash
curl -X POST http://localhost:5000/api/data \
  -H "Content-Type: application/json" \
  -d '{"data": "Hello World"}'
```

## Dependencies

- **express** - Web framework
- **mongoose** - MongoDB ODM
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment variable management

## Development Dependencies

- **nodemon** - Auto-restart server on file changes

## Notes

- The server connects to MongoDB on startup
- Graceful shutdown on CTRL+C
- Proper error handling for database connections
- CORS is enabled for all routes

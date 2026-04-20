# Pet Adoption Platform

A full-stack pet adoption application with React frontend and Express.js backend.

## Features

- ✓ User authentication (register, login)
- ✓ Pet browsing and details
- ✓ Favorites system
- ✓ Adoption request system
- ✓ Role-based access (adopter, shelter, admin)
- ✓ Responsive design with Tailwind CSS
- ✓ Smooth animations with Framer Motion

## Project Structure

```
.
├── server.js              # Main server file
├── config/
│   └── db.js             # Database configuration
├── controllers/          # Route controllers
│   ├── authController.js
│   ├── petController.js
│   ├── userController.js
│   └── adoptionController.js
├── models/               # Mongoose models
│   ├── User.js
│   ├── Pet.js
│   └── AdoptionRequest.js
├── routes/               # API routes
│   ├── api.js
│   ├── auth.js
│   ├── pets.js
│   ├── users.js
│   └── adoptionRoutes.js
├── middleware/           # Express middleware
│   ├── authMiddleware.js
│   └── errorMiddleware.js
├── utils/                # Utilities
│   ├── constants.js
│   └── errorHandler.js
├── frontend/             # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── services/
│   └── package.json
├── .env                  # Environment variables
└── package.json          # Backend dependencies
```

## Installation

### Backend Setup

1. Install backend dependencies:
```bash
npm install
```

2. Ensure MongoDB is running locally or update `MONGODB_URI` in `.env`

3. Start the backend server:
```bash
npm start
# or for development
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install frontend dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

## Environment Variables

Create a `.env` file in the root directory:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/petadoption
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgot-password` - Forgot password

### Pets
- `GET /api/pets` - Get all pets
- `GET /api/pets/:id` - Get pet by ID
- `POST /api/pets` - Create new pet (shelter/admin)
- `PUT /api/pets/:id` - Update pet (owner/admin)
- `DELETE /api/pets/:id` - Delete pet (owner/admin)

### Users
- `POST /api/users/favorites` - Add pet to favorites
- `DELETE /api/users/favorites/:petId` - Remove from favorites
- `GET /api/users/favorites` - Get user favorites

### Adoptions
- `POST /api/adoptions` - Create adoption request
- `GET /api/adoptions/user` - Get user's requests
- `GET /api/adoptions/shelter` - Get shelter's requests
- `PUT /api/adoptions/:id` - Update request status

## Technologies Used

- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt
- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Axios
- **Authentication**: JWT tokens
- **Database**: MongoDB with Mongoose ODM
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

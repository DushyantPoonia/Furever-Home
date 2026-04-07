# Express.js Pet Adoption Backend - Production Ready

A clean, modular, and production-ready Express.js backend server for pet adoption. Features MongoDB integration, JWT authentication, and comprehensive error handling.

## 📁 Project Structure

```
project/
├── config/
│   └── db.js                 # MongoDB connection configuration
├── controllers/
│   ├── authController.js     # Auth logic (register, login)
│   └── petController.js      # Pet CRUD operations
├── middleware/
│   ├── authMiddleware.js     # JWT verification
│   └── errorMiddleware.js    # Error handling & 404
├── models/
│   ├── User.js              # User schema with password hashing
│   └── Pet.js               # Pet schema with validation
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── pets.js              # Pet operation routes
│   └── api.js               # General API routes
├── utils/
│   ├── constants.js         # Application constants
│   └── errorHandler.js      # Error utility functions
├── server.js                # Main server file
├── .env                     # Environment variables
├── .gitignore               # Git ignore rules
├── package.json             # Dependencies & scripts
└── README.md                # Documentation
```

## ✨ Key Features

✅ **Clean Architecture**
- Separation of concerns (routes, controllers, models, middleware, utils)
- DRY principle applied throughout
- Consistent response format

✅ **Security**
- JWT authentication with token verification middleware
- Password hashing using bcrypt (10 salt rounds)
- Environment variable management with dotenv
- CORS enabled

✅ **Error Handling**
- Centralized error handling middleware
- Custom APIError class
- Consistent error response format
- 404 route handling

✅ **Database**
- MongoDB integration with Mongoose
- Schema validation
- Indexes for email uniqueness
- Relationships (User favorites → Pet)

✅ **Code Quality**
- ES6 modules
- Async/await patterns
- Comprehensive JSDoc comments
- Graceful shutdown handling

## 🚀 Installation

```bash
# Install dependencies
npm install

# Install dev dependencies (optional)
npm install --save-dev nodemon
```

## ⚙️ Configuration

Create a `.env` file in the root directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/express-server
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d
```

## 📝 Scripts

```bash
# Start server
npm start

# Development mode (auto-reload with nodemon)
npm run dev
```

## 🔐 API Routes

### Authentication (`/api/auth`)
- **POST** `/api/auth/register` - Register new user
  ```json
  {"name": "John", "email": "john@example.com", "password": "password123"}
  ```
- **POST** `/api/auth/login` - Login user
  ```json
  {"email": "john@example.com", "password": "password123"}
  ```

### Pets (`/api/pets`)
- **GET** `/api/pets` - Get all pets
- **POST** `/api/pets` - Create new pet
  ```json
  {
    "name": "Buddy",
    "age": 3,
    "breed": "Golden Retriever",
    "type": "dog",
    "description": "Friendly",
    "image": "https://example.com/buddy.jpg",
    "location": "New York"
  }
  ```
- **GET** `/api/pets/:id` - Get single pet
- **PUT** `/api/pets/:id` - Update pet
- **DELETE** `/api/pets/:id` - Delete pet

### Health Check
- **GET** `/` - Server status

## 📦 Dependencies

- **express** - Web framework
- **mongoose** - MongoDB ODM
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment variables
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT authentication

## 🔧 Development Dependencies

- **nodemon** - Auto-restart on file changes

## 📋 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description"
}
```

## 🛡️ Error Codes

- `200` - OK / Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `409` - Conflict (User exists)
- `500` - Internal Server Error

## 💡 Usage Examples

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"password123"}'
```

### Login User
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

### Create Pet
```bash
curl -X POST http://localhost:5000/api/pets \
  -H "Content-Type: application/json" \
  -d '{
    "name":"Buddy",
    "age":3,
    "breed":"Golden Retriever",
    "type":"dog",
    "location":"New York"
  }'
```

## 🔄 Graceful Shutdown

- Press `CTRL+C` to gracefully shutdown
- Closes MongoDB connection before exit
- Proper error handling during shutdown

## 🎯 Best Practices Implemented

✓ Separation of concerns (MVC pattern)
✓ Centralized error handling
✓ Environment-based configuration
✓ Consistent response format
✓ Input validation
✓ Security headers (CORS)
✓ Password security (bcrypt)
✓ JWT authentication
✓ Database connection pooling
✓ Graceful shutdown

## 📚 Additional Notes

- MongoDB must be running locally or update `MONGO_URI` for remote connections
- Update `JWT_SECRET` in production
- Ensure `.env` file is in `.gitignore`
- All passwords are hashed before storage
- Email is unique per user
- Favorite pets are stored as ObjectId references

---

**Created:** April 2026  
**Version:** 1.0.0  
**License:** ISC


# TaskFlow

TaskFlow is a full-stack task management application
built using the MERN stack. It provides secure user
authentication and personalized task management.

## Live Demo

- Frontend: https://task-flow-neon-alpha.vercel.app/
- Backend: YOUR_RENDER_URL

## Features

- User registration and login
- bcrypt password hashing
- JWT-based authentication
- User-specific task management
- Create, retrieve, update and delete tasks
- Protected frontend routes
- Axios authentication interceptors
- API rate limiting
- HTTP security headers
- Automated API integration tests
- GitHub Actions continuous integration

## Technology Stack

### Frontend

- React
- Vite
- React Router
- Context API
- Axios
- CSS

### Backend

- Node.js
- Express.js
- Mongoose
- JWT
- bcryptjs
- Helmet
- Express Rate Limit

### Database

- MongoDB Atlas

### Testing

- Jest
- Supertest
- MongoDB Memory Server

### Deployment

- Vercel
- Render
- GitHub Actions

## Architecture

Browser -> React Frontend -> Express REST API
-> Authentication Middleware -> Controllers
-> Mongoose -> MongoDB Atlas

## Local Installation

Clone the repository:

    git clone https://github.com/Adi7hyanSnair/TaskFlow.git

    cd TaskFlow

Install backend dependencies:

    cd backend
    npm install

Create a .env file using .env.example.

Start the backend:

    npm run dev

Open another terminal:

    cd frontend
    npm install

Create frontend .env:

    VITE_API_URL=http://localhost:5000/api

Start the frontend:

    npm run dev

## API Endpoints

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /health | Public |
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Protected |
| GET | /api/tasks | Protected |
| GET | /api/tasks/:id | Protected |
| POST | /api/tasks | Protected |
| PATCH | /api/tasks/:id | Protected |
| DELETE | /api/tasks/:id | Protected |

Protected endpoints require:

    Authorization: Bearer YOUR_JWT_TOKEN

## Testing

Run backend tests:

    cd backend
    npm test

Generate coverage:

    npm run test:coverage

## Security

- Passwords are hashed using bcrypt.
- JWT signatures and expiration are verified.
- Task access is restricted by authenticated ownership.
- API requests are rate-limited.
- Sensitive environment variables are excluded from Git.
- Production communication uses HTTPS.

## Current Limitations

- No password reset or email verification.
- No refresh-token rotation or server-side token revocation.
- Access tokens are stored in sessionStorage.
- Rate limiting uses an in-memory store.

## Author

Adithyan S

B.Tech Computer Science and Engineering
(Artificial Intelligence)

Amrita School of Computing, Amritapuri

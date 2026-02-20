# Task Management API

A production-ready RESTful API for task management built with Node.js, Express, and TypeScript. Features JWT authentication, comprehensive validation, request logging, and interactive API documentation.

## 🚀 Features

- **Authentication & Authorization**: JWT-based authentication with Bearer token support
- **CRUD Operations**: Full task management (Create, Read, Update, Delete)
- **Advanced Validation**: Joi-based validation with custom business rules
- **Request Logging**: Morgan HTTP request logger with execution time tracking
- **Sorting & Filtering**: Flexible query parameters for sorting tasks
- **Priority Management**: High-priority tasks with due date enforcement (within 7 days)
- **Edit Protection**: Completed tasks can only toggle their status
- **Error Handling**: Unified error response format with detailed messages
- **API Documentation**: Interactive Swagger UI documentation
- **Code Quality**: ESLint, Prettier, and pre-commit hooks
- **Docker Support**: Multi-stage Dockerfile and Docker Compose configuration
- **In-Memory Storage**: No database required for quick setup

## 📋 Prerequisites

- **Node.js** v18+ recommended
- **npm** or **yarn**
- **Docker** (optional, for containerized deployment)

## 🔧 Installation

```bash
cd backend
npm install

# Create environment file
cp .env.example .env
```

## 🏃 Running the Application

### Development Mode

```bash
npm run dev
```

Server runs on **http://localhost:3000** with hot reload enabled.

### Production Build

```bash
npm run build
npm start
```

### Using Docker

```bash
# Build and run with Docker Compose
npm run docker:build
npm run docker:run

# Stop containers
npm run docker:stop
```

## 📚 API Documentation

Once the server is running, access the interactive API documentation:

**Swagger UI**: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

The root URL (`/`) automatically redirects to the API documentation.

## 🔑 Authentication

### Login

```bash
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "Admin@123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "username": "admin"
  },
  "message": "Login successful",
  "timestamp": "2026-02-20T10:30:00.000Z"
}
```

### Using the Token

Include the JWT token in the Authorization header for all protected endpoints:

```bash
Authorization: Bearer <your-jwt-token>
```

## 🛣️ API Endpoints

### Health Check
- `GET /health` - Service health check (no auth required)

### Authentication
- `POST /api/auth/login` - Authenticate and get JWT token

### Tasks (All require authentication)
- `GET /api/tasks` - Get all tasks (supports sorting)
- `GET /api/tasks/:id` - Get task by ID
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Query Parameters (GET /api/tasks)

| Parameter | Type | Values | Description |
|-----------|------|--------|-------------|
| `sortBy` | string | `priority`, `dueDate`, `createdAt`, `updatedAt`, `completed`, `title` | Field to sort by |
| `order` | string | `asc`, `desc` | Sort order (default: `asc`) |

**Example:**
```bash
GET /api/tasks?sortBy=dueDate&order=asc
```

## 📝 Task Schema

```json
{
  "id": "uuid",
  "title": "string (1-200 chars, no HTML)",
  "description": "string (max 1000 chars, optional)",
  "completed": "boolean",
  "priority": "low | medium | high",
  "dueDate": "ISO 8601 date (nullable)",
  "createdAt": "ISO 8601 date",
  "updatedAt": "ISO 8601 date"
}
```

### Validation Rules

- **Title**: Required, 1-200 characters, no HTML tags
- **Description**: Optional, max 1000 characters, no HTML tags
- **Priority**: Must be `low`, `medium`, or `high`
- **High Priority Tasks**: 
  - Must have a due date
  - Due date must be within 7 days from now
  - Due date cannot be in the past
- **Completed Tasks**: Can only change the `completed` field (no other edits allowed)

## 🌍 Environment Variables

Create a `.env` file based on `.env.example`:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# API Configuration
API_PREFIX=/api

# Task Validation
TASK_TITLE_MIN_LENGTH=1
TASK_TITLE_MAX_LENGTH=200
TASK_DESCRIPTION_MAX_LENGTH=1000
TASK_DEFAULT_PRIORITY=medium
HIGH_PRIORITY_DUE_DATE_MAX_DAYS=7

# Task Edit Policy
ALLOW_COMPLETED_TASK_EDIT=false

# Logging
LOG_LEVEL=dev

# Authentication (Change in production!)
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h
STATIC_USERNAME=admin
STATIC_PASSWORD=Admin@123
```

## 📦 Project Structure

```
backend/
├── src/
│   ├── app.ts                      # Express app configuration
│   ├── server.ts                   # Server entry point
│   ├── config/
│   │   └── swagger.ts              # Swagger/OpenAPI configuration
│   ├── constants/
│   │   └── errorCodes.ts           # Centralized error codes
│   ├── controllers/
│   │   ├── auth.controller.ts      # Authentication logic
│   │   ├── health.controller.ts    # Health check
│   │   └── tasks.controller.ts     # Task CRUD operations
│   ├── middleware/
│   │   ├── auth.ts                 # JWT authentication
│   │   ├── errorHandler.ts         # Global error handler
│   │   ├── requestLogger.ts        # HTTP request logging
│   │   ├── taskProtection.ts       # Completed task edit protection
│   │   └── validation.ts           # Joi validation schemas
│   ├── models/
│   │   ├── task.model.ts           # Task interface & storage
│   │   └── user.model.ts           # User interface
│   ├── routes/
│   │   ├── auth.routes.ts          # Auth endpoints
│   │   ├── health.routes.ts        # Health endpoint
│   │   └── tasks.routes.ts         # Task endpoints
│   ├── types/
│   │   └── express.d.ts            # TypeScript type extensions
│   └── utils/
│       ├── customErrors.ts         # Custom error classes
│       └── response.ts             # Unified response wrapper
├── .env                            # Environment variables
├── .env.example                    # Environment template
├── .eslintrc.json                  # ESLint configuration
├── .prettierrc                     # Prettier configuration
├── .dockerignore                   # Docker ignore file
├── Dockerfile                      # Docker build configuration
├── docker-compose.yml              # Docker Compose setup
├── package.json                    # Dependencies & scripts
├── tsconfig.json                   # TypeScript configuration
└── nodemon.json                    # Nodemon configuration
```

## 🛠️ Development Workflow

### Code Quality

```bash
# Run linter
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Check formatting
npm run format:check
```

### Pre-commit Hooks

The project uses Husky and lint-staged to automatically lint and format code before commits:

- **ESLint** checks for code quality issues
- **Prettier** formats code automatically
- Commits are blocked if linting fails

## 🐳 Docker

### Build Image

```bash
docker build -t task-management-api .
```

### Run with Docker Compose

```bash
docker-compose up -d
```

### Stop Containers

```bash
docker-compose down
```

The Docker setup uses:
- **Multi-stage build** for optimized image size
- **Alpine Linux** for minimal footprint
- **Non-root user** for security
- **Health checks** for monitoring

## 📊 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint issues |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check code formatting |
| `npm run docker:build` | Build Docker image |
| `npm run docker:run` | Run with Docker Compose |
| `npm run docker:stop` | Stop Docker containers |

## 🧪 Testing Endpoints

### Using cURL

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"Admin@123"}'

# Create task
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "title": "Complete documentation",
    "description": "Write comprehensive API docs",
    "priority": "high",
    "dueDate": "2026-02-25T10:00:00Z"
  }'

# Get all tasks (sorted)
curl -X GET "http://localhost:3000/api/tasks?sortBy=priority&order=desc" \
  -H "Authorization: Bearer <token>"
```

### Using Swagger UI

1. Navigate to [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
2. Click on `/api/auth/login` endpoint
3. Click "Try it out" and enter credentials
4. Copy the token from the response
5. Click "Authorize" button at the top
6. Enter: `Bearer <your-token>`
7. Test any protected endpoint

## 🔒 Security Notes

- Change `JWT_SECRET` in production
- Change default credentials (`STATIC_USERNAME`, `STATIC_PASSWORD`)
- Use HTTPS in production
- Set `NODE_ENV=production` for production deployments
- Docker container runs as non-root user
- Input sanitization prevents XSS attacks

## 🚨 Error Responses

All errors follow a unified format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": { /* optional additional info */ }
  },
  "timestamp": "2026-02-20T10:30:00.000Z"
}
```

### Common Error Codes

- `VALIDATION_ERROR` - Input validation failed
- `UNAUTHORIZED` - Missing or invalid token
- `INVALID_CREDENTIALS` - Wrong username/password
- `TASK_NOT_FOUND` - Task does not exist
- `COMPLETED_TASK_EDIT_FORBIDDEN` - Cannot edit completed task
- `INTERNAL_ERROR` - Server error

## 📈 Performance

- **Request Logging**: Every request logs execution time
- **In-Memory Storage**: Fast read/write operations
- **Efficient Sorting**: Optimized sort algorithms
- **Docker**: Multi-stage build reduces image size by ~70%

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `npm run lint:fix` and `npm run format`
5. Commit (pre-commit hooks will run automatically)
6. Push and create a pull request

## 📄 License

ISC

---

**Happy Coding! 🚀**

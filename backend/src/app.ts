import express, { Application } from 'express';
import swaggerUi from 'swagger-ui-express';
import healthRoutes from './routes/health.routes';
import authRoutes from './routes/auth.routes';
import taskRoutes from './routes/tasks.routes';
import { errorHandler } from './middleware/errorHandler';
import { captureStartTime, requestLogger } from './middleware/requestLogger';
import { swaggerSpec } from './config/swagger';

const app: Application = express();

// Get API prefix from environment
const API_PREFIX = process.env.API_PREFIX || '/api';

// Request logging middleware (must be first)
app.use(captureStartTime);
app.use(requestLogger);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Redirect root to API docs
app.get('/', (req, res) => {
  res.redirect('/api-docs');
});

// Routes
app.use('/health', healthRoutes); // Health check endpoint
app.use(`${API_PREFIX}/auth`, authRoutes); // Authentication routes
app.use(`${API_PREFIX}/tasks`, taskRoutes); // Task management routes

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;

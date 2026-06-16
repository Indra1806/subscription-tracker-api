import express from 'express';
import { PORT } from './config/env.js';
import errorMiddleware from './middleware/error.middleware.js';
import userRouter from './routes/user.routes.js';
import authRouter from './routes/auth.routes.js';
import subscriptionRouter from './routes/subscription.routes.js';
import cookieParser from 'cookie-parser';
import workflowRouter from './routes/workflow.routes.js'; // Moved import to top
import connectDB from './DATABASE/mongodb.js';

const app = express();

// Ensure database is connected BEFORE accepting requests
await connectDB();

// Trust proxy is required when running behind ngrok or other proxies 
// to ensure headers are correctly handled for signature verification.
app.set('trust proxy', true);

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// api/v1/workflow
// IMPORTANT: This must be placed BEFORE express.json() so that the 
// Upstash Workflow SDK can access the raw request body stream for signature verification.
app.use('/api/v1/workflow', workflowRouter);

// Middleware to parse JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Error middleware should be placed after routes

// api/v1/auth/sign-up
app.use('/api/v1/auth', authRouter);

// api/v1/users
app.use('/api/v1/users', userRouter);

// api/v1/subscriptions
app.use('/api/v1/subscriptions', subscriptionRouter);

app.get('/', (req, res) => {
    res.send('We Welcomes you to SUBS-TRACKER API!');
});

app.get('/api/v1/health', (req, res) => {
    res.status(200).json({ success: true, message: "API is healthy!" });
});

app.use(errorMiddleware);

app.listen(PORT, async () => {
    console.log(`SUBS-TRACKER is running on http://localhost:${PORT}`);
});

export default app;
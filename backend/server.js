import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import cron from 'node-cron';
import { generateMonthlyBills } from './utils/billGenerator.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import customerAuthRoutes from './routes/customerAuthRoutes.js';
import fruitRoutes from './routes/fruitRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';

dotenv.config();

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/customer', customerAuthRoutes);
app.use('/api/fruits', fruitRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Schedule automatic bill generation (runs daily at midnight)
cron.schedule('0 0 * * *', () => {
  console.log('Running scheduled bill generation...');
  generateMonthlyBills();
});

// Also run bill generation on server start (for testing)
// Uncomment the line below if you want to generate bills immediately on server start
// generateMonthlyBills();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


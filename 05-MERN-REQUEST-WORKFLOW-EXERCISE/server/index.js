require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoute');
const requestRoutes = require('./routes/requestRoute');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || '').split(',').map((origin) => origin.trim()).filter(Boolean);
if (allowedOrigins.length) app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.get('/health', (req, res) => res.status(200).json({ success: true, message: 'Server is healthy' }));
app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);
app.use((req, res, next) => next(Object.assign(new Error('Route not found'), { statusCode: 404 })));
app.use(errorMiddleware);

const port = process.env.PORT || 5000;
connectDB().then(() => app.listen(port, () => console.log(`Server listening on port ${port}`)))
  .catch((error) => { console.error(error.message); process.exit(1); });

module.exports = app;

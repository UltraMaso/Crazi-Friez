const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const Employee = require('./models/Employee');

dotenv.config();

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (curl, Postman, server-to-server)
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },
};

app.use(cors(corsOptions));
app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/customers', require('./routes/customers'));
app.use('/api/employees', require('./routes/employees'));

// Global error handler
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  res.status(status).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
const mongoUriKey = process.env.MONGO_URI
  ? 'MONGO_URI'
  : process.env.MONGODB_URI
    ? 'MONGODB_URI'
    : process.env.MONGO_URL
      ? 'MONGO_URL'
      : null;
const MONGO_URI =
  process.env.MONGO_URI || process.env.MONGODB_URI || process.env.MONGO_URL;

const missingEnvVars = [];

if (!MONGO_URI) {
  missingEnvVars.push('MONGO_URI (or MONGODB_URI/MONGO_URL)');
}

if (!process.env.JWT_SECRET) {
  missingEnvVars.push('JWT_SECRET');
}

if (missingEnvVars.length > 0) {
  console.error(
    `Missing required environment variable(s): ${missingEnvVars.join(', ')}`
  );
  process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log(`Using MongoDB URI from env var: ${mongoUriKey}`);
    console.log('MongoDB connected');

    // Seed default admin employee if none exists
    const adminExists = await Employee.findOne({ employeeType: 'admin' });
    if (!adminExists) {
      await Employee.create({
        name: 'Admin',
        email: 'admin@gmail.com',
        password: 'admin1!',
        employeeType: 'admin',
      });
      console.log('Default admin employee created (email: admin@gmail.com, password: admin1!)');
    } else if (adminExists.name === 'Admin' && adminExists.email !== 'admin@gmail.com') {
      adminExists.email = 'admin@gmail.com';
      await adminExists.save();
      console.log('Default admin employee email updated to admin@gmail.com');
    }

    const server = app.listen(PORT, () =>
      console.log(`Server running on port ${PORT}`)
    );

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(
          `Port ${PORT} is already in use. Set a different PORT or stop the process using this port.`
        );
      } else if (error.code === 'EACCES') {
        console.error(
          `Insufficient privileges to bind to port ${PORT}. Use a different PORT or run with appropriate permissions.`
        );
      } else {
        console.error('Server startup error:', error.message);
      }

      process.exit(1);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

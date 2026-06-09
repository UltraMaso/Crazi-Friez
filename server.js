const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const Employee = require('./models/Employee');
const { getJwtSecret } = require('./config/jwt');

dotenv.config();

try {
  getJwtSecret();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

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
const MONGO_URI = process.env.MONGO_URI;

mongoose
  .connect(MONGO_URI)
  .then(async () => {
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

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

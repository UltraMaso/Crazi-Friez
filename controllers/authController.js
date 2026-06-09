const Customer = require('../models/Customer');
const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/jwt');

const generateToken = (id) =>
  jwt.sign({ id }, getJwtSecret(), { expiresIn: '30d' });

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone, address } = req.body;

    const existing = await Customer.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    const customersCount = await Customer.countDocuments();
    const customer = await Customer.create({
      name,
      email,
      password,
      phone,
      address,
      isAdmin: customersCount === 0,
    });
    res.status(201).json({
      _id: customer._id,
      name: customer.name,
      email: customer.email,
      isAdmin: customer.isAdmin,
      token: generateToken(customer._id),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const customer = await Customer.findOne({ email }).select('+password');
    if (!customer || !(await customer.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: customer._id,
      name: customer.name,
      email: customer.email,
      isAdmin: customer.isAdmin,
      token: generateToken(customer._id),
    });
  } catch (err) {
    next(err);
  }
};

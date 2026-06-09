const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const Employee = require('../models/Employee');
const { getJwtSecret } = require('../config/jwt');

exports.protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.type === 'employee') {
      req.employee = await Employee.findById(decoded.id);
      if (!req.employee) {
        return res.status(401).json({ message: 'Not authorized, employee not found' });
      }
    } else {
      req.customer = await Customer.findById(decoded.id);
      if (!req.customer) {
        return res.status(401).json({ message: 'Not authorized, customer not found' });
      }
    }

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized, token invalid' });
  }
};

exports.adminOnly = (req, res, next) => {
  if (
    (req.customer && req.customer.isAdmin) ||
    (req.employee && req.employee.employeeType === 'admin')
  ) {
    return next();
  }
  res.status(403).json({ message: 'Admin access required' });
};

exports.employeeOnly = (req, res, next) => {
  if (req.employee) return next();
  res.status(403).json({ message: 'Employee access required' });
};

const Employee = require('../models/Employee');
const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/jwt');

const generateToken = (id) =>
  jwt.sign({ id, type: 'employee' }, getJwtSecret(), { expiresIn: '30d' });

// POST /api/employees/login
exports.loginEmployee = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const employee = await Employee.findOne({ email }).select('+password');
    if (!employee || !(await employee.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!employee.isActive) {
      return res.status(403).json({ message: 'Employee account is inactive' });
    }

    res.json({
      _id: employee._id,
      name: employee.name,
      email: employee.email,
      employeeType: employee.employeeType,
      token: generateToken(employee._id),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/employees/me
exports.getEmployeeMe = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.employee._id);
    res.json(employee);
  } catch (err) {
    next(err);
  }
};

// PUT /api/employees/me
exports.updateEmployeeMe = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const employee = await Employee.findByIdAndUpdate(
      req.employee._id,
      { name, phone },
      { new: true, runValidators: true }
    );
    res.json(employee);
  } catch (err) {
    next(err);
  }
};

// POST /api/employees  (admin only)
exports.createEmployee = async (req, res, next) => {
  try {
    const { name, email, password, employeeType, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required' });
    }

    const existing = await Employee.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    const employee = await Employee.create({ name, email, password, employeeType, phone });
    res.status(201).json({
      _id: employee._id,
      name: employee.name,
      email: employee.email,
      employeeType: employee.employeeType,
      phone: employee.phone,
      isActive: employee.isActive,
      createdAt: employee.createdAt,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/employees  (admin only)
exports.getEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.json(employees);
  } catch (err) {
    next(err);
  }
};

// GET /api/employees/:id  (admin only)
exports.getEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (err) {
    next(err);
  }
};

// PUT /api/employees/:id  (admin only)
exports.updateEmployee = async (req, res, next) => {
  try {
    const { name, phone, employeeType, isActive } = req.body;
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { name, phone, employeeType, isActive },
      { new: true, runValidators: true }
    );
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/employees/:id  (admin only)
exports.deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    next(err);
  }
};

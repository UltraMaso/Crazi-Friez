const Customer = require('../models/Customer');

// POST /api/customers  (admin only)
exports.createCustomer = async (req, res, next) => {
  try {
    const { name, email, password, phone, address, isAdmin } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required' });
    }

    const existing = await Customer.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    const customer = await Customer.create({
      name,
      email,
      password,
      phone,
      address,
      isAdmin: Boolean(isAdmin),
    });

    res.status(201).json(customer);
  } catch (err) {
    next(err);
  }
};

// GET /api/customers  (admin only)
exports.getCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    next(err);
  }
};

// GET /api/customers/me
exports.getMe = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.customer._id);
    res.json(customer);
  } catch (err) {
    next(err);
  }
};

// PUT /api/customers/me
exports.updateMe = async (req, res, next) => {
  try {
    const { name, phone, address } = req.body;
    const customer = await Customer.findByIdAndUpdate(
      req.customer._id,
      { name, phone, address },
      { new: true, runValidators: true }
    );
    res.json(customer);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/customers/:id  (admin only)
exports.deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json({ message: 'Customer removed' });
  } catch (err) {
    next(err);
  }
};

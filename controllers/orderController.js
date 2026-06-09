const Order = require('../models/Order');
const Product = require('../models/Product');

// POST /api/orders
exports.createOrder = async (req, res, next) => {
  try {
    const { items, deliveryAddress, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No order items provided' });
    }

    // Resolve prices from DB to prevent client-side tampering
    const resolvedItems = await Promise.all(
      items.map(async ({ product: productId, quantity }) => {
        const product = await Product.findById(productId);
        if (!product) throw { statusCode: 404, message: `Product ${productId} not found` };
        if (!product.available) throw { statusCode: 400, message: `${product.name} is not available` };
        return {
          product: product._id,
          name: product.name,
          quantity,
          price: product.price,
        };
      })
    );

    const totalPrice = resolvedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      customer: req.customer._id,
      items: resolvedItems,
      totalPrice,
      deliveryAddress,
      notes,
    });

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

// GET /api/orders  (admin sees all, customer sees own)
exports.getOrders = async (req, res, next) => {
  try {
    let filter;

    if (req.customer) {
      filter = req.customer.isAdmin ? {} : { customer: req.customer._id };
    } else if (req.employee) {
      const isAdminEmployee = req.employee.employeeType === 'admin';
      if (!isAdminEmployee) {
        return res.status(403).json({ message: 'Admin access required' });
      }
      filter = {};
    } else {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const orders = await Order.find(filter)
      .populate('customer', 'name email')
      .populate('items.product', 'name price')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/customer/:customerId  (admin only)
exports.getOrdersByCustomerId = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.params.customerId })
      .populate('customer', 'name email')
      .populate('items.product', 'name price')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/:id
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email')
      .populate('items.product', 'name price');

    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (req.customer) {
      // Customers can only view their own orders unless they are admin customers.
      if (!req.customer.isAdmin && order.customer._id.toString() !== req.customer._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    } else if (req.employee) {
      const isAdminEmployee = req.employee.employeeType === 'admin';
      if (!isAdminEmployee) {
        return res.status(403).json({ message: 'Admin access required' });
      }
    } else {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
};

// PUT /api/orders/:id/status  (admin only)
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, paymentStatus } = req.body;
    const update = {};
    if (status) update.status = status;
    if (paymentStatus) update.paymentStatus = paymentStatus;

    const order = await Order.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    next(err);
  }
};

// PUT /api/orders/:id/cancel  (customer cancels own order)
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (req.customer) {
      if (order.customer.toString() !== req.customer._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    } else if (req.employee) {
      const isAdminEmployee = req.employee.employeeType === 'admin';
      if (!isAdminEmployee) {
        return res.status(403).json({ message: 'Admin access required' });
      }
    } else {
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ message: 'Order cannot be cancelled at this stage' });
    }

    order.status = 'cancelled';
    await order.save();
    res.json(order);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/orders/:id  (admin only)
exports.deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ message: 'Order removed' });
  } catch (err) {
    next(err);
  }
};

const express = require('express');
const router = express.Router();
const {
  createCustomer,
  getCustomers,
  getMe,
  updateMe,
  deleteCustomer,
} = require('../controllers/customerController');
const { protect, adminOnly } = require('../middleware/auth');

/**
 * @openapi
 * /api/customers/me:
 *   get:
 *     summary: Get current customer profile
 *     tags:
 *       - Customers
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved
 *   put:
 *     summary: Update current customer profile
 *     tags:
 *       - Customers
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile updated
 * /api/customers:
 *   post:
 *     summary: Create customer (admin)
 *     tags:
 *       - Customers
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Customer created
 *   get:
 *     summary: Get all customers (admin)
 *     tags:
 *       - Customers
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Customers retrieved
 * /api/customers/{id}:
 *   delete:
 *     summary: Delete customer (admin)
 *     tags:
 *       - Customers
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Customer deleted
 */

router.use(protect); // All customer routes require authentication

router.get('/me', getMe);
router.put('/me', updateMe);

// Admin only
router.post('/', adminOnly, createCustomer);
router.get('/', adminOnly, getCustomers);
router.delete('/:id', adminOnly, deleteCustomer);

module.exports = router;

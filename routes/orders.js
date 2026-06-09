const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrders,
  getOrdersByCustomerId,
  getOrder,
  updateOrderStatus,
  cancelOrder,
  deleteOrder,
} = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

/**
 * @openapi
 * /api/orders:
 *   post:
 *     summary: Create an order
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Order created
 *   get:
 *     summary: Get orders (admin all, customer own)
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Orders retrieved
 * /api/orders/customer/{customerId}:
 *   get:
 *     summary: Get orders by customer id (admin)
 *     tags:
 *       - Orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: customerId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Orders retrieved
 * /api/orders/{id}:
 *   get:
 *     summary: Get order by id
 *     tags:
 *       - Orders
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
 *         description: Order retrieved
 *   delete:
 *     summary: Delete order (admin)
 *     tags:
 *       - Orders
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
 *         description: Order deleted
 * /api/orders/{id}/cancel:
 *   put:
 *     summary: Cancel own order
 *     tags:
 *       - Orders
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
 *         description: Order cancelled
 * /api/orders/{id}/status:
 *   put:
 *     summary: Update order status (admin)
 *     tags:
 *       - Orders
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
 *         description: Order status updated
 */

router.use(protect); // All order routes require authentication

router.post('/', createOrder);
router.get('/', getOrders);
router.get('/customer/:customerId', adminOnly, getOrdersByCustomerId);
router.get('/:id', getOrder);
router.put('/:id/cancel', cancelOrder);

// Admin only
router.put('/:id/status', adminOnly, updateOrderStatus);
router.delete('/:id', adminOnly, deleteOrder);

module.exports = router;

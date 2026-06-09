const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/authController');

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Register a new customer account
 *     tags:
 *       - Auth
 *     responses:
 *       201:
 *         description: Account created
 * /api/auth/login:
 *   post:
 *     summary: Login and receive JWT token
 *     tags:
 *       - Auth
 *     responses:
 *       200:
 *         description: Login successful
 */

// POST /api/auth/register
router.post('/register', register);

// POST /api/auth/login
router.post('/login', login);

module.exports = router;

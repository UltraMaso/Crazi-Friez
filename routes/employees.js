const express = require('express');
const router = express.Router();
const {
  loginEmployee,
  getEmployeeMe,
  updateEmployeeMe,
  createEmployee,
  getEmployees,
  getEmployee,
  updateEmployee,
  deleteEmployee,
} = require('../controllers/employeeController');
const { protect, adminOnly, employeeOnly } = require('../middleware/auth');

/**
 * @openapi
 * /api/employees/login:
 *   post:
 *     summary: Employee login
 *     tags:
 *       - Employees
 *     responses:
 *       200:
 *         description: Login successful
 * /api/employees:
 *   get:
 *     summary: Get all employees (admin only)
 *     tags:
 *       - Employees
 *     responses:
 *       200:
 *         description: List of employees
 *   post:
 *     summary: Create a new employee (admin only)
 *     tags:
 *       - Employees
 *     responses:
 *       201:
 *         description: Employee created
 * /api/employees/{id}:
 *   get:
 *     summary: Get an employee by ID (admin only)
 *     tags:
 *       - Employees
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Employee found
 *   put:
 *     summary: Update an employee (admin only)
 *     tags:
 *       - Employees
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Employee updated
 *   delete:
 *     summary: Delete an employee (admin only)
 *     tags:
 *       - Employees
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Employee deleted
 */

router.post('/login', loginEmployee);

router.route('/me').get(protect, employeeOnly, getEmployeeMe).put(protect, employeeOnly, updateEmployeeMe);

router.use(protect, adminOnly);

router.route('/').get(getEmployees).post(createEmployee);
router.route('/:id').get(getEmployee).put(updateEmployee).delete(deleteEmployee);

module.exports = router;

const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');

/**
 * @openapi
 * /api/categories:
 *   get:
 *     summary: Get all categories
 *     tags:
 *       - Categories
 *     responses:
 *       200:
 *         description: Categories retrieved
 *   post:
 *     summary: Create a category
 *     tags:
 *       - Categories
 *     responses:
 *       201:
 *         description: Category created
 * /api/categories/{id}:
 *   delete:
 *     summary: Delete a category
 *     tags:
 *       - Categories
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Category deleted
 */

// Get all categories
router.get('/', categoryController.getCategories);
// Add a category
router.post('/', categoryController.createCategory);
// Update a category
router.put('/:id', categoryController.updateCategory);
// Remove a category
router.delete('/:id', categoryController.deleteCategory);

module.exports = router;

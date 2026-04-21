const express = require('express');
const router = express.Router();
const Category = require('../../db/schemas/categoriesSchema');

// Get all categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.render('categories', { categories });
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).send('Server error');
  }
});

// Add new category
router.post('/categories', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).send('Category name is required');
    }

    // Prevent duplicates
    const exists = await Category.findOne({ name: name.trim() });
    if (exists) {
      return res.status(400).send('Category already exists');
    }

    const newCategory = new Category({ name: name.trim() });
    await newCategory.save();

    res.redirect('/categories');
  } catch (err) {
    console.error('Error adding category:', err);
    res.status(500).send('Server error');
  }
});

// Delete a category
router.post('/categories/delete/:id', async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.redirect('/categories');
  } catch (err) {
    console.error('Error deleting category:', err);
    res.status(500).send('Server error');
  }
});

module.exports = router;

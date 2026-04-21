const express = require('express');
const router = express.Router();
const path = require('path');
const upload = require('../../db/schemas/multerConfig');
const Product = require('../../db/schemas/productSchema');
const Category = require('../../db/schemas/categoriesSchema'); 

router.post('/add/item', upload.array('prodImages', 10), async (req, res) => {
    try {
        const { name, description, price, stock, category, brand } = req.body;
        const uploadedFiles = req.files;

        if (!name || !price || !stock || !category) {
            return res.status(400).send('Missing required fields');
        }

        const product = new Product({
            name,
            description,
            price: parseFloat(price),
            stock: parseInt(stock),
            category,
            brand,
            images: uploadedFiles.map(f => path.join('/uploads', name, f.filename)),
        });

        const savedProduct = await product.save();

        console.log('Product saved:', savedProduct);

        res.status(201).send({
            message: 'Item added successfully!',
            item: savedProduct,
        });
    } catch (err) {
        console.error('Error saving product:', err);
        res.status(500).send('Error uploading item');
    }
});

router.get('/add/item', async (req, res) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 });
        res.render('addItem', { categories }); 
    } catch (err) {
        console.error('Error fetching categories:', err);
        res.status(500).send('Server error');
    }
});

router.delete('/delete/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const deletedProduct = await Product.findByIdAndDelete(id);

        if (!deletedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.status(200).json({ success: true, message: 'Product deleted successfully', id });
    } catch (err) {
        console.log(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});


router.get('/edit/:id', async(req, res) => {
    const id = req.params.id;
    try {
        const product = await Product.findById(id);
        res.render('edit', {product});        
    } catch (err) {
        console.log(err);
    }

})

router.post('/update/:id', upload.array('prodImages', 10), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).send('Product not found');

    const { name, description, price, stock, category, brand } = req.body;
    const updatedData = {
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      category,
      brand
    };

    if (req.files && req.files.length > 0) {
      updatedData.images = req.files.map(f => path.join('/uploads', name, f.filename));
    } else {
      updatedData.images = product.images;
    }

    await Product.findByIdAndUpdate(req.params.id, updatedData, { new: true });

    console.log('Product updated:', updatedData);
    res.redirect('/dashboard');
  } catch (err) {
    console.error('Update error:', err);
    res.status(500).send('Server error');
  }
});



module.exports = router
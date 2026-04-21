const express = require('express');
const router = express.Router();
const Product = require('../../db/schemas/productSchema');const multer = require('multer');
const csv = require('csv-parser');

const upload = multer({ dest: 'uploads/csv/' });


router.get('/inventory', async (req, res) => {
    try {
        const products = await Product.find().sort({ stock: 1 });
        res.render('inventory', { products });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});


router.post('/inventory/update-stock/:id', async (req, res) => {
    try {
        const { change } = req.body; // +10 or -5
        const product = await Product.findById(req.params.id);

        if (!product) return res.status(404).json({ message: 'Product not found' });

        product.stock += Number(change);
        if (product.stock < 0) product.stock = 0;

        await product.save();
        res.json({ success: true, stock: product.stock });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Bulk upload route
router.post('/inventory/upload-csv', upload.single('csvFile'), async (req, res) => {
    try {
        const results = [];
        fs.createReadStream(req.file.path)
            .pipe(csv())
            .on('data', (row) => results.push(row))
            .on('end', async () => {
                // Map CSV data to product schema
                const products = results.map((r) => ({
                    name: r.name,
                    category: r.category,
                    price: parseFloat(r.price),
                    stock: parseInt(r.stock),
                    brand: r.brand,
                    description: r.description || '',
                    images: r.images ? [r.images] : []
                }));

                await Product.insertMany(products);
                fs.unlinkSync(req.file.path); // remove uploaded file

                res.redirect('/inventory');
            });
    } catch (err) {
        console.error(err);
        res.status(500).send('Error uploading CSV');
    }
});

module.exports = router;

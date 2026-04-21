const express = require('express');
const router = express.Router();
const path = require('path');
const upload = require('../../db/schemas/multerConfig');
const Product = require('../../db/schemas/productSchema');

router.get('/dashboard', async(req, res) => {
    const products = await Product.find();
    //console.log(products);
    res.render('dashboard', {products});
})

module.exports = router;
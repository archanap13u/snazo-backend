const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/authMiddleware');

// -------------------------------------------------------
// 1. GET ALL PRODUCTS
// @route   GET /api/products
// -------------------------------------------------------
router.get('/', async (req, res) => {
  try {
    // Fetch all products (or filter by available: true if you prefer)
    const products = await Product.find({});
    
    // Return ARRAY directly (Required for your Frontend to work)
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -------------------------------------------------------
// 2. GET SINGLE PRODUCT
// @route   GET /api/products/:id
// -------------------------------------------------------
router.get('/:id', async (req, res) => {
  try {
    // Support both Custom ID (e.g., 14) and MongoDB _id
    let product;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(req.params.id);
    } else {
      product = await Product.findOne({ id: req.params.id });
    }

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -------------------------------------------------------
// 3. CREATE PRODUCT (Admin Only)
// @route   POST /api/products
// -------------------------------------------------------
router.post('/', protect, admin, async (req, res) => {
  try {
    // 1. Auto-Generate Custom ID
    let products = await Product.find({});
    let id;
    if (products.length > 0) {
      let last_product_array = products.slice(-1);
      let last_product = last_product_array[0];
      id = last_product.id + 1;
    } else {
      id = 1;
    }

    // 2. Create Product with generated ID
    const product = new Product({
      id: id,
      name: req.body.name,
      image: req.body.image,
      category: req.body.category,
      new_price: req.body.new_price,
      old_price: req.body.old_price,
      description: req.body.description,
      available: req.body.available,
      isBestSeller: req.body.isBestSeller,
      // Map other fields if necessary
    });

    const savedProduct = await product.save();
    res.status(201).json({ success: true, product: savedProduct });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -------------------------------------------------------
// 4. UPDATE PRODUCT (Admin Only)
// @route   PUT /api/products/:id
// -------------------------------------------------------
router.put('/:id', protect, admin, async (req, res) => {
  try {
    // Find by MongoDB _id (safest for updates)
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -------------------------------------------------------
// 5. DELETE PRODUCT (Admin Only)
// @route   DELETE /api/products/:id
// -------------------------------------------------------
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    // Hard Delete (Remove from DB completely)
    const product = await Product.findByIdAndDelete(req.params.id);

    // OR Soft Delete (Mark as unavailable):
    // const product = await Product.findByIdAndUpdate(req.params.id, { available: false });

    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
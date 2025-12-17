const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');

// Import Logic from Controller
const { 
  allProducts, 
  addProduct, 
  removeProduct,
  getSingleProduct // We will add this to controller if missing, or handle here
} = require('../controllers/productController');

const Product = require('../models/Product');

// -------------------------------------------------------
// PUBLIC ROUTES
// -------------------------------------------------------

// @route   GET /api/products (or /api/products/allproducts)
// @desc    Get all products
router.get('/allproducts', allProducts);

// @route   GET /api/products
// @desc    Alternative route for fetching all
router.get('/', allProducts);

// @route   GET /api/products/:id
// @desc    Get single product by Custom ID or MongoDB _id
router.get('/:id', async (req, res) => {
    try {
        // Try finding by Custom ID first (e.g., "14")
        let product = await Product.findOne({ id: req.params.id });
        
        // If not found, try MongoDB _id (e.g., "65a...")
        if (!product && req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            product = await Product.findById(req.params.id);
        }

        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// -------------------------------------------------------
// ADMIN ROUTES
// -------------------------------------------------------

// @route   POST /api/products/addproduct
// @desc    Add a new product (Auto-increments ID)
router.post('/addproduct', protect, admin, addProduct);

// @route   POST /api/products/removeproduct
// @desc    Remove product by ID
router.post('/removeproduct', protect, admin, removeProduct);

module.exports = router;
const Product = require('../models/Product');

// @desc    Fetch all products
// @route   GET /api/products
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching products' });
  }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
exports.getProductById = async (req, res) => {
  try {
    // Try finding by MongoDB _id first, if fails (or is number), try custom id
    let product;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
        product = await Product.findById(req.params.id);
    } else {
        product = await Product.findOne({ id: req.params.id });
    }

    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a product (Admin)
// @route   POST /api/products
exports.createProduct = async (req, res) => {
  try {
    const { 
      name, 
      image, 
      description, 
      new_price, 
      old_price, 
      category, 
      stock, 
      isBestSeller, 
      rating 
    } = req.body;
    
    // 1. GENERATE CUSTOM ID (Prevents "id required" error)
    // Find the last product to increment the ID
    const allProducts = await Product.find({});
    let id = allProducts.length > 0 ? allProducts[allProducts.length - 1].id + 1 : 1;

    const product = new Product({
      id: id, // <--- Added this line
      user: req.user._id, 
      name,
      image,
      description,
      new_price,        
      old_price,
      category,
      stock,
      isBestSeller: isBestSeller || false,
      rating: rating || 4
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    console.error("Create Product Error:", error);
    res.status(500).json({ message: 'Failed to create product', error: error.message });
  }
};

// @desc    Delete a product (Admin)
// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res) => {
  try {
    // Support deleting by _id (Mongo) or id (Custom Number)
    let product;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
        product = await Product.findById(req.params.id);
    } else {
        product = await Product.findOne({ id: req.params.id });
    }

    if (product) {
      await product.deleteOne(); 
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update a product (Admin)
// @route   PUT /api/products/:id
exports.updateProduct = async (req, res) => {
  try {
    const { 
      name, 
      new_price, 
      old_price, 
      description, 
      image, 
      category, 
      stock,
      isBestSeller,
      rating
    } = req.body;

    // Find by _id or custom id
    let product;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
        product = await Product.findById(req.params.id);
    } else {
        product = await Product.findOne({ id: req.params.id });
    }

    if (product) {
      product.name = name || product.name;
      product.new_price = new_price || product.new_price; 
      product.old_price = old_price || product.old_price; 
      product.description = description || product.description;
      product.image = image || product.image;
      product.category = category || product.category;
      product.stock = stock || product.stock;
      product.isBestSeller = isBestSeller !== undefined ? isBestSeller : product.isBestSeller;
      product.rating = rating || product.rating;

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ message: 'Update failed' });
  }
};
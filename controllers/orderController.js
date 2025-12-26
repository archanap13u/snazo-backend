const Order = require('../models/Order');

// @desc    Create new order
// @route   POST /api/orders
exports.addOrderItems = async (req, res) => {
  try {
    const {
      items,           // Changed from orderItems
      deliveryAddress, // Changed from shippingAddress
      paymentMethod,
      totalAmount,     // Base price
      deliveryCharge,
      discountAmount,
      finalAmount      // Changed from totalPrice
    } = req.body;

    if (items && items.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    const order = new Order({
      user: req.user._id, // Requires 'protect' middleware
      items,
      deliveryAddress,
      paymentMethod,
      totalAmount,
      deliveryCharge,
      discountAmount,
      finalAmount,
      status: 'pending', // Set initial status
      paymentStatus: 'pending'
    });

    const createdOrder = await order.save();

    // Calculate and Update Reward Points (₹100 = 50 Points)
    const pointsEarned = Math.floor(finalAmount / 100) * 50;
    if (pointsEarned > 0) {
      const User = require('../models/User'); // Import User model inline to avoid circular dependency if any
      await User.findByIdAndUpdate(req.user._id, { $inc: { rewardPoints: pointsEarned } });
    }

    res.status(201).json(createdOrder);

  } catch (error) {
    console.error("Order Error:", error);
    res.status(500).json({ message: 'Order creation failed' });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
exports.getMyOrders = async (req, res) => {
  try {
    // Sort by date (newest first)
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
};

// ------------------------------------------------------------------
//  ADMIN CONTROLLERS
// ------------------------------------------------------------------

// @desc    Get all orders (Admin)
// @route   GET /api/orders
exports.getOrders = async (req, res) => {
  try {
    // Populate user name/email to display in Admin Dashboard
    const orders = await Order.find({})
      .populate('user', 'id name email')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error Fetching Orders' });
  }
};

// @desc    Update order to delivered (Admin)
// @route   PUT /api/orders/:id/deliver
exports.updateOrderToDelivered = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      // Update Status Enum to 'delivered'
      order.status = 'delivered';
      // Also update payment if it was COD
      if (order.paymentMethod === 'cod') {
        order.paymentStatus = 'paid';
      }

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Update failed' });
  }
};
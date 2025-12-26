const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// @desc    Register a new user
// @route   POST /api/auth/register
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }

    // 1. Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // 2. Determine Role
    // LOGIC: If this is the FIRST user in the database, make them ADMIN. 
    // Otherwise, they are a normal USER.
    const isFirstAccount = (await User.countDocuments({})) === 0;
    const role = isFirstAccount ? 'admin' : 'user';

    // 3. Create User
    const user = await User.create({
      name,
      email,
      password, // Ensure your User model has a 'pre-save' hook to hash this password!
      role: role,
      referralCode: Math.random().toString(36).substring(2, 8).toUpperCase()
    });

    // 4. Send Response
    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        rewardPoints: user.rewardPoints || 0,
        referralCode: user.referralCode,
        token: generateToken(user._id, user.role), // Pass role to token generator
        success: true
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }

  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Auth user & get token (Login)
// @route   POST /api/auth/login
exports.authUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ email });

    // 2. Check password
    // NOTE: This assumes your User model has a method named 'matchPassword' (using bcrypt)
    if (user && (await user.matchPassword(password))) {

      // 3. Send Response
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role, // Frontend uses this to redirect to Admin Dashboard
        rewardPoints: user.rewardPoints || 0,
        referralCode: user.referralCode,
        token: generateToken(user._id, user.role),
        success: true
      });

    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: 'Server Error' });
  }
};
import express from "express";
import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import multer from "multer";
import * as path from "path";
import cors from "cors";
import fs from "fs";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const port = 5000;
const app = express();

// CORS Configuration - Allow both local and deployed frontend
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://snazo-frontend.vercel.app'
];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    credentials: true,
    exposedHeaders: ['X-Debug-User-Id']
}));

app.use(express.json());

// --- 1. DATABASE CONNECTION ---
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected Successfully"))
    .catch((err) => console.error("❌ MongoDB Connection Failed:", err));

// --- 2. MIDDLEWARE ---
const fetchUser = async (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).send({ errors: "Please authenticate" });
    try {
        const tokenString = token.replace("Bearer ", "");
        const data = jwt.verify(tokenString, 'secret_ecom');
        req.user = data.user;
        next();
    } catch (error) {
        res.status(401).send({ errors: "Invalid Token" });
    }
}

// --- 3. IMAGE STORAGE ---
const uploadDir = './upload/images';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => cb(null, `${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`)
})
const upload = multer({ storage: storage });

app.use('/images', express.static('upload/images'));
app.post("/api/upload", upload.single('product'), (req, res) => {
    const baseURL = process.env.BACKEND_URL || `https://snazo-backend-z0hx.onrender.com`;
    res.json({ success: 1, image_url: `${baseURL}/images/${req.file.filename}` })
})

// --- 4. MODELS ---
const User = mongoose.model('User', {
    name: String,
    email: { type: String, unique: true },
    password: String,
    cartData: Object,
    date: { type: Date, default: Date.now },
    role: { type: String, default: 'user' },
    rewardPoints: { type: Number, default: 0 },
    referralCode: { type: String, unique: true }
});

const Product = mongoose.model("Product", {
    id: { type: Number, required: true, index: true, unique: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    category: { type: String, required: true, index: true },
    new_price: { type: Number, required: true },
    old_price: { type: Number, required: true },
    description: { type: String, default: "" },
    rating: { type: Number, default: 4 },
    isBestSeller: { type: Boolean, default: false },
    date: { type: Date, default: Date.now },
    available: { type: Boolean, default: true },
    weight: { type: String, default: "450 g" }, // Updated Default
});

const Order = mongoose.model('Order', {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    items: [],
    totalAmount: Number,
    details: Object,
    paymentMethod: String,
    status: { type: String, default: 'Pending' },
    date: { type: Date, default: Date.now },
    promoCode: { type: String, default: null },
    discountAmount: { type: Number, default: 0 }
});

// NEW MODELS FOR ADMIN PANEL
const Pincode = mongoose.model('Pincode', {
    code: { type: String, required: true },
    area: { type: String }
});

const Promo = mongoose.model('Promo', {
    code: { type: String, required: true },
    discountValue: { type: Number, required: true },
    active: { type: Boolean, default: true }
});

const PartnerRequest = mongoose.model('PartnerRequest', {
    name: String,
    email: String,
    phone: String,
    businessName: String,
    businessType: String,
    city: String,
    message: String,
    date: { type: Date, default: Date.now }
});

// --- 5. API ROUTES (Prefixed with /api) ---

// --- Products ---
app.get('/api/products', async (req, res) => {
    // Only fetch essential fields for listing
    const products = await Product.find({ available: true }, 'id name image category new_price old_price rating weight isBestSeller');
    res.send(products);
});

// Frontend Compatibility Alias
app.get('/api/allproducts', async (req, res) => {
    const products = await Product.find({ available: true }, 'id name image category new_price old_price rating weight isBestSeller');
    res.send(products);
});

// --- Admin Product Actions ---
app.post('/api/addproduct', async (req, res) => {
    let products = await Product.find({});
    let id = products.length > 0 ? products[products.length - 1].id + 1 : 1;
    const product = new Product({
        id: id,
        name: req.body.name,
        image: req.body.image,
        category: req.body.category,
        new_price: req.body.new_price,
        old_price: req.body.old_price,
        description: req.body.description,
        rating: req.body.rating,
        weight: req.body.weight, // Added to save quantity
        isBestSeller: req.body.isBestSeller
    });
    await product.save();
    res.json({ success: true, name: req.body.name });
});

app.post('/api/editproduct', async (req, res) => {
    try {
        // Find by numeric ID
        await Product.findOneAndUpdate({ id: req.body.id }, req.body);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: "Update failed" });
    }
});

app.post('/api/removeproduct', async (req, res) => {
    await Product.findOneAndDelete({ id: req.body.id });
    res.json({ success: true });
});

// --- Orders ---
app.post('/api/orders', fetchUser, async (req, res) => {
    try {
        console.log("Placing Order for User:", req.user.id);
        const order = new Order({
            user: req.user.id,
            items: req.body.items,
            totalAmount: req.body.totalAmount,
            details: req.body.details,
            paymentMethod: req.body.paymentMethod,
            status: 'Pending',
            promoCode: req.body.promoCode || null,
            discountAmount: req.body.discountAmount || 0
        });
        await order.save();

        // Calculate and Update Reward Points (₹1 = 0.5 Points)
        const finalAmount = req.body.totalAmount;
        const pointsEarned = Math.floor(finalAmount * 0.5);

        console.log(`Order Placed: ${order._id} for amount ${finalAmount}. Points earned: ${pointsEarned} for user ${req.user.id}`);

        if (pointsEarned > 0) {
            const updatedUser = await User.findByIdAndUpdate(req.user.id, { $inc: { rewardPoints: pointsEarned } }, { new: true });
            console.log(`User ${req.user.id} now has ${updatedUser?.rewardPoints} points.`);
        }

        res.json({ success: true, orderId: order._id });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error placing order" });
    }
});

app.get('/api/orders', async (req, res) => { // Admin gets all orders
    try {
        const orders = await Order.find().populate('user', 'name email').sort({ date: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).send("Error Fetching Orders");
    }
});

app.get('/api/orders/myorders', fetchUser, async (req, res) => {
    try {
        // Fetch ALL orders to ensure we don't miss anything due to query casting
        const allOrders = await Order.find({}).sort({ date: -1 });

        // Filter in memory - robust comparison
        const userOrders = allOrders.filter(order => {
            const orderUserId = order.user ? order.user.toString() : '';
            const reqUserId = req.user.id ? req.user.id.toString() : '';
            return orderUserId === reqUserId;
        });

        console.log(`Found ${userOrders.length} matching orders from ${allOrders.length} total.`);

        // Return object with debug info to bypass header/CORS issues
        res.json({
            success: true,
            orders: userOrders,
            debugUserId: req.user.id
        });
    } catch (error) {
        console.error("Error fetching my orders:", error);
        res.status(500).send("Server Error");
    }
});

app.put('/api/orders/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        await Order.findByIdAndUpdate(req.params.id, { status: status });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating status" });
    }
});

app.delete('/api/orders/:id', async (req, res) => {
    try {
        await Order.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: "Order Deleted" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error Deleting Order" });
    }
});

// --- Pincodes & Promos ---
app.get('/api/pincodes', async (req, res) => {
    const pins = await Pincode.find({});
    res.json(pins);
});
app.post('/api/pincodes', async (req, res) => {
    const { code, area } = req.body;
    const pin = new Pincode({
        code: code.toString().trim(),
        area: area ? area.trim() : ''
    });
    await pin.save();
    res.json({ success: true });
});
app.delete('/api/pincodes/:id', async (req, res) => {
    await Pincode.findByIdAndDelete(req.params.id);
    res.json({ success: true });
});

// --- Promo Codes ---
app.get('/api/promos', async (req, res) => {
    const promos = await Promo.find({});
    res.json(promos);
});
app.post('/api/promos', async (req, res) => {
    // Ensure code is stored in uppercase for consistency
    const promoData = { ...req.body, code: req.body.code.toUpperCase() };
    const promo = new Promo(promoData);
    await promo.save();
    res.json({ success: true });
});
app.delete('/api/promos/:id', async (req, res) => {
    await Promo.findByIdAndDelete(req.params.id);
    res.json({ success: true });
});

// --- Partner Requests ---
app.post('/api/partners', async (req, res) => {
    const partner = new PartnerRequest(req.body);
    await partner.save();
    res.json({ success: true });
});

app.get('/api/partners', async (req, res) => {
    const partners = await PartnerRequest.find({}).sort({ date: -1 });
    res.json(partners);
});

app.delete('/api/partners/:id', async (req, res) => {
    await PartnerRequest.findByIdAndDelete(req.params.id);
    res.json({ success: true });
});

// Validate and Apply Promo
app.post('/api/promos/apply', async (req, res) => {
    try {
        const { code, cartTotal } = req.body;
        // Use regex for case-insensitive match
        const promo = await Promo.findOne({ code: { $regex: new RegExp(`^${code}$`, 'i') } });

        if (!promo) {
            return res.status(404).json({ success: false, message: "Invalid Promo Code" });
        }

        // Basic validation (you can expand this based on your Promo model fields)
        if (!promo.active) {
            return res.status(400).json({ success: false, message: "Promo Code is inactive" });
        }

        // Calculate Discount
        let discount = 0;
        if (promo.discountType === 'percent') {
            // Not implemented in simple model yet, assuming fixed for now based on current schema
            // But let's support what the schema says
        }

        // The current simple schema in server.js only has discountValue
        // Let's assume it is a fixed amount for simplicity as per existing schema
        discount = promo.discountValue;

        if (cartTotal < discount) {
            discount = cartTotal; // Cannot discount more than total
        }

        res.json({
            success: true,
            discountAmount: discount,
            promoCode: promo.code,
            newTotal: cartTotal - discount
        });

    } catch (error) {
        console.error("Promo Apply Error:", error);
        res.status(500).json({ success: false, message: "Error applying promo code" });
    }
});

// --- Admin Stats ---
app.get('/api/admin/stats', async (req, res) => {
    const products = await Product.countDocuments();
    const orders = await Order.countDocuments();
    const users = await User.countDocuments();
    const allOrders = await Order.find();
    const revenue = allOrders.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
    res.json({ products, orders, users, revenue });
});

// --- Auth ---
app.post('/api/auth/register', async (req, res) => {
    let check = await User.findOne({ email: req.body.email });
    if (check) return res.status(400).json({ success: false, errors: "Email already exists" });

    const user = new User({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        cartData: {},
        role: 'user',
        referralCode: Math.random().toString(36).substring(2, 8).toUpperCase()
    });

    await user.save();
    const token = jwt.sign({ user: { id: user.id, role: user.role } }, 'secret_ecom');
    res.json({ success: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role, rewardPoints: 0, referralCode: user.referralCode } });
});

app.post('/api/auth/login', async (req, res) => {
    let user = await User.findOne({ email: req.body.email });
    if (user) {
        const passCompare = req.body.password === user.password;
        if (passCompare) {
            const token = jwt.sign({ user: { id: user.id, role: user.role } }, 'secret_ecom');
            res.json({
                success: true,
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    rewardPoints: user.rewardPoints || 0,
                    referralCode: user.referralCode
                }
            });
        } else res.status(400).json({ success: false, errors: "Wrong Password" });
    } else res.status(400).json({ success: false, errors: "Wrong Email" });
});

app.get('/api/auth/profile', fetchUser, async (req, res) => {
    console.log(`Profile requested for user: ${req.user.id}`);
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });
        res.json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                rewardPoints: user.rewardPoints || 0,
                referralCode: user.referralCode
            }
        });
    } catch (e) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
});

// --- 6. SERVE FRONTEND ---
// Serve static files from the React app
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// The "catchall" handler: for any request that doesn't
// match one above, send back React's index.html file.
app.get('*', (req, res) => {
    // If it's an API route that reached here, it's a genuine 404
    if (req.path.startsWith('/api')) {
        return res.status(404).send({ message: "API route not found" });
    }
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

app.listen(port, (error) => {
    if (!error) console.log(`Server Running on Port ${port}`);
    else console.log("Error : " + error);
});

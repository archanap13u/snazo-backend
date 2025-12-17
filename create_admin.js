import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch((err) => console.error("❌ MongoDB Connection Failed:", err));

const User = mongoose.model('User', {
    name: String,
    email: { type: String, unique: true },
    password: String,
    cartData: Object,
    date: { type: Date, default: Date.now },
    role: { type: String, default: 'user' }
});

const createAdmin = async () => {
    try {
        const existingAdmin = await User.findOne({ email: "admin@snazo.com" });
        if (existingAdmin) {
            console.log("Admin already exists");
            console.log("Email: admin@snazo.com");
            console.log("Password: " + existingAdmin.password);
        } else {
            const admin = new User({
                name: "Admin",
                email: "admin@snazo.com",
                password: "admin123",
                cartData: {},
                role: "admin"
            });
            await admin.save();
            console.log("Admin created successfully");
            console.log("Email: admin@snazo.com");
            console.log("Password: admin123");
        }
    } catch (error) {
        console.error("Error creating admin:", error);
    } finally {
        mongoose.disconnect();
    }
};

createAdmin();

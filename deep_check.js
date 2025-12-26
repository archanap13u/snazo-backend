import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
    .then(() => console.log("Connected to DB"))
    .catch(err => console.log(err));

const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));

const run = async () => {
    try {
        const users = await User.find({});
        console.log("\n--- ALL USERS ---");
        for (const u of users) {
            const orderCount = await Order.countDocuments({ user: u._id });
            console.log(`Email: ${u.email} | Points: ${u.rewardPoints} | Orders: ${orderCount} | ID: ${u._id}`);
        }

        const recentOrders = await Order.find({}).sort({ date: -1 }).limit(3);
        console.log("\n--- RECENT ORDERS ---");
        recentOrders.forEach(o => {
            console.log(`Order: ${o._id} | UserID: ${o.user} | Amount: ${o.totalAmount} | Status: ${o.status}`);
        });

    } catch (e) {
        console.log(e);
    } finally {
        mongoose.disconnect();
    }
};

run();

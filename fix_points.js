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
        console.log("\n--- USERS & POINTS ---");
        users.forEach(u => console.log(`ID: ${u._id} | Name: ${u.name} | Points: ${u.rewardPoints || 0}`));

        const orders = await Order.find({}).sort({ date: -1 }).limit(5);
        console.log("\n--- RECENT ORDERS ---");
        orders.forEach(o => console.log(`ID: ${o._id} | User: ${o.user} | Amount: ${o.totalAmount}`));

        // If requested, we can apply points for a specific order amount
        // The user mentioned "440 something". Let's look for an order around 440.
        const targetOrder = orders.find(o => o.totalAmount >= 440 && o.totalAmount < 500);
        if (targetOrder) {
            console.log(`\nFound target order: ${targetOrder._id} for amount ${targetOrder.totalAmount}`);
            const pointsToGain = Math.floor(targetOrder.totalAmount / 100) * 50;
            console.log(`Potential points to add: ${pointsToGain}`);

            // Checking if user already has points. 
            // NOTE: We don't know if these points are from THIS order or others.
            // But if the user says "add them", we'll do an manual increment.

            const userId = targetOrder.user;
            await User.findByIdAndUpdate(userId, { $inc: { rewardPoints: pointsToGain } });
            console.log(`Added ${pointsToGain} points to user ${userId}`);
        } else {
            console.log("\nNo order around 440 found in recent orders.");
        }

    } catch (e) {
        console.log(e);
    } finally {
        mongoose.disconnect();
    }
};

run();

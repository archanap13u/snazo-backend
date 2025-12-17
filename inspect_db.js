import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
    .then(() => console.log("Connected to DB"))
    .catch(err => console.log(err));

const Order = mongoose.model('Order', new mongoose.Schema({ user: mongoose.Schema.Types.Mixed }, { strict: false }));
const User = mongoose.model('User', new mongoose.Schema({ name: String, email: String }, { strict: false }));

const run = async () => {
    try {
        const users = await User.find({});
        console.log("\n--- USERS ---");
        users.forEach(u => console.log(`ID: ${u._id} | Email: ${u.email} | Name: ${u.name}`));

        const orders = await Order.find({});
        console.log("\n--- ORDERS ---");
        orders.forEach(o => console.log(`ID: ${o._id} | UserRef: ${o.user} | Type: ${typeof o.user}`));

        if (orders.length > 0 && users.length > 0) {
            const matched = orders.filter(o => users.some(u => u._id.toString() === o.user.toString()));
            console.log(`\nMatched Orders: ${matched.length}`);
        }

    } catch (e) {
        console.log(e);
    } finally {
        mongoose.disconnect();
    }
};

run();

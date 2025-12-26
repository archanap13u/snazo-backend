import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
    .then(() => console.log("Connected to DB"))
    .catch(err => console.log(err));

const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));

const run = async () => {
    try {
        // Find the user who has some points (likely the only active user in dev)
        // Or specific by email if we know it.
        const user = await User.findOne({ rewardPoints: { $gt: 0 } });
        if (user) {
            console.log(`Found user ${user.name} with ${user.rewardPoints} points.`);
            // They have 200, should have 220 for a 440 order.
            await User.findByIdAndUpdate(user._id, { $inc: { rewardPoints: 20 } });
            console.log(`Topped up 20 points. New balance: ${user.rewardPoints + 20}`);
        } else {
            console.log("No user with points found to top up.");
        }
    } catch (e) {
        console.log(e);
    } finally {
        mongoose.disconnect();
    }
};

run();

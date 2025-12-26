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
        const users = await User.find({});
        console.log("\n--- ALL USERS ---");
        users.forEach(u => {
            console.log(`ID: ${u._id} | Name: ${u.name} | Email: ${u.email} | Points: ${u.rewardPoints}`);
        });
    } catch (e) {
        console.log(e);
    } finally {
        mongoose.disconnect();
    }
};

run();

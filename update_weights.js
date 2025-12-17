import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js'; // Ensure .js extension for local imports in ESM

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

console.log("Starting migration...");

mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log("✅ Database Connected for Migration");

        // Update all products that don't have a weight or have an empty weight
        const result = await Product.updateMany(
            { $or: [{ weight: { $exists: false } }, { weight: "" }, { weight: null }] },
            { $set: { weight: "1 kg" } }
        );

        console.log(`✅ Updated ${result.modifiedCount} products with default weight '1 kg'`);
        process.exit();
    })
    .catch(err => {
        console.error("❌ Error:", err);
        process.exit(1);
    });

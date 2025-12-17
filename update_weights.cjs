const mongoose = require('mongoose');
require('dotenv').config();

// Use relative path to local model. 
// Since we are in backend/, and Product.js is in backend/models/, this is correct.
const Product = require('./models/Product.js');

const MONGO_URI = process.env.MONGO_URI;

console.log("Starting migration (CommonJS mode)...");

if (!MONGO_URI) {
    console.error("❌ MONGO_URI is missing from .env");
    process.exit(1);
}

mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log("✅ Database Connected for Migration");

        // Update all products that don't have a weight or have an empty weight
        const result = await Product.updateMany(
            { $or: [{ weight: { $exists: false } }, { weight: "" }, { weight: null }] },
            { $set: { weight: "1 kg" } }
        );

        console.log(`✅ Updated ${result.modifiedCount} products with default weight '1 kg'`);

        // Also log the first product to verify
        const p = await Product.findOne();
        console.log("Sample Product Weight:", p.weight);

        process.exit();
    })
    .catch(err => {
        console.error("❌ Migration Error:", err);
        process.exit(1);
    });

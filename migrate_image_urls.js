import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch(err => console.error("❌ Connection failed:", err));

const Product = mongoose.model("Product", {
    id: { type: Number, required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    category: { type: String, required: true },
    new_price: { type: Number, required: true },
    old_price: { type: Number, required: true },
    description: { type: String, default: "" },
    rating: { type: Number, default: 4 },
    isBestSeller: { type: Boolean, default: false },
    date: { type: Date, default: Date.now },
    available: { type: Boolean, default: true },
    weight: { type: String, default: "450 g" },
});

async function updateImageURLs() {
    try {
        // Find all products with localhost URLs
        const products = await Product.find({
            image: { $regex: /localhost/ }
        });

        console.log(`Found ${products.length} products with localhost URLs`);

        for (const product of products) {
            const oldURL = product.image;
            // Replace localhost:5000 with production URL
            const newURL = oldURL.replace(
                /http:\/\/localhost:\d+/,
                'https://snazo-backend-z0hx.onrender.com'
            );

            await Product.findOneAndUpdate(
                { id: product.id },
                { image: newURL }
            );

            console.log(`Updated product ${product.id}: ${product.name}`);
            console.log(`  Old: ${oldURL}`);
            console.log(`  New: ${newURL}`);
        }

        console.log("\n✅ Migration Complete!");

        // Show a sample of updated products
        const sampleProducts = await Product.find().limit(3);
        console.log("\nSample products after migration:");
        sampleProducts.forEach(p => {
            console.log(`  - ${p.name}: ${p.image}`);
        });

        mongoose.connection.close();
    } catch (error) {
        console.error("Error during migration:", error);
        mongoose.connection.close();
    }
}

updateImageURLs();

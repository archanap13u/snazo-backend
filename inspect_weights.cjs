const mongoose = require('mongoose');
require('dotenv').config();
const Product = require('./models/Product.js'); // Ensure this matches typical require usage

const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log("Connected. Fetching products...");
        const products = await Product.find({});
        console.log(`Found ${products.length} products.`);
        products.forEach(p => {
            console.log(`- ${p.name}: Weight='${p.weight}'`);
        });
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });

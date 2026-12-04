require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./data/products.json");

const importProducts = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: process.env.MONGO_DB_NAME
        });

        console.log("Connected to MongoDB Atlas");

        try {
            await Product.collection.drop();
            console.log("Old products collection removed");
        } catch (error) {
            if (error.code === 26 || error.codeName === "NamespaceNotFound") {
                console.log("Old collection not found");
            } else {
                throw error;
            }
        }

        await Product.createCollection();
        await Product.syncIndexes();

        await Product.insertMany(products);

        console.log(`${products.length} products imported successfully`);

        await mongoose.connection.close();
        console.log("Database connection closed");

    } catch (error) {
        console.error("Import failed:", error.message);

        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
        }

        process.exit(1);
    }
};

importProducts();
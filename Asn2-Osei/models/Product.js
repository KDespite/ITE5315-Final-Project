
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    sku: {
        type: String,
        required: true,
        unique: true
    },
    category: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    currency: {
        type: String,
        required: true
    },
    stock: {
        type: Number,
        default: null
    },
    rating: {
        type: Number,
        default: null
    },
    tags: {
        type: [String],
        default: []
    },
    inStock: {
        type: Boolean,
        default: null
    },
    imageUrl: String,
    imageAlt: String,
    imageSource: String,
    imageCreditUrl: String,
    pricing: {
        amount: Number,
        currency: String
    },
    country: String,
    totalQuantitySold: Number,
    transactionCount: Number
}, {
    timestamps: true
});

module.exports = mongoose.model("Product", productSchema);

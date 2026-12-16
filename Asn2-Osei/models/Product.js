const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    id: {
        type: Number,
        required: true,
        unique: true,
        min: 1
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    sku: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    currency: {
        type: String,
        required: true,
        trim: true
    },

    stock: {
        type: Number,
        default: null,
        min: 0
    },

    rating: {
        type: Number,
        default: null,
        min: 0,
        max: 5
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
        amount: {
            type: Number,
            min: 0
        },
        currency: String
    },

    country: String,

    totalQuantitySold: {
        type: Number,
        min: 0
    },

    transactionCount: {
        type: Number,
        min: 0
    },

    // Optional owner: imported catalogue products remain unowned
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: false
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Product", productSchema);
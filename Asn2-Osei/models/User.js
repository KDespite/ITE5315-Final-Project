const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 50
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    // New password field for securely stored bcrypt hashes
    passwordHash: {
        type: String,
        select: false
    },

    // Legacy field to support existing registered accounts
    password: {
        type: String,
        select: false
    }

}, {
    timestamps: true
});

const User = mongoose.model("User", userSchema);

module.exports = User;
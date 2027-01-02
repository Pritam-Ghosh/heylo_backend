const mongoose = require("mongoose");
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "name is required"]
    },
    email: {
        type: String,
        required: [true, "name is required"],
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: function () {
            return !this.googleId
        },
        minLength: 4
    },
    confirmPassword: {
        type: String,
        required: function () {
            return !this.googleId;
        },
        select: false,
        validate: {
            validator: function (value) {
                return this.googleId || value === this.password;
            },
            message: "Passwords do not match"
        }
    },
    googleId: {
        type: String,
        default: null,
        sparse: true
    },
    profilePhoto: {
        type: String,
        default: ""
    },
    status: {
        type: String,
        default: "",
        trim: true,
        maxLength: 100
    },
    lastSeen: { 
        type: Date, 
        default: null 
    }

})

userSchema.pre("save", async function () {
    if (!this.isModified("password")) return
    this.password = await bcrypt.hash(this.password, 12)
    this.confirmPassword = undefined

})

const UserModel = mongoose.model("heyloUser", userSchema)

module.exports = {
    UserModel
}
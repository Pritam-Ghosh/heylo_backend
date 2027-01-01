const mongoose = require("mongoose");
const bcrypt = require('bcrypt');

const messageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "heyloUser",
        required: true
    },
    receiver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "heyloUser",
        required: true
    },
    message: {
        type: String,
        required: true,
        trim: true
    }

}, {
    timestamps: true
})



const MessageModel = mongoose.model("heyloMessage", messageSchema)

module.exports = {
    MessageModel
}
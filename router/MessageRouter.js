const express = require("express")
const { AuthMiddleware } = require("../middleware/AuthMiddlware")
const { handleGetMessages } = require("../controller/MessageController")



const MessageRouter = express.Router()

MessageRouter.get("/:userId", AuthMiddleware, handleGetMessages)

module.exports = { MessageRouter }
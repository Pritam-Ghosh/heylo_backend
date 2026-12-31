const { handleSignup, handleLogin, handleProfile, handleGetAllProfile,handleGoogleLogin } = require("../controller/AuthController")

const express = require("express")
const { AuthMiddleware } = require("../middleware/AuthMiddlware")

const AuthRouter = express.Router()

AuthRouter
    .post("/signup", handleSignup)
    .post("/login", handleLogin)
    .get("/profile",AuthMiddleware, handleProfile)
    .get("/allProfile",AuthMiddleware, handleGetAllProfile)
.post("/google-login", handleGoogleLogin);

module.exports = {
    AuthRouter
}
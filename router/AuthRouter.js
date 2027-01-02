const { handleSignup, handleLogin, handleProfile, handleGetAllProfile, handleGoogleLogin, handleUpdateName, handleUpdateStatus, handleLogout } = require("../controller/AuthController")

const express = require("express")
const { AuthMiddleware } = require("../middleware/AuthMiddlware")
const upload = require("../middleware/Upload")
const { handleUploadProfilePhoto } = require("../controller/AuthController")
const AuthRouter = express.Router()

AuthRouter
    .post("/signup", handleSignup)
    .post("/login", handleLogin)
    .get("/profile", AuthMiddleware, handleProfile)
    .get("/allUser", AuthMiddleware, handleGetAllProfile)
    .post("/google-login", handleGoogleLogin)
        .post("/logout", handleLogout)
    .post("/upload-profile-photo", AuthMiddleware, upload.single("profilePhoto"), handleUploadProfilePhoto)
    .patch("/updateName", AuthMiddleware, handleUpdateName)
    .patch("/updateStatus", AuthMiddleware, handleUpdateStatus)


module.exports = {
    AuthRouter
}
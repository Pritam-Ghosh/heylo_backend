const jwt = require('jsonwebtoken');
const util = require("util")
const promisify = util.promisify
const promisifyJWTSign = promisify(jwt.sign)
const promisifyJWTVerify = promisify(jwt.verify)

const AuthMiddleware = async (req, resp, next) => {
    try {
        if (!req.cookies || !req.cookies.userInfo) {
            return resp.status(200).json({
                message: "Please login first!",
            })
        }

        const authToken = req.cookies.userInfo
        const unclockToken = await promisifyJWTVerify(authToken, process.env.JWT_SECRET_KEY)
        req.userId = unclockToken.userId
        next()

    } catch (err) {
        return resp.status(401).json({
            status: "failure",
            message: "internal server error!"
        })
    }
}

module.exports = {
    AuthMiddleware
}
const { UserModel } = require("../model/UserModel")
const jwt = require('jsonwebtoken');
const util = require("util")
const promisify = util.promisify
const promisifyJWTSign = promisify(jwt.sign)
const promisifyJWTVerify = promisify(jwt.verify)
const bcrypt = require('bcrypt');
const { OAuth2Client } = require("google-auth-library");
const cloudinary = require("../config/Cloudinary")
console.log("Cloudinary uploader:", typeof cloudinary.uploader)
const streamifier = require("streamifier")
const authCookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "none"
}

const handleSignup = async (req, resp) => {
    try {
        const userObject = req.body
        const exitingEmail = await UserModel.findOne({ email: userObject.email })

        if (exitingEmail) {
            return resp.status(409).json({
                message: "email account already exists"
            })
        }

        const newUser = await UserModel.create(userObject)

        return resp.status(200).json({
            status: "success",
            message: "new user create successfully!",
            count: newUser.length,
            newUser: newUser
        })

    } catch (err) {
        return resp.status(200).json({
            status: "failure",
            message: "internal sever error",
            err: err.message
        })
    }
}

const handleLogin = async (req, resp) => {
    try {
        const { email, password } = req.body
        const user = await UserModel.findOne({ email: email })



        if (!user || !(await bcrypt.compare(password, user.password))) {
            return resp.status(400).json({
                status: "failure",
                message: "email or passowrd incorrect"
            })
        }


        // const user = await UserModel.findOne({ email: email })

        const authToken = await promisifyJWTSign({ userId: user._id }, process.env.JWT_SECRET_KEY)
resp.cookie("userInfo", authToken, {
    maxAge: 24 * 60 * 60 * 1000,
    ...authCookieOptions
})


        return resp.status(200).json({
            status: "success",
            message: "user login successfully!",
            user: user
        })

    } catch (err) {
        return resp.status(500).json({
            status: "failure",
            message: "internal sever error",
            err: err.message
        })
    }
}

const handleProfile = async (req, resp) => {
    try {
        const id = req.userId
        const user = await UserModel.findById(id)

        if (!user) {
            return resp.status(404).json({
                status: "failure",
                message: "user not found",

            });
        }
        return resp.status(200).json({
            status: "success",
            message: `my profile name: ${user.name}`,
            user:user

        });

    } catch (err) {
        return resp.status(500).json({
            status: "failure",
            message: "internal sever error",
            err: err.message
        })
    }
}

const handleGetAllProfile = async (req, resp) => {
    try {
        const userList = await UserModel.find()

        if (userList.length === 0) {
            return resp.status(404).json({
                status: "failure",
                message: "no user found",

            });
        }
        return resp.status(200).json({
            status: "success",
            message: `user list`,
            count: userList.length,
            userList: userList

        });

    } catch (err) {
        return resp.status(500).json({
            status: "failure",
            message: "internal sever error",
            err: err.message
        })
    }
}

const client = new OAuth2Client(process.env.CLIENT_ID);

const handleGoogleLogin = async (req, res) => {
    try {
        const { credential } = req.body;

        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.CLIENT_ID,
        });

        const { name, email, sub, picture, email_verified } = ticket.getPayload();

        if (!email_verified) {
            return res.status(401).json({
                status: "failure",
                message: "Google email is not verified"
            });
        }

        let user = await UserModel.findOne({ email });

        if (!user) {
            user = await UserModel.create({
                name,
                email,
                googleId: sub,
                profileImage: picture,
            });
        } else if (user.googleId && user.googleId !== sub) {
            return res.status(401).json({
                status: "failure",
                message: "Google account does not match"
            });
        } else if (!user.googleId) {
            return res.status(409).json({
                status: "failure",
                message: "Email already registered. Please login with your password."
            });
        }

        const authToken = await promisifyJWTSign(
            { userId: user._id },
            process.env.JWT_SECRET_KEY
        );

        res.cookie("userInfo", authToken, {
            maxAge: 1000 * 60 * 60 * 24,
            ...authCookieOptions
        });

        return res.status(200).json({
            status: "success",
            message: "Google login successful",
            user,
        });

    } catch (err) {
        console.log(err.message);

        return res.status(401).json({
            status: "failure",
            message: "Google authentication failed",
        });
    }
};

const handleUploadProfilePhoto = async (req, resp) => {
    try {
        if (!req.file) {
            return resp.status(400).json({
                status: "failure",
                message: "Please select a profile photo"
            })
        }

        const result = await new Promise((resolve, reject) => {
            streamifier.createReadStream(req.file.buffer)
                .pipe(cloudinary.uploader.upload_stream(
                    { folder: "heylo/profile" },
                    (error, result) => {
                        if (error) reject(error)
                        else resolve(result)
                    }
                ))
        })

        const user = await UserModel.findByIdAndUpdate(
            req.userId,
            { profilePhoto: result.secure_url },
            { new: true }
        )

        return resp.status(200).json({
            status: "success",
            message: "Profile photo uploaded successfully",
            user
        })

    } catch (err) {
        console.error("Cloudinary upload error:", err)

    return resp.status(500).json({
        status: "failure",
        message: err.message
    })
    }
}

// const handleGetProfileById = async (req, resp) => {
//     try {
//         const id = req.params
//         const user = await UserModel.findById(id)

//         if(!user){
//              return resp.status(404).json({
//                 status: "failure",
//                 message: "user not found",

//             });
//         }
//         return resp.status(200).json({
//             status: "success",
//             message: `my profile name: ${user.name}`,

//         });

//     } catch (err) {
//         return resp.status(500).json({
//             status: "failure",
//             message: "internal sever error",
//             err: err.message
//         })
//     }
// }

const handleUpdateName = async (req, resp) => {
    try {
        const name =  req.body.name 

        if (!name) {
            return resp.status(400).json({ 
                message: "name require"
             })
        }

        const user = await UserModel.findByIdAndUpdate(
            req.userId,
            { name },
            { new: true }
        ).select("-password")

        return resp.status(200).json({ user })
    } catch (err) {
        return resp.status(500).json({ message: err.message })
    }
}

const handleUpdateStatus = async (req, resp) => {
    try {
        const { status } = req.body

        if (typeof status !== "string" || status.trim().length > 100) {
            return resp.status(400).json({ message: "Status must be 100 characters or less" })
        }

        const user = await UserModel.findByIdAndUpdate(
            req.userId,
            { status: status.trim() },
            { new: true }
        ).select("-password")

        return resp.status(200).json({ user })
    } catch (err) {
        return resp.status(500).json({ message: err.message })
    }
}

const handleLogout = (req, resp) => {
    resp.clearCookie("userInfo", authCookieOptions)

    return resp.status(200).json({
        status: "success",
        message: "Logout successful"
    })
}


module.exports = {
    handleSignup,
    handleLogin,
    handleProfile,
    handleGetAllProfile,
    handleGoogleLogin,
    handleUploadProfilePhoto,
    handleUpdateName,
    handleUpdateStatus,
    handleLogout
    
}
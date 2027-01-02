const dotenv = require("dotenv")
dotenv.config()
const express = require("express")
const mongoose = require('mongoose');
const { createServer } = require('node:http');
const { Server } = require('socket.io');
const cors = require("cors");
const { AuthRouter } = require("./router/AuthRouter");
const cookieParser = require('cookie-parser');
const { MessageModel } = require("./model/MessageModel");
const { MessageRouter } = require("./router/MessageRouter");
const jwt = require("jsonwebtoken")
const { UserModel } = require("./model/UserModel")


const corsConfig = {
    origin: [
        "http://localhost:5173",
        "https://heylo-frontend-sable.vercel.app"
    ],
    credentials: true
}

const app = express()
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: [
            "http://localhost:5173",
            "https://heylo-frontend-sable.vercel.app"
        ],
        credentials: true
    }
})
app.use(express.json())
app.use(cors(corsConfig))
app.use(cookieParser())

const url = `mongodb+srv://${process.env.DB_NAME}:${process.env.DB_PASSWORD}@cluster0.woyjlpa.mongodb.net/`

mongoose.connect(url)
    .then(() => console.log('-----Connected!-----'));


const isUserId = (room) => /^[a-f0-9]{24}$/i.test(room)

io.of("/").adapter.on("create-room", (room) => {
    if (isUserId(room)) io.emit("presence", { userId: room, online: true, lastSeen: null })
})

io.of("/").adapter.on("delete-room", async (room) => {
    if (!isUserId(room)) return
    const lastSeen = new Date()
    io.emit("presence", { userId: room, online: false, lastSeen })
    try {
        await UserModel.findByIdAndUpdate(room, { lastSeen })
    } catch (err) {
        console.log("Last seen error:", err.message)
    }
})

io.engine.use(cookieParser())

io.use((socket, next) => {
    try {
        const token = socket.request.cookies?.userInfo
        const { userId } = jwt.verify(token, process.env.JWT_SECRET_KEY)
        socket.userId = userId
        next()
    } catch (err) {
        next(new Error("Unauthorized"))
    }
})


io.on('connection', (socket) => {
    // console.log('a user connected', socket.id);

    // socket.on("join-room", (userId) => {
    //     socket.join(userId)
    //     console.log("User joined room: ", userId)
    // })
    socket.join(socket.userId)
    console.log("User joined room:", socket.userId)

    socket.on("get-presence", async (userId, reply) => {
        if (!isUserId(userId) || typeof reply !== "function") return
        try {
            const user = await UserModel.findById(userId).select("lastSeen")
            const online = io.of("/").adapter.rooms.has(userId)
            reply({ userId, online, lastSeen: user?.lastSeen })
        } catch (err) {
            console.log("Presence error:", err.message)
        }
    })
    // socket.on("send-message", (data) => {
    //     io.to(data.receiverId).emit("receive-message", {
    //         senderId: data.senderId,
    //         message: data.message,
    //         time: new Date()
    //     })
    // })

    socket.on("send-message", async (data) => {
        try {
            const newMessage = await MessageModel.create({
                sender: data.senderId,
                receiver: data.receiverId,
                message: data.message
            })

            io.to(data.receiverId).emit("receive-message", {
                _id: newMessage._id,
                senderId: newMessage.sender,
                receiverId: newMessage.receiver,
                message: newMessage.message,
                time: newMessage.createdAt
            })

            io.to(data.senderId).emit("message-sent", {
                _id: newMessage._id,
                senderId: newMessage.sender,
                receiverId: newMessage.receiver,
                message: newMessage.message,
                time: newMessage.createdAt
            })

        } catch (err) {
            console.log("Message error:", err.message)
        }
    })
    socket.on("disconnect", () => {
        console.log("user disconnect", socket.id)
    })
});

app.use("/api/auth", AuthRouter)
app.use("/api/messages", MessageRouter)
const PORT = process.env.PORT || 5000
server.listen(PORT, () => {
    console.log(`-----localhost:${PORT}-----`)
})
const dotenv = require("dotenv")
dotenv.config()
const express = require("express")
const mongoose = require('mongoose');
const { createServer } = require('node:http');
const { Server } = require('socket.io');
const cors = require("cors");
const { AuthRouter } = require("./router/AuthRouter");
const cookieParser = require('cookie-parser')


const corsConfig = {
    origin: true,
    credentials: true
}

const app = express()
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: true,
        credentials: true
    }
});
app.use(express.json())
app.use(cors(corsConfig))
app.use(cookieParser())

const url = `mongodb+srv://${process.env.DB_NAME}:${process.env.DB_PASSWORD}@cluster0.woyjlpa.mongodb.net/`

mongoose.connect(url)
    .then(() => console.log('-----Connected!-----'));

io.on('connection', (socket) => {
    // console.log('a user connected', socket.id);

    socket.on("join-room", (userId) => {
        socket.join(userId)
        console.log("User joined room: ", userId)
    })

socket.on("send-message",(data)=>{
io.to(data.receiverId).emit("receive-message",{
    senderId: data.senderId,
    message: data.message,
    time: new Date()
})
})

    socket.on("disconnect",()=>{
        console.log("user disconnect",socket.id)
    })
});

app.use("/api/auth", AuthRouter)

const PORT = process.env.PORT || 5000
server.listen(PORT, () => {
    console.log(`-----localhost:${PORT}-----`)
})
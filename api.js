const dotenv = require("dotenv")
dotenv.config()
const express = require("express")
const mongoose = require('mongoose');
const cors = require("cors");
const { AuthRouter } = require("./router/AuthRouter");
const cookieParser = require('cookie-parser')

const corsConfig = {
    origin: true,
    credentials: true
}

const app = express()

app.use(express.json())
app.use(cors(corsConfig))
app.use(cookieParser())

const url = `mongodb+srv://${process.env.DB_NAME}:${process.env.DB_PASSWORD}@cluster0.woyjlpa.mongodb.net/`

mongoose.connect(url)
    .then(() => console.log('-----Connected!-----'));

app.use("/api/auth",AuthRouter)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
    console.log(`-----localhost:${PORT}-----`)
})
require("dotenv").config()
const crypto = require("crypto")

const {
    CLOUDINARY_CLOUD_NAME: cloud,
    CLOUDINARY_API_KEY: key,
    CLOUDINARY_API_SECRET: secret
} = process.env

async function test() {
    const timestamp = Math.floor(Date.now() / 1000)
    const signature = crypto.createHash("sha1")
        .update(`timestamp=${timestamp}${secret}`)
        .digest("hex")

    const form = new FormData()
    form.append("file", "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7")
    form.append("api_key", key)
    form.append("timestamp", String(timestamp))
    form.append("signature", signature)

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
        method: "POST",
        body: form
    })

    console.log("Status:", res.status)
    console.log("Reason:", res.headers.get("x-cld-error"))
    console.log("Body:", await res.text())
}

test()
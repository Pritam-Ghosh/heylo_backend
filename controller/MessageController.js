const { MessageModel } = require("../model/MessageModel")

const handleGetMessages = async (req, res) => {
    try {
        const currentUserId = req.userId
        const receiverId = req.params.userId

        const messages = await MessageModel.find({
            $or: [
                {
                    sender: currentUserId,
                    receiver: receiverId
                },
                {
                    sender: receiverId,
                    receiver: currentUserId
                }
            ]
        }).sort({ createdAt: 1 })

        res.status(200).json({
            success: true,
            messages
        })

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
}

module.exports = { handleGetMessages }
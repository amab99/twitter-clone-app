const Message = require("../models/message");
const Vote = require("../models/vote");

/**
 * Retrieves all messages with associated vote counts and user information.
 * @param {Object} req - The HTTP request object.
 * @param {Object} res - The HTTP response object.
 */
module.exports.getMessages = async (req, res) => {
  try {
    const messages = await Message.find({}).populate("userId", "username");

    const messagesWithVotes = await Promise.all(
      messages.map(async (message) => {
        const upVotes = await Vote.countDocuments({
          messageId: message._id,
          voteType: "up",
        });
        const downVotes = await Vote.countDocuments({
          messageId: message._id,
          voteType: "down",
        });

        return {
          ...message.toObject(),
          upVotes,
          downVotes,
        };
      })
    );

    res.send({
      success: true,
      messages: messagesWithVotes,
    });
  } catch (error) {
    res.statusCode = 500;
    res.send({ message: error.message });
  }
};

/**
 * Creates a new message and returns it with user information.
 * @param {Object} req - The HTTP request object.
 * @param {Object} res - The HTTP response object.
 */
module.exports.createMessage = async (req, res) => {
  if (!req.body.content) {
    res.statusCode = 400;
    res.send({
      name: "content",
      message: "The content is required",
    });
  } else {
    try {
      const { content } = req.body;
      const userId = req.user._id;
      const newMessage = new Message({ content, userId });
      await newMessage.save();

      const populatedMessage = await Message.findById(newMessage._id).populate(
        "userId",
        "username"
      );
      res.send({ success: true, message: populatedMessage });
    } catch (error) {
      res.statusCode = 500;
      res.send({ message: error.message });
    }
  }
};

/**
 * Updates an existing message if the user is authorized to edit it.
 * @param {Object} req - The HTTP request object.
 * @param {Object} res - The HTTP response object.
 */
module.exports.updateMessage = async (req, res) => {
  if (!req.body.content || !req.body.messageId) {
    res.statusCode = 400;
    res.send({
      name: "content, messageId",
      message: "The content and messageId are required",
    });
  } else {
    try {
      const { content, messageId } = req.body;
      const userId = req.user._id;

      const message = await Message.findById(messageId).populate(
        "userId",
        "username"
      );

      if (!message) {
        return res
          .status(404)
          .send({ success: false, message: "Message not found" });
      }

      if (message.userId._id.toString() !== userId.toString()) {
        return res.status(403).send({
          success: false,
          message: "You are not authorized to update this message",
        });
      }

      message.content = content;
      await message.save();

      const upVotes = await Vote.countDocuments({
        messageId: message._id,
        voteType: "up",
      });
      const downVotes = await Vote.countDocuments({
        messageId: message._id,
        voteType: "down",
      });

      const messageWithVotes = {
        ...message.toObject(),
        upVotes,
        downVotes,
      };

      res.status(200).send({ success: true, message: messageWithVotes });
    } catch (error) {
      res.statusCode = 500;
      res.send({ message: error.message });
    }
  }
};

/**
 * Deletes a message if the user is authorized to delete it.
 * @param {Object} req - The HTTP request object.
 * @param {Object} res - The HTTP response object.
 */
module.exports.deleteMessage = async (req, res) => {
  if (!req.body.messageId) {
    res.statusCode = 400;
    res.send({
      name: "messageId",
      message: "The messageId is required",
    });
  } else {
    try {
      const { messageId } = req.body;
      const userId = req.user._id;
      const message = await Message.findById(messageId);
      if (!message) {
        res.statusCode = 404;
        res.send({ message: "Message not found" });
      }

      if (message.userId.toString() !== userId.toString()) {
        res.statusCode = 403;
        res.send({ message: "You are not authorized to delete this message" });
      }

      await Message.findByIdAndDelete(messageId);
      res.send({ message: "Message deleted successfully" });
    } catch (error) {
      res.statusCode = 500;
      res.send({ message: error.message });
    }
  }
};

/**
 * Searches for messages based on content or user.
 * @param {Object} req - The HTTP request object.
 * @param {Object} res - The HTTP response object.
 */
module.exports.searchMessages = async (req, res) => {
  if (!req.query.query || !req.query.type) {
    res.statusCode = 400;
    res.send({
      name: "query, type",
      message: "The query and type are required",
    });
  } else {
    try {
      const { query, type } = req.query;

      let messages;
      if (type === "user") {
        messages = await Message.find({}).populate({
          path: "userId",
          match: { username: { $regex: query, $options: "i" } },
        });
        messages = messages.filter((msg) => msg.userId); // Remove non-matching messages
      } else {
        messages = await Message.find({
          content: { $regex: query, $options: "i" },
        }).populate("userId", "username");
      }

      // Fetch vote counts for each message
      const messagesWithVotes = await Promise.all(
        messages.map(async (message) => {
          const upVotes = await Vote.countDocuments({
            messageId: message._id,
            voteType: "up",
          });
          const downVotes = await Vote.countDocuments({
            messageId: message._id,
            voteType: "down",
          });

          return {
            ...message.toObject(),
            upVotes,
            downVotes,
          };
        })
      );

      res.send({ success: true, messages: messagesWithVotes });
    } catch (error) {
      res.statusCode = 500;
      res.send({ message: error.message });
    }
  }
};
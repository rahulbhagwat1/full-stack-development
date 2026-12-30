import Message from "../model/messageSchema.js";
import Chat from "../model/chatSchema.js";
import mongoose from "mongoose";
import {redisClient} from "../config/redis.js"
import { geminiResponse } from "../services/geminiService.js";
import { buildMsgForAi } from "../utils/chatContent.js";
import {  addUserTokenUsage } from "../utils/userUsage.js";
import {addChatTokenUsage } from "../utils/tokenUsage.js"
import { updateSummaryIfNeeded } from "../services/summaryServices.js";

export const getMessage= async(req,res)=>{

    try{ 
        const {chatId} =req.params;

        const chat = await Chat.findOne({
            _id : chatId,
            userId:req.user._id
        })
        
        if(!chat){
            return res.status(404).json({
                message:"not found"
            });
        }
        
        const messages = await Message.find({
            chatId
        }).sort({createdAt:1});

        res.status(200).json({
            message:"your all messages are.......",
            msg:messages
        })


    }
    catch(err){
        console.log(err);
        res.status(500).json({
            message:"internal server error"
        });
    }
}

export const sendMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { content, model } = req.body;

    // 1. Validate message content
    if (!content || content.trim() === "") {
      return res.status(400).json({
        message: "Message content is required"
      });
    }

    let chat;


    // 2. Existing chat case
    if (chatId) {
      // Check valid MongoDB ObjectId
        if (!mongoose.Types.ObjectId.isValid(chatId)) {
            return res.status(400).json({
            message: "Invalid chat id"
            });
        }

        chat = await Chat.findOne({
            _id: chatId,
            userId: req.user._id
        });

        if (!chat) {
            return res.status(404).json({
            message: "Chat not found"
        });
      }
    }
    else {
      if (!model) {
        return res.status(400).json({
          message: "Model is required for new chat"
        });
      }

      chat = await Chat.create({
        userId: req.user._id,
        model,
        topic: content.trim().slice(0, 40)
      });
    }

    // our new logic

    const oldMessage =  await Message.find({
      chatId: chat._id
    })
      .sort({createdAt : 1})
      .skip(chat.summarizedTillMessageNumber)


    const message = await buildMsgForAi({
      chat,
      oldMessage,
      currentMessage : content.trim()
    })
    const {aiReply,usage} = await geminiResponse({model,message});

        // 4. Save user message
    const userMessage = await Message.create({
      chatId: chat._id,
      userId: req.user._id,
      role : "user",
      content: content.trim()
    });


    // 6. Save assistant message
    const assistantMessage = await Message.create({
      chatId: chat._id,
      userId: req.user._id,
      role: "assistant",
      content: aiReply
    });

    await updateSummaryIfNeeded(chat._id);
    // 7. Update chat metadata
    chat.messageCount += 2;

    // If topic is still default, update it from first message
    if (chat.topic === "New Chat") {
      chat.topic = content.trim().slice(0, 40);
    }

    
    await addChatTokenUsage(chat, usage);
    await addUserTokenUsage(req.user, usage.totalTokens);

    const tokenUsed = await redisClient.incrBy(
      req.tokenUsageKey,
      usage.totalTokens
    );

    if(tokenUsed=== usage.totalTokens){
      await redisClient.expire(req.tokenUsageKey,
        Number(process.env.TOKEN_WINDOW_SECOND)
      );
    }

    await chat.save();

    // 8. Send response
    return res.status(201).json({
      message: "Message sent successfully",
      chatId: chat._id,
      reply: aiReply,
      usage,
      tokenUsed,
      tokenLimit: Number(process.env.TOKEN_LIMIT),
      userMessage,
      assistantMessage
    });
       

  } 
  catch (err) {
    console.log(err)
    res.status(500).json({
      message: "Internal server error"
    });
  }
}; 
import User from "../model/userSchema.js";
import Chat from "../model/chatSchema.js";
import Message from "../model/messageSchema.js";
import { CreateToken,cookieOption } from "../utils/createToken.js";
import bcrypt from "bcrypt";
import { signUpSchema ,loginSchema } from "../validator/userValidator.js";
import { redisClient } from "../config/redis.js";

    


export const signup= async(req,res)=>{
    try{

        const validateUser = signUpSchema.safeParse(req.body);
        if(!validateUser.success){
            return res.status(400).json({
                message : validateUser.error.issues[0].message
            });
        }

        const {name,age,email,password} = validateUser.data;

        const user = await User.findOne({email});
        if(user){
            return res.status(409).json({
                message:"email already exists"
            })
        }

        const hashpassword =await bcrypt.hash(password,12);

        const userCreated= await User.create({
            name,
            age,
            email,
            password:hashpassword
        });

        const token = CreateToken(userCreated._id,userCreated.email);
        res.cookie("token",token,cookieOption);

        res.status(201).json({
            message:"User created Succsfully",
            name,
            age,
            email
        });
    }
    catch(err){
        console.log(err);
        res.status(500).json({
            message:"internal server error"
        })
    }
}

export const login= async(req,res)=>{
    try{

        const validateUser = loginSchema.safeParse(req.body);
        if(!validateUser.success){
            return res.status(400).json({
                message : validateUser.error.issues[0].message
            });
        }

        const {email,password} = validateUser.data;

        const existingUser = await User.findOne({email});

        if(!existingUser || existingUser.isDeleted){
            return res.status(401).json("invalid credentials");
        }

        const isMatch = await bcrypt.compare(password,existingUser.password);

        if(!isMatch){
            return res.status(401).json("invalid credentials");       
        }

        const token = CreateToken(existingUser._id,existingUser.email);
        res.cookie("token",token,cookieOption);

        res.status(201).json({
            message:"Login Succesfully",
            name:existingUser.name,
            age:existingUser.age,
            email:existingUser.email,
            usage:existingUser.usage
        }); 
    
    }
    catch(err){
        console.log(err);
        res.status(500).json({
            message:"internal server error"
        });
    }

}

export const logout= async(req,res)=>{
    try{

        const token = req.token;
        const payload = req.tokenPayload;

        const currentTime = Math.floor(Date.now()/1000);
        const remainingTime = payload.exp - currentTime ; 

        if(remainingTime>0){
            await redisClient.set(
                `blocklist:${token}`,
                "blocked",
                {
                    EX:remainingTime
                }
            )
        }

        res.clearCookie("token",{
            httpOnly:true,
            secure:false
        });

        res.status(200).json({
            message:"logged out succesfully"
        });
    }
    catch(error){
        console.log(error);
        res.status(500).json({
            message: "Internal Server error(logout)"
        })
    }
}

export const profile= async(req,res)=>{
    try{
        res.status(200).json({
            name:req.user.name,
            age: req.user.age,
            usage: req.user.usage,
            email: req.user.email
        })


    }
    catch(err){

        console.log(err);
        res.status(500).json({
            message: "Internal Server error"
        })
    }
}

export const Delete = async (req,res)=>{
    try{
        
        // find all the chatID which belong to user

        // Delete all the messages which belongs to the chatID: Messages Delete
        // Delete all the chatID which belong to this user: Delete wo ChatID; user belong
        // Delete user Profile: is user By its ID
    const userId = req.user._id;


    await Message.deleteMany({
      userId
    });

    await Chat.deleteMany({
      userId
    });

    await User.deleteOne({
      _id: userId
    });

    res.clearCookie("token", {
      httpOnly: true,
      secure: false,
    });

    res.status(200).json({
      message: "Account deleted successfully"
    });
    }
    catch(err){
        res.status(500).json({
            messages: "Internal Server Error"
        })
    }
}
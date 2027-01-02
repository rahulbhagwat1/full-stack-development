import jwt from "jsonwebtoken";
import { redisClient } from "../config/redis.js";


const authUserMiddleware = async(req,res,next)=>{
    try{

        const {token}=req.cookies;
        
        if(!token){
            return res.status(400).json({
                message:"you need to login first"
            });
        }
        const payload = jwt.verify(token,process.env.TOKEN_KEY);

        const blockedToken = await redisClient.get(
            `blocklist:${token}`
        );

        if(blockedToken){
            return res.status(401).json({
                message:"you need to login first(token blocked after logout)"
            })
        }

        req.userId = payload.id;
        req.token = token;
        req.tokenPayload = payload;

        next();
    }
    catch(err){
        console.log(err);
        return res.status(404).json({
            message:"internal server error"
        })
    }
}

export default authUserMiddleware;
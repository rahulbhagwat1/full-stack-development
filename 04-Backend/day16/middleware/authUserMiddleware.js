import jwt from "jsonwebtoken";
import User from "../model/userSchema.js";


const authUserMiddleware = async(req,res,next)=>{
    try{

        const {token}=req.cookies;
        
        if(!token){
            return res.status(400).json({
                message:"you need to login first"
            });
        }
        const payload = jwt.verify(token,process.env.TOKEN_KEY);

        const existingUser = await User.findById(payload.id);
        if(!existingUser){
            return res.status(404).json({
                message:"invalid Credentials or please login"
            })
        }
        req.user = existingUser;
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
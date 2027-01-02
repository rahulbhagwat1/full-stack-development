import User from "../model/userSchema.js";

const loadUserMiddleware = async (req , res , next)=>{
    try{
        const existingUser = await User.findById(req.userId);

        if(!existingUser){
            return res.staus(404).json({
                message:"user does not exists"
            });
        }

        req.user = existingUser;

        next();
    }
    catch(error){
        console.log("load user error:",error);
        return res.status(404).json({
            message:"internal server error"
        })
    }
}

export default loadUserMiddleware;
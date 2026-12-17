import jwt from "jsonwebtoken";

export const CreateToken = (id,email)=>{
    if(process.env.TOKEN_KEY){
        const token = jwt.sign({id,email},process.env.TOKEN_KEY,{expiresIn:"1h"});
        return token;
    }
    else{ 
        throw new Error("JWT Secret key is Missing");
    }
}

export const cookieOption={
    httpOnly:true,
    secure:false,
    maxAge:60*60*1000
}
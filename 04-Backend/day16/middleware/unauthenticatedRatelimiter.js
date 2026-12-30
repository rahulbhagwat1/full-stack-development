import { redisClient } from "../config/redis.js";

const unauthenticatedRateLimiter = async (req ,res , next) =>{
    try{
        const key = `rate_limit :ip:${req.ip}`;

        const limit = await redisClient.incr(key);

        if(limit===1){
            await redisClient.expire(key,60);
        }
        else{
            if(limit>10){

                const remainingTime = await redisClient.ttl(key);
                return res.status(400).json({
                    message:`kindly retry after ${remainingTime} `
                })
            }
        }
        next();
    }
    catch(error){
        console.log("unauthenticated rate limiter Error :",error);
        next();
    }
}

export default unauthenticatedRateLimiter;
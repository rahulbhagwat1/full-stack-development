import { redisClient } from "../config/redis.js";

const rateLimiter = async (req ,res , next) =>{
    try{

        const userId = req.userId ;

        const key = `rate_limit:id:${userId}`;

        const limit = await redisClient.incr(key);

        if(limit===1){
            await redisClient.expire(key,60);
        }
        else{
            if(limit>20){

                const remainingTime = await redisClient.ttl(key);
                return res.status(400).json({
                    message:`kindly retry after ${remainingTime} `
                })
            }
        }
        next();
    }
    catch(error){
        console.log("rate limiter Error :",error);
        next();
    }
}

export default rateLimiter;
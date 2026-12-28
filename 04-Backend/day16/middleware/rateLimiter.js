import { redisClient } from "../config/redis";

const rateLimiter = async (req ,res , next) =>{
    try{
        const key = `rate_limit :ip:${userId}`;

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
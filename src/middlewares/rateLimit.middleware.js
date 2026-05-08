const rateLimit = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const redisClient = require("../database/config/redis");

const limiter = rateLimit({
    store: new RedisStore({
        sendCommand: (...args) => redisClient.sendCommand(args),
    }),
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 10, // 10 requests allowed
    message: {
        success: false,
        message: "Too many requests, please try again later",
    },
});

module.exports = limiter;
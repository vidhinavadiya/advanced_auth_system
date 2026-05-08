const UserService = require('../services/user.service');
const redisClient = require("../database/config/redis");

class UserController {
    constructor() {
        this.userService = new UserService();
    };

    //register user
    register = async ( req, res ) => {
        try {
            const user = await this.userService.register(req.body);
            res.status(201).json({
                success: true,
                message: 'user registered successfully',
                data: user
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        };
    };

    //login user
    login = async ( req, res ) => {
        try {
            const data = await this.userService.login(
                req.body,
                req.headers["user-Agent"],
                req.ip
            );
            res.status(200).json({
                success: true,
                message: data.isSuspicious
                        ? "Login successful (New Device Detected)"
                        : "Login successful",
                user: data
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        };
    };

    //detect suspicious
    detectSuspicious = async (req, res) => {
        const userAgent = req.headers["user-agent"];
        const ip = req.ip;

        res.json({
            userAgent,
            ip,
            message: "Check manually for now",
        });
    };

    //get profile (redis use)
    getProfile = async (req, res) => {
        try {
            const userId = req.user.id;
            // check cache
            const cachedData = await redisClient.get(`user:${userId}`);
            if (cachedData) {
                return res.status(200).json({
                    success: true,
                    source: "cache",
                    data: JSON.parse(cachedData)
                });
            }
            // DB call
            const user = await this.userService.getUserById(userId);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }
            // cache set 10 min - expiry time   - Agar user profile DB se fetch hua, toh Redis me 10 minute ke liye store hoga.
            // 10 Minute baad kya hoga? Auto delete ho jayega. Fir next request me DB call hoga.
            await redisClient.setEx(
                `user:${userId}`,  //user key
                600, //(600 sec = 10 min)
                JSON.stringify(user) //User object ko string bana ke Redis me store karta hai.
            );
            //delete data
            // await redisClient.del(`user:${userId}`);  //Redis cache delete karo.
            return res.status(200).json({
                success: true,
                source: "database",
                message: "Profile fetched",
                data: user
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    };

    //refreshtoken
    refreshToken = async ( req, res ) => {
        try {
            const { refreshToken } = req.body;
            const data = await this.userService.refreshToken(refreshToken);
            res.status(200).json({
                success: true,
                ...data
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        };
    };

    //logout
    logout = async (req, res) => {
        try {
            const refreshToken = req.body?.refreshToken;
            if (!refreshToken) {
                return res.status(400).json({
                    success: false,
                    message: 'refreshtoken required'
                });
            };
            await this.userService.logout(req.user.id, refreshToken);
            res.status(200).json({
                success: true,
                message: "Logged out successfully",
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    };

    //logout all device
    logoutAllDevices = async (req, res) => {
        try {
            await this.userService.logoutAllDevices(req.user.id);
            res.status(200).json({
                success: true,
                message: "Logged out from all devices",
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    };

    //send otp
    sendOTP = async (req, res) => {
        try {
            const data = await this.userService.sendOTP(
                req.body.email
            );
            res.status(200).json({
                success: true,
                ...data
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    };

    //verifyotp reset
    resetPassword = async (req, res) => {
        try {
            const data = await this.userService.verifyOTPAndResetPassword(
                req.body
            );
            res.status(200).json({
                success: true,
                ...data
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    };
};

module.exports = UserController;
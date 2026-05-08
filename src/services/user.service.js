const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserRepository = require('../repositories/user.repository');
const DeviceRepository = require('../repositories/device.repository');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt.utils');
const { sendOTPEmail } = require('../utils/email.utils');

class UserService {
    constructor() {
        this.userRepository = new UserRepository();
        this.deviceRepository = new DeviceRepository();
    };

    //register user
    register = async (userData) => {
        const { username, email, password, role } = userData;
        //check user exists
        const existingUser = await this.userRepository.findByEmail(email);
        if (existingUser) {
            throw new Error("email already existing");
        }
        //hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        //create user
        const user = await this.userRepository.createUser({
            username,
            email,
            password: hashedPassword,
            role
        });
        return user;
    };

    //login user
    login = async (data, userAgent, ip) => {
        const { email, password } = data;
        const user = await this.userRepository.findByEmail(email);
        if (!user) {
            throw new Error("user not found");
        } 
        //check lock
        if (user.islocked) {
            throw new Error("account is locked");
        }
        //check device
        let device = await this.deviceRepository.findDevice(user.id, userAgent);
        let isSuspicious = false;
        if (!device) {
            //new device
            isSuspicious = true;
            device = await this.deviceRepository.createDevice({
                userId: user.id,
                deviceName: 'unknown device',
                ipAddress: ip,
                userAgent: userAgent
            });
        }

        //password match
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            user.loginAttempts += 1;
            //lock after 5 attempts
            if (user.loginAttempts >= 5) {
                user.islocked = true;
            }
            await user.save();
            throw new Error("invalid credentials");
        }
        //reset attempts
        user.loginAttempts = 0;
        await user.save();
        //generate tokens
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);
        //store refresh token
        await this.userRepository.addRefreshToken(user, refreshToken);
        const updatedUser = await this.userRepository.findById(user.id);
        return { 
            accessToken,
            refreshToken,
            user: updatedUser,
            isSuspicious
        };
    };

    //get profile
    getUserById = async (id) => {
        return await this.userRepository.findById(id);
    };
    
    //refresh token
    refreshToken = async (token) => {
        if (!token) {
            throw new Error("refresh token required");
        }
        //verify refresh token
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const user = await this.userRepository.findById(decoded.id);
        if (!user || !user.refreshToken.includes(token)) {
            throw new Error("invalid refresh token");
        }
        //new access token
        const newAccessToken = generateAccessToken(user);
        return { 
            accessToken: newAccessToken
        };
    };

    //logout
    logout = async (userId, token) => {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new Error("user not found");
        }
        await this.userRepository.removeRefreshToken(user, token);
    };

    //logout all device
    logoutAllDevices = async (userId) => {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new Error("user not found");
        }
        await this.userRepository.clearAllTokens(user);
    };

    //send otp email
    sendOTP = async (email) => {
        const user = await this.userRepository.findByEmail(email);
        if (!user) {
            throw new Error("user not found");
        }
        //generate otp
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000); //5 min
        await user.save();
        await sendOTPEmail(email, otp);
        return { 
            message: 'otp send to email' 
        };
    };

    //verify otp
    verifyOTPAndResetPassword = async (data) => {
        const { email, otp, password } = data;
        const user = await this.userRepository.findByEmail(email);
        if (!user) {
            throw new Error("user not found");
        }
        if (user.otp !== otp) {
            throw new Error("invalid otp");
        }
        if (new Date() > user.otpExpiry) {
            throw new Error("otp expired");
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        user.password = hashedPassword;
        user.otp = null;
        user.otpExpiry = null;
        await user.save();
        return {
            message: 'password reset successfully'
        };
    };
};

module.exports = UserService;
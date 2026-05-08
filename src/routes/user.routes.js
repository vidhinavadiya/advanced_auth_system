const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const roleMiddleware = require('../middlewares/role.middleware');
const limiter = require('../middlewares/rateLimit.middleware');
const userController = new UserController();

//register api
router.post('/register', userController.register);
//logi api
router.post('/login', limiter, userController.login);
//get profile
router.get(
    '/profile',
    authMiddleware,
    userController.getProfile
);
//refreshtoken
router.post("/refresh-token", userController.refreshToken);
//logout
router.post("/logout", authMiddleware, userController.logout);
//logout all device
router.post("/logout-all", authMiddleware, userController.logoutAllDevices);
//detect suspicious
router.get("/detect-suspicious-login", authMiddleware, userController.detectSuspicious);
//send otp
router.post("/send-otp", userController.sendOTP);
//reset password
router.post("/reset-password", userController.resetPassword);

module.exports = router;
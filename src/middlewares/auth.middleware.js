const jwt = require('jsonwebtoken');
require('dotenv').config();

const authMiddleware = (req, res, next) => {
    try {
        const token = req.headers.authorization;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'no token provided'
            });
        };

        //bearer token 
        const splitToken = token.split(" ")[1];
        const decoded = jwt.verify(splitToken, process.env.JWT_SECRET);
        req.user = decoded; //{id, role}
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'invalid or expired token',
        });
    };
};

module.exports = authMiddleware;
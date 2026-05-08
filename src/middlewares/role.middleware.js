const roleMiddleware = (...allowRoles) => {
    return (req, res, next) =>{
        if (!allowRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'access denied'
            });
        };
        next();
    };
};

module.exports = roleMiddleware;
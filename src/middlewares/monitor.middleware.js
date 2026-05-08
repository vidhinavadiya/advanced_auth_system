const monitorMiddleware = (req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
        const duration = Date.now() - start;
        console.log("Monitoring Data:");
        console.log({
            method: req.method,
            url: req.originalUrl,
            status: res.statusCode,
            responseTime: duration + "ms",
            memoryUsage: process.memoryUsage().heapUsed / 1024 / 1024 + " MB",
        });
    });
    next();
};

module.exports = monitorMiddleware;
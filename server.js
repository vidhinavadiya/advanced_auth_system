const express = require('express');
require('dotenv').config();
require('./src/database/config/redis');
const loggerMiddleware = require("./src/middlewares/logger.middleware");
const monitorMiddleware = require("./src/middlewares/monitor.middleware");
const { connectDB } = require('./src/database/config/database');
const userRoutes = require('./src/routes/user.routes');

const app = express();

app.use(loggerMiddleware);
app.use(monitorMiddleware);

app.use(express.json());
app.use('/api/users', userRoutes);
//db connect
connectDB();

app.get("/", (req, res) => {
    res.send("auth system api runnning");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`server running on port ${PORT}`);
})
const { Device } = require('../database/models');

class DeviceRepository {

    async findDevice(userId, userAgent) {
        if (!userAgent) return null;

        return await Device.findOne({
            where: {
                userId,
                userAgent
            }
        });
    }

    async createDevice(data) {
        return await Device.create({
            ...data,
            isVerified: false
        });
    }
}

module.exports = DeviceRepository;
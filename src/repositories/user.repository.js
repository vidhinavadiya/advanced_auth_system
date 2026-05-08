const { User } = require('../database/models');

class UserRepository {

    //create user
    async createUser(data) {
        return await User.create(data);
    };

    //find by email
    async findByEmail(email) {
        return await User.findOne({
            where: { email }
        });
    };

    //refreshtoken
    async findById(id) {
        return await User.findByPk(id);
    };

    //add refreshtoken
    async addRefreshToken(user, token) {
        let tokens = Array.isArray(user.refreshToken)
            ? user.refreshToken
            : [];

        tokens.push(token);

        await User.update(
            { refreshToken: tokens },
            { where: { id: user.id } }
        );
    }

    //removerefreshtoken
    async removeRefreshToken(user, token) {
        let tokens = Array.isArray(user.refreshToken)
            ? user.refreshToken.filter(t => t !== token)
            : [];

        await User.update(
            { refreshToken: tokens },
            { where: { id: user.id } }
        );
    }

    //clearalltoken
    async clearAllTokens(user) {
        await User.update(
            { refreshToken: [] },
            { where: { id: user.id } }
        );
    }

    // //updaterefreshtoken
    // async updateRefreshToken(userId, token) {
    //     return await User.update({
    //         refreshToken: token
    //     }, {
    //         where: { id: userId }
    //     });
    // };
};

module.exports = UserRepository;
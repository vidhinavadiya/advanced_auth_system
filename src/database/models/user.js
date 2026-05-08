'use strict';
const {
  Model
} = require('sequelize');
const slugify = require('slugify');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  User.init({
      id: {
        allowNull: false,
        // autoIncrement: true,
        primaryKey: true,
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
      },
      username: {
        type: DataTypes.STRING,
        allowNull: false
      },
      slug: {
        type: DataTypes.STRING,
        unique: true
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false
      },
      role: {
        type: DataTypes.ENUM('admin','user','moderator'),
        defaultValue: 'user'
      },
      loginAttempts: {
        type: DataTypes.INTEGER,
        defaultValue: 0
      },
      islocked: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      refreshToken: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: []
      },
      otp: {
        type: DataTypes.STRING,
      },
      otpExpiry: {
        type: DataTypes.DATE,
      },
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true
  });

  //hook
    User.beforeCreate((user) => {
      user.slug = slugify(user.username, {
        lower: true
      }) + "-" + Date.now();
    });
  return User;
};
const { DataTypes, Model } = require('sequelize');

class User extends Model {
  static initModel(sequelize) {
    User.init({
      id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
      name: DataTypes.STRING,
      email: { type: DataTypes.STRING, unique: true, allowNull: false },
      password_hash: { type: DataTypes.STRING, allowNull: false },

      current_weight: { type: DataTypes.DECIMAL(6,2), defaultValue: 0 },
      weight_unit: { type: DataTypes.STRING, defaultValue: 'kg' },

    }, {
      sequelize,
      tableName: 'users',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    });
    return User;
  }
}

module.exports = User;
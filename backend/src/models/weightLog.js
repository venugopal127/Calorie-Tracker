// src/models/weightLog.js
const { DataTypes, Model } = require("sequelize");

class WeightLog extends Model {
  static initModel(sequelize) {
    WeightLog.init(
      {
        id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
        user_id: { type: DataTypes.BIGINT, allowNull: false },
        weight: { type: DataTypes.DECIMAL(6, 2), allowNull: false },
        date: { type: DataTypes.DATEONLY, allowNull: false },
      },
      {
        sequelize,
        tableName: "weight_logs",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
      }
    );
    return WeightLog;
  }
}

module.exports = WeightLog;
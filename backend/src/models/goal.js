const { DataTypes, Model } = require('sequelize');

class Goal extends Model {
  static initModel(sequelize) {
    Goal.init({
      id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
      user_id: { type: DataTypes.BIGINT, allowNull: false },
      daily_calorie_target: DataTypes.INTEGER,
      protein_target: DataTypes.INTEGER,
      carb_target: DataTypes.INTEGER,
      fat_target: DataTypes.INTEGER,
      weight_goal: DataTypes.DECIMAL(6,2)
    }, {
      sequelize,
      tableName: 'goals',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    });
    return Goal;
  }
}

module.exports = Goal;
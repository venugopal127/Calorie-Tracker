const { DataTypes, Model } = require('sequelize');

class FoodEntry extends Model {
  static initModel(sequelize) {
    FoodEntry.init({
      id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
      meal_id: { type: DataTypes.BIGINT, allowNull: false },
      user_id: { type: DataTypes.BIGINT, allowNull: false },
      food_name: DataTypes.STRING,
      quantity: DataTypes.STRING,
      calories: DataTypes.INTEGER,
      protein: DataTypes.DECIMAL(7,2),
      carbs: DataTypes.DECIMAL(7,2),
      fat: DataTypes.DECIMAL(7,2),
      micros: DataTypes.JSON
    }, {
      sequelize,
      tableName: 'food_entries',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at'
    });
    return FoodEntry;
  }
}

module.exports = FoodEntry;
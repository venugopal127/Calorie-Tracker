const { DataTypes, Model } = require("sequelize");

class Meal extends Model {
  static initModel(sequelize) {
    Meal.init({
      id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
      user_id: { type: DataTypes.BIGINT, allowNull: false },
      meal_type: {
        type: DataTypes.ENUM("Breakfast", "Lunch", "Dinner", "Snacks"),
        allowNull: false
      },
      date: { type: DataTypes.DATEONLY, allowNull: false }
    }, {
      sequelize,
      tableName: "meals",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at"
    });

    return Meal;
  }
}

module.exports = Meal;
const sequelize = require('../config/db');
const User = require('./user');
const Goal = require('./goal');
const Meal = require('./meal');
const FoodEntry = require('./foodEntry');

const WeightLog = require('./weightLog');
WeightLog.initModel(sequelize);
User.initModel(sequelize);
Goal.initModel(sequelize);
Meal.initModel(sequelize);
FoodEntry.initModel(sequelize);

// Associations
User.hasMany(Goal, { foreignKey: 'user_id' });
Goal.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Meal, { foreignKey: 'user_id' });
Meal.belongsTo(User, { foreignKey: 'user_id' });

Meal.hasMany(FoodEntry, { foreignKey: 'meal_id' });
FoodEntry.belongsTo(Meal, { foreignKey: 'meal_id' });

User.hasMany(FoodEntry, { foreignKey: 'user_id' });

module.exports = { sequelize, User, Goal, Meal, FoodEntry, WeightLog };
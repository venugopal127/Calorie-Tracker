require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/db');
const dashboardRoutes = require("./routes/dashboard");
const { User, Goal, Meal, FoodEntry } = require('./models');

const authRoutes = require('./routes/auth');
const goalRoutes = require('./routes/goals');
const mealRoutes = require('./routes/meals');
const foodRoutes = require('./routes/foodEntries');
const reportRoutes = require('./routes/reports');
const aiRoutes = require('./routes/ai');
const chatRoutes = require('./routes/chat');
const importRoutes = require("./routes/import");
const aiNutritionRoutes = require("./routes/aiNutrition");
const app = express();
app.use(express.json()); // ✅ parses JSON bodies
app.use(express.urlencoded({ extended: true })); // ✅ optional, parses form data

/* ✅ CORS MUST COME FIRST */
app.use(cors({
  origin: "https://calorie-tracker-6qbf.vercel.app",
  credentials: true
}));
app.use("/api/dashboard", dashboardRoutes);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/ai-nutrition", aiNutritionRoutes);
/* ✅ Then Routes */
app.use('/api/auth', authRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/meals', mealRoutes);
app.use('/api/food-entries', foodRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/import', importRoutes);

// Health
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4000;

sequelize.authenticate()
  .then(async () => {
    console.log('DB connected');
    await sequelize.sync();
    app.listen(PORT, () => console.log(`Server started on ${PORT}`));
  })
  .catch(e => {
    console.error('Unable to connect to DB', e);
    process.exit(1);
  });
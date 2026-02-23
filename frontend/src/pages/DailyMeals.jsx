import React, { useEffect, useState } from "react";
import api from "../api/api";

export default function DailyMeals() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper to fetch meals
  const fetchMeals = async (selectedDate) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/meals?date=${selectedDate}`);
      setMeals(data.meals || []);
    } catch (err) {
      console.error("Failed to load meals:", err);
      setMeals([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeals(date);
  }, [date]);

  // Day navigation
  const changeDay = (delta) => {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + delta);
    setDate(newDate.toISOString().split("T")[0]);
  };

  return (
    <div style={{ maxWidth: 700, margin: "auto", padding: 20, fontFamily: "Arial, sans-serif" }}>
      <h2>📅 Daily Meals</h2>

      {/* Date Navigation */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, alignItems: "center" }}>
        <button onClick={() => changeDay(-1)}>⬅️ Previous Day</button>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{ padding: 5 }}
        />
        <button onClick={() => changeDay(1)}>Next Day ➡️</button>
      </div>

      {loading ? (
        <p>Loading meals...</p>
      ) : meals.length === 0 ? (
        <p>No meals logged for this day.</p>
      ) : (
        <div>
          {meals.map((meal) => (
            <div key={meal.id} style={{ marginBottom: 25, border: "1px solid #ddd", borderRadius: 8, padding: 15, background: "#f9f9f9" }}>
              <h3>{meal.meal_type} 🍽️</h3>
              <p><strong>Date:</strong> {meal.date}</p>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#eee" }}>
                    <th style={{ border: "1px solid #ccc", padding: 5 }}>Food</th>
                    <th style={{ border: "1px solid #ccc", padding: 5 }}>Quantity</th>
                    <th style={{ border: "1px solid #ccc", padding: 5 }}>Calories</th>
                    <th style={{ border: "1px solid #ccc", padding: 5 }}>Protein</th>
                    <th style={{ border: "1px solid #ccc", padding: 5 }}>Carbs</th>
                    <th style={{ border: "1px solid #ccc", padding: 5 }}>Fat</th>
                  </tr>
                </thead>
                <tbody>
                  {meal.FoodEntries.map((entry) => (
                    <tr key={entry.id}>
                      <td style={{ border: "1px solid #ccc", padding: 5 }}>{entry.food_name}</td>
                      <td style={{ border: "1px solid #ccc", padding: 5 }}>{entry.quantity}</td>
                      <td style={{ border: "1px solid #ccc", padding: 5 }}>{entry.calories}</td>
                      <td style={{ border: "1px solid #ccc", padding: 5 }}>{entry.protein}</td>
                      <td style={{ border: "1px solid #ccc", padding: 5 }}>{entry.carbs}</td>
                      <td style={{ border: "1px solid #ccc", padding: 5 }}>{entry.fat}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
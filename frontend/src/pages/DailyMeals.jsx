import React, { useEffect, useState } from "react";
import api from "../api/api";

import { pageContainerTop, smallCard } from "../styles/layout";
import { primaryButton, input } from "../styles/forms";
import { title, table, tableCell } from "../styles/components";

export default function DailyMeals() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const changeDay = (delta) => {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + delta);
    setDate(newDate.toISOString().split("T")[0]);
  };

  return (
    <div style={pageContainerTop}>
      <div style={{ maxWidth: 900, margin: "auto" }}>
        <h2 style={title}>📅 Daily Meals</h2>

        {/* Date Navigation */}
        <div style={{ display: "flex", gap: 10, marginBottom: 20, alignItems: "center" }}>
          <button onClick={() => changeDay(-1)} style={primaryButton}>
            ⬅️ Previous
          </button>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ ...input, maxWidth: 200 }}
          />

          <button onClick={() => changeDay(1)} style={primaryButton}>
            Next ➡️
          </button>
        </div>

        {loading ? (
          <p>Loading meals...</p>
        ) : meals.length === 0 ? (
          <p>No meals logged for this day.</p>
        ) : (
          meals.map((meal) => (
            <div key={meal.id} style={{ ...smallCard, marginBottom: 25 }}>
              <h3>{meal.meal_type} 🍽️</h3>
              <p><strong>Date:</strong> {meal.date}</p>

              <table style={table}>
                <thead>
                  <tr style={{ background: "#eee" }}>
                    <th style={tableCell}>Food</th>
                    <th style={tableCell}>Quantity</th>
                    <th style={tableCell}>Calories</th>
                    <th style={tableCell}>Protein</th>
                    <th style={tableCell}>Carbs</th>
                    <th style={tableCell}>Fat</th>
                  </tr>
                </thead>
                <tbody>
                  {meal.FoodEntries.map((entry) => (
                    <tr key={entry.id}>
                      <td style={tableCell}>{entry.food_name}</td>
                      <td style={tableCell}>{entry.quantity}</td>
                      <td style={tableCell}>{entry.calories}</td>
                      <td style={tableCell}>{entry.protein}</td>
                      <td style={tableCell}>{entry.carbs}</td>
                      <td style={tableCell}>{entry.fat}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
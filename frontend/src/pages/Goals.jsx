import React, { useEffect, useState } from "react";
import api from "../api/api";

import { pageContainer, card, smallCard } from "../styles/layout";
import { input, gradientButton } from "../styles/forms";
import { title } from "../styles/components";

export default function Goals() {
  const [goal, setGoal] = useState({
    daily_calorie_target: "",
    protein_target: "",
    carb_target: "",
    fat_target: "",
    weight_goal: ""
  });

  const [currentGoal, setCurrentGoal] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadGoal = async () => {
      try {
        const { data } = await api.get("/goals");
        if (data) setCurrentGoal(data);
      } catch (err) {
        console.error("Failed to load goal:", err);
      }
    };
    loadGoal();
  }, []);

  const saveGoal = async () => {
    if (!goal.daily_calorie_target) {
      alert("Please enter a calorie goal");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post("/goals", {
        daily_calorie_target: Number(goal.daily_calorie_target),
        protein_target: Number(goal.protein_target) || 0,
        carb_target: Number(goal.carb_target) || 0,
        fat_target: Number(goal.fat_target) || 0,
        weight_goal: Number(goal.weight_goal) || 0
      });

      setCurrentGoal(data);

      setGoal({
        daily_calorie_target: "",
        protein_target: "",
        carb_target: "",
        fat_target: "",
        weight_goal: ""
      });

      alert("Goal saved successfully!");
    } catch (err) {
      console.error("Save error:", err);
      alert("Error saving goal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageContainer}>
      <div style={{ ...card, width: 500 }}>

        <h2 style={title}>
          🎯 Set Your Daily Nutrition & Weight Goals
        </h2>

        {/* Current Goals */}
        {currentGoal && (
          <div style={smallCard}>
            <h4 style={{ marginBottom: 10 }}>Current Goals</h4>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10
              }}
            >
              <GoalItem label="🔥 Calories" value={`${currentGoal.daily_calorie_target || 0} kcal`} />
              <GoalItem label="💪 Protein" value={`${currentGoal.protein_target || 0} g`} />
              <GoalItem label="🍞 Carbs" value={`${currentGoal.carb_target || 0} g`} />
              <GoalItem label="🥑 Fat" value={`${currentGoal.fat_target || 0} g`} />
              <GoalItem label="⚖️ Weight" value={`${currentGoal.weight_goal || 0} kg`} />
            </div>
          </div>
        )}

        {/* Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

          <input
            type="number"
            placeholder="Calorie goal (kcal)"
            value={goal.daily_calorie_target}
            onChange={(e) =>
              setGoal({ ...goal, daily_calorie_target: e.target.value })
            }
            style={input}
          />

          <input
            type="number"
            placeholder="Protein goal (g)"
            value={goal.protein_target}
            onChange={(e) =>
              setGoal({ ...goal, protein_target: e.target.value })
            }
            style={input}
          />

          <input
            type="number"
            placeholder="Carbs goal (g)"
            value={goal.carb_target}
            onChange={(e) =>
              setGoal({ ...goal, carb_target: e.target.value })
            }
            style={input}
          />

          <input
            type="number"
            placeholder="Fat goal (g)"
            value={goal.fat_target}
            onChange={(e) =>
              setGoal({ ...goal, fat_target: e.target.value })
            }
            style={input}
          />

          <input
            type="number"
            placeholder="Weight goal (kg)"
            value={goal.weight_goal}
            onChange={(e) =>
              setGoal({ ...goal, weight_goal: e.target.value })
            }
            style={input}
          />

          <button
            onClick={saveGoal}
            disabled={loading}
            style={gradientButton}
          >
            {loading ? "Saving..." : "Save Goals"}
          </button>

        </div>
      </div>
    </div>
  );
}

/* Small reusable goal display item */
function GoalItem({ label, value }) {
  return (
    <div
      style={{
        background: "white",
        padding: "8px 10px",
        borderRadius: 8,
        fontSize: 14,
        fontWeight: 500,
        boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
      }}
    >
      {label}: {value}
    </div>
  );
}
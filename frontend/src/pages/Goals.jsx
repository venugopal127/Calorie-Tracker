import React, { useEffect, useState } from "react";
import api from "../api/api";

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
    <div style={container}>
      <div style={card}>
        <h2 style={titleStyle}>
          🎯 Set Your Daily Nutrition & Weight Goals
        </h2>

        {currentGoal && (
          <div style={currentGoalCard}>
            <h4 style={{ marginBottom: 10 }}>Current Goals</h4>
            <div style={goalGrid}>
              <div style={goalItem}>
                🔥 {currentGoal.daily_calorie_target || 0} kcal
              </div>
              <div style={goalItem}>
                💪 {currentGoal.protein_target || 0} g Protein
              </div>
              <div style={goalItem}>
                🍞 {currentGoal.carb_target || 0} g Carbs
              </div>
              <div style={goalItem}>
                🥑 {currentGoal.fat_target || 0} g Fat
              </div>
              <div style={goalItem}>
                ⚖️ {currentGoal.weight_goal || 0} kg
              </div>
            </div>
          </div>
        )}

        <div style={formContainer}>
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

          <button onClick={saveGoal} disabled={loading} style={button}>
            {loading ? "Saving..." : "Save Goals"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===== Modern Goals UI ===== */

const container = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  background: "linear-gradient(135deg, #e3f2fd, #fce4ec)",
  padding: "30px"
};

const card = {
  width: "500px",
  background: "rgba(255, 255, 255, 0.95)",
  padding: "30px",
  borderRadius: "18px",
  boxShadow: "0 15px 40px rgba(0,0,0,0.15)",
  backdropFilter: "blur(8px)",
  display: "flex",
  flexDirection: "column",
  gap: "20px"
};

const titleStyle = {
  textAlign: "center",
  fontSize: "22px",
  fontWeight: "700",
  color: "#0d253c"
};

const currentGoalCard = {
  background: "#f8f9fa",
  padding: "15px",
  borderRadius: "12px",
  boxShadow: "0 5px 15px rgba(0,0,0,0.05)"
};

const goalGrid = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "10px"
};

const goalItem = {
  background: "white",
  padding: "8px 10px",
  borderRadius: "8px",
  fontSize: "14px",
  fontWeight: "500",
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
};

const formContainer = {
  display: "flex",
  flexDirection: "column",
  gap: "12px"
};

const input = {
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #ddd",
  fontSize: "14px",
  outline: "none"
};

const button = {
  marginTop: "10px",
  padding: "14px",
  borderRadius: "12px",
  border: "none",
  background: "linear-gradient(90deg, #0d253c, #1976d2)",
  color: "white",
  fontWeight: "bold",
  fontSize: "15px",
  cursor: "pointer",
  boxShadow: "0 5px 20px rgba(0,0,0,0.2)"
};
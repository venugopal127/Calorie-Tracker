import React, { useEffect, useState } from "react";
import api from "../api/api";

import { pageContainerTop, card, smallCard } from "../styles/layout";
import { primaryButton, input } from "../styles/forms";
import { title } from "../styles/components";

export default function Dashboard() {
  const [user, setUser] = useState({ name: "", email: "" });
  const [goal, setGoal] = useState({
    daily_calorie_target: 0,
    protein_target: 0,
    carb_target: 0,
    fat_target: 0,
    weight_goal: 0,
  });
  const [consumed, setConsumed] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  });
  const [weight, setWeight] = useState({ current: 0, goal: 0, unit: "kg" });
  const [newWeight, setNewWeight] = useState("");
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const { data } = await api.get("/dashboard");

        setUser({
          name: data.user?.name || "User",
          email: data.user?.email || "",
        });

        setGoal({
          daily_calorie_target: Number(data.goal.daily_calorie_target) || 0,
          protein_target: Number(data.goal.protein_target) || 0,
          carb_target: Number(data.goal.carb_target) || 0,
          fat_target: Number(data.goal.fat_target) || 0,
          weight_goal: Number(data.goal.weight_goal) || 0,
        });

        setConsumed({
          calories: Number(data.consumed.calories) || 0,
          protein: Number(data.consumed.protein) || 0,
          carbs: Number(data.consumed.carbs) || 0,
          fat: Number(data.consumed.fat) || 0,
        });

        setWeight(data.weight || { current: 0, goal: 0, unit: "kg" });
        setNewWeight(data.weight?.current || "");
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div style={pageContainerTop}>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const updateWeight = async () => {
    if (!newWeight) return alert("Enter a valid weight");

    try {
      const { data } = await api.post("/dashboard/weight/update", {
        weight: Number(newWeight),
      });

      setWeight(prev => ({ ...prev, current: data.weight }));
      alert("Weight updated successfully!");
    } catch (err) {
      console.error("Weight update failed:", err);
      alert("Failed to update weight");
    }
  };

  const nutrientPercent = (amount, target) =>
    target ? Math.min((amount / target) * 100, 100) : 0;

  const getBarStyle = (color, percent, over) => ({
    width: `${percent}%`,
    backgroundColor: over ? "#d9534f" : color,
    height: "100%",
    transition: "width 0.5s",
  });

  const ProgressBar = ({ label, amount, target, unit, color }) => {
    const percent = nutrientPercent(amount, target);
    const over = amount > target;
    const remaining = Math.max(target - amount, 0);

    return (
      <div style={{ marginBottom: 20 }}>
        <p>
          <strong>{label}:</strong>{" "}
          <span style={{ fontWeight: "bold", color: over ? "#d9534f" : "inherit" }}>
            {amount} {unit}
          </span>{" "}
          / {target} {unit}
          <span style={{ float: "right", fontWeight: "bold" }}>
            Remaining: {remaining} {unit}
          </span>
        </p>

        <div
          style={{
            background: "#eee",
            borderRadius: 10,
            overflow: "hidden",
            height: 22,
          }}
        >
          <div style={getBarStyle(color, percent, over)} />
        </div>

        {over && (
          <p style={{ color: "#d9534f", marginTop: 6, fontWeight: "bold" }}>
            ⚠️ You've exceeded your {label.toLowerCase()} target!
          </p>
        )}
      </div>
    );
  };

  return (
    <div style={pageContainerTop}>
      <div style={{ maxWidth: 800, margin: "auto" }}>

        {/* Profile */}
        <div style={{ ...smallCard, background: "#d0e4fc" }}>
          <h3>👤 Profile</h3>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
        </div>

        {/* Main Dashboard */}
        <div style={{ ...card, marginTop: 30 }}>
          <h2 style={title}>Today's Dashboard</h2>
          <p><strong>Date:</strong> {today}</p>

          <ProgressBar
            label="Calories"
            amount={consumed.calories}
            target={goal.daily_calorie_target}
            unit="kcal"
            color="deepskyblue"
          />

          <h3>Macronutrients</h3>

          <ProgressBar
            label="Protein"
            amount={consumed.protein}
            target={goal.protein_target}
            unit="g"
            color="orange"
          />

          <ProgressBar
            label="Carbs"
            amount={consumed.carbs}
            target={goal.carb_target}
            unit="g"
            color="green"
          />

          <ProgressBar
            label="Fat"
            amount={consumed.fat}
            target={goal.fat_target}
            unit="g"
            color="red"
          />
        </div>

        {/* Weight Section */}
        <div style={{ ...smallCard, marginTop: 30 }}>
          <h3>⚖️ Weight</h3>

          <p>
            Current Weight: <strong>{weight.current} {weight.unit}</strong><br />
            Goal Weight: <strong>{goal.weight_goal} {weight.unit}</strong>
          </p>

          <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
            <input
              type="number"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              placeholder={`Enter weight (${weight.unit})`}
              style={{ ...input, maxWidth: 200 }}
            />

            <button onClick={updateWeight} style={primaryButton}>
              Update
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
import React, { useEffect, useState } from "react";
import api from "../api/api";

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

  if (loading) return <p>Loading dashboard...</p>;

  const updateWeight = async () => {
    if (!newWeight) return alert("Enter a valid weight");

    try {
      const { data } = await api.post("/dashboard/weight/update", { weight: Number(newWeight) });
      setWeight(prev => ({ ...prev, current: data.weight }));
      alert("Weight updated successfully!");
    } catch (err) {
      console.error("Weight update failed:", err);
      alert("Failed to update weight");
    }
  };

  const nutrientPercent = (amount, target) => (target ? Math.min((amount / target) * 100, 100) : 0);

  const getBarStyle = (nutrient, amount, target) => {
    const percent = nutrientPercent(amount, target);
    const over = amount > target;
    const baseColors = { protein: "orange", carb: "green", fat: "red", calories: "deepskyblue" };
    return {
      width: `${percent}%`,
      backgroundColor: over ? "#d9534f" : baseColors[nutrient],
      height: "100%",
      transition: "width 0.5s",
      position: "relative",
    };
  };

  const NutrientProgress = ({ name, consumedAmount, targetAmount }) => {
    const lowerName = name.toLowerCase();
    const percent = nutrientPercent(consumedAmount, targetAmount);
    const over = consumedAmount > targetAmount;
    const remaining = Math.max(targetAmount - consumedAmount, 0);

    return (
      <div style={{ marginBottom: 20 }}>
        <p>
          <strong>{name}</strong>:{" "}
          <span style={{ color: over ? "#d9534f" : "inherit", fontWeight: "bold" }}>{consumedAmount}g</span>{" "}
          / {targetAmount}g{" "}
          <span style={{ float: "right", fontWeight: "bold" }}>Remaining: {remaining}g</span>
        </p>
        <div style={{ background: "#eee", borderRadius: 10, overflow: "hidden", height: 20, position: "relative" }}>
          <div style={getBarStyle(lowerName, consumedAmount, targetAmount)} />
          <div
            style={{
              position: "absolute",
              left: `${percent}%`,
              top: 0,
              bottom: 0,
              width: 2,
              backgroundColor: "#555",
              opacity: 0.7,
              pointerEvents: "none",
              transform: "translateX(-1px)",
            }}
            title={`Target: ${targetAmount}g`}
          />
        </div>
        {over && <p style={{ color: "#d9534f", marginTop: 4, fontWeight: "bold" }}>⚠️ You've exceeded your {name.toLowerCase()} target!</p>}
      </div>
    );
  };

  return (
    <div style={{ maxWidth: 700, margin: "auto", fontFamily: "Arial, sans-serif", padding: 20,background: "linear-gradient(135deg, #e3f2fd, #fce4ec)" }}>
      
      {/* Profile Container */}
      <div style={{ background: "#d0e4fc", padding: 20, borderRadius: 12, marginBottom: 30, boxShadow: "0 4px 10px rgba(0,0,0,0.05)" }}>
        <h3>👤 Profile</h3>
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
      </div>

      <h2>Today's Dashboard</h2>
      <p><strong>Date:</strong> {today}</p>

      {/* Calories */}
      <div style={{ marginBottom: 30 }}>
        <p>
          <strong>Calories:</strong>{" "}
          <span style={{ fontWeight: "bold" }}>
            {consumed.calories} kcal / {goal.daily_calorie_target} kcal{" "}
            <span style={{ float: "right", fontWeight: "bold" }}>
              Remaining: {Math.max(goal.daily_calorie_target - consumed.calories, 0)} kcal
            </span>
          </span>
        </p>
        <div style={{ background: "#eee", borderRadius: 10, overflow: "hidden", height: 25, position: "relative" }}>
          <div style={getBarStyle("calories", consumed.calories, goal.daily_calorie_target)} />
          <div
            style={{
              position: "absolute",
              left: `${nutrientPercent(consumed.calories, goal.daily_calorie_target)}%`,
              top: 0,
              bottom: 0,
              width: 2,
              backgroundColor: "#555",
              opacity: 0.7,
              pointerEvents: "none",
              transform: "translateX(-1px)",
            }}
            title={`Target: ${goal.daily_calorie_target} kcal`}
          />
        </div>
        {consumed.calories > goal.daily_calorie_target && (
          <p style={{ color: "#d9534f", marginTop: 6, fontWeight: "bold" }}>⚠️ You've exceeded your calorie target!</p>
        )}
      </div>

      {/* Macronutrients */}
      <div>
        <p><strong>Macronutrients:</strong></p>
        <NutrientProgress name="Protein" consumedAmount={consumed.protein} targetAmount={goal.protein_target} />
        <NutrientProgress name="Carb" consumedAmount={consumed.carbs} targetAmount={goal.carb_target} />
        <NutrientProgress name="Fat" consumedAmount={consumed.fat} targetAmount={goal.fat_target} />
      </div>

      {/* Weight */}
      <div style={{ marginTop: 30, background: "#f0f4f8", padding: 15, borderRadius: 12 }}>
        <h3>⚖️ Weight</h3>
        <p>
          Current Weight: <strong>{weight.current} {weight.unit}</strong><br/>
          Goal Weight: <strong>{goal.weight_goal} {weight.unit}</strong>
        </p>
        
        <p>Enter and update current weight</p>
        <input
          type="number"
          value={newWeight}
          onChange={(e) => setNewWeight(e.target.value)}
          placeholder={`Enter current weight (${weight.unit})`}
          style={{ padding: 8, width: 200, marginRight: 10 }}
        />
        <button onClick={updateWeight} style={{ padding: "8px 15px" }}>Update</button>
      </div>
    </div>
  );
}
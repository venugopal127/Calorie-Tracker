import React, { useState } from "react";
import api from "../api/api";

export default function AddMeal() {

  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    meal_type: "Breakfast",
    food_name: "",
    quantity: "",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
    micros: []   // array of { name: "", value: "" }
  });

  const [loadingAI, setLoadingAI] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* 🔹 Dynamic Micros Handling */

  const addMicro = () => {
    setForm({
      ...form,
      micros: [...form.micros, { name: "", value: "" }]
    });
  };

  const updateMicro = (index, field, value) => {
    const updated = [...form.micros];
    updated[index][field] = value;
    setForm({ ...form, micros: updated });
  };

  const removeMicro = (index) => {
    const updated = form.micros.filter((_, i) => i !== index);
    setForm({ ...form, micros: updated });
  };

  /* 🔹 AI Estimate */

  const estimateNutrition = async () => {

    if (!form.food_name || !form.quantity) {
      alert("Enter food name and quantity first");
      return;
    }

    try {
      setLoadingAI(true);

      const { data } = await api.post("/ai-nutrition/estimate", {
        food_name: form.food_name,
        quantity: form.quantity
      });

      // Convert micros object → array format
      const microArray = data.micros
        ? Object.entries(data.micros).map(([key, value]) => ({
            name: key,
            value: value
          }))
        : [];

      setForm((prev) => ({
        ...prev,
        calories: data.calories,
        protein: data.protein,
        carbs: data.carbs,
        fat: data.fat,
        micros: microArray
      }));

    } catch (err) {
      console.log(err.response?.data || err.message);
      alert("AI estimation failed");
    } finally {
      setLoadingAI(false);
    }
  };

  /* 🔹 Submit */

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoadingSubmit(true);

      // Convert micros array → JSON object
      const microsObject = {};
      form.micros.forEach(m => {
        if (m.name) microsObject[m.name] = m.value;
      });

      await api.post("/food-entries", {
        meal_type: form.meal_type,
        date: today,
        food_name: form.food_name,
        quantity: form.quantity,
        calories: form.calories || 0,
        protein: form.protein || 0,
        carbs: form.carbs || 0,
        fat: form.fat || 0,
        micros: microsObject
      });

      alert("Meal Added ✅");

      // Reset
      setForm({
        meal_type: "Breakfast",
        food_name: "",
        quantity: "",
        calories: "",
        protein: "",
        carbs: "",
        fat: "",
        micros: []
      });

    } catch (err) {
      alert("Failed to add meal");
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div style={container}>
  <div style={card}>
    <h2 style={titleStyle}>Add Meal</h2>

    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>

        <select name="meal_type" value={form.meal_type}
          onChange={handleChange} style={input}>
          <option>Breakfast</option>
          <option>Lunch</option>
          <option>Dinner</option>
          <option>Snacks</option>
        </select>

        <input name="food_name" placeholder="Food Name"
          value={form.food_name} onChange={handleChange}
          style={input} required />

        <input name="quantity" placeholder="Quantity (200g)"
          value={form.quantity} onChange={handleChange}
          style={input} required />

        <button type="button"
          onClick={estimateNutrition}
          disabled={loadingAI}
          style={button}>
          {loadingAI ? "Estimating..." : "Estimate with AI"}
        </button>

        <input name="calories" placeholder="Calories"
          value={form.calories} onChange={handleChange}
          style={input} />

        <input name="protein" placeholder="Protein (g)"
          value={form.protein} onChange={handleChange}
          style={input} />

        <input name="carbs" placeholder="Carbs (g)"
          value={form.carbs} onChange={handleChange}
          style={input} />

        <input name="fat" placeholder="Fat (g)"
          value={form.fat} onChange={handleChange}
          style={input} />

        {/* 🔹 Micros Section */}

        <h4>Micro Nutrients</h4>

        {form.micros.map((micro, index) => (
          <div key={index} style={{ display: "flex", gap: "5px", marginBottom: "5px" }}>
            <input
              placeholder="Name (Vitamin C)"
              value={micro.name}
              onChange={(e) => updateMicro(index, "name", e.target.value)}
              style={{ flex: 1 }}
            />
            <input
              placeholder="Value (200 mg)"
              value={micro.value}
              onChange={(e) => updateMicro(index, "value", e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="button" onClick={() => removeMicro(index)}>X</button>
          </div>
        ))}

        <button type="button" onClick={addMicro} style={button}>
          + Add Micro
        </button>

        <button type="submit" disabled={loadingSubmit} style={Addbutton}>
          {loadingSubmit ? "Adding..." : "Add Meal"}
        </button>

      </form>
    </div>
    </div>
    
  );
}

/* Styles */
/* ===== Modern UI Styles ===== */

const container = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  background: "linear-gradient(135deg, #e3f2fd, #fce4ec)",
  padding: "40px 20px"
};

const card = {
  background: "#ffffff",
  padding: "30px",
  borderRadius: "16px",
  width: "500px",
  boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
  display: "flex",
  flexDirection: "column",
  gap: "15px"
};

const input = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #ddd",
  fontSize: "14px",
  outline: "none",
  transition: "0.2s"
};

const button = {
  width: "100%",
  padding: "12px",
  borderRadius: "10px",
  border: "none",
  background: "#1976d2",
  color: "white",
  fontWeight: "600",
  cursor: "pointer",
  transition: "0.2s"
};

const Addbutton = {
  width: "100%",
  padding: "14px",
  marginTop: "10px",
  borderRadius: "12px",
  border: "none",
  background: "linear-gradient(90deg, #0d253c, #1976d2)",
  color: "white",
  fontWeight: "bold",
  fontSize: "16px",
  cursor: "pointer",
  boxShadow: "0 5px 15px rgba(0,0,0,0.2)"
};
const titleStyle = {
  textAlign: "center",
  marginBottom: "10px",
  fontSize: "24px",
  fontWeight: "700",
  color: "#0d253c"
};
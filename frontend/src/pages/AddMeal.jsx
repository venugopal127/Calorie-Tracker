import React, { useState } from "react";
import api from "../api/api";
import { pageContainer, card } from "../styles/layout";
import { input, primaryButton, gradientButton } from "../styles/forms";
import { title } from "../styles/components";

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
    micros: []
  });

  const [loadingAI, setLoadingAI] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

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
      alert("AI estimation failed");
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoadingSubmit(true);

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

    } catch {
      alert("Failed to add meal");
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div style={pageContainer}>
      <div style={{ ...card, width: "500px" }}>
        <h2 style={title}>Add Meal</h2>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "15px" }}
        >

          <select
            name="meal_type"
            value={form.meal_type}
            onChange={handleChange}
            style={input}
          >
            <option>Breakfast</option>
            <option>Lunch</option>
            <option>Dinner</option>
            <option>Snacks</option>
          </select>

          <input
            name="food_name"
            placeholder="Food Name"
            value={form.food_name}
            onChange={handleChange}
            style={input}
            required
          />

          <input
            name="quantity"
            placeholder="Quantity (200g)"
            value={form.quantity}
            onChange={handleChange}
            style={input}
            required
          />

          <button
            type="button"
            onClick={estimateNutrition}
            disabled={loadingAI}
            style={primaryButton}
          >
            {loadingAI ? "Estimating..." : "Estimate with AI"}
          </button>

          <input name="calories" placeholder="Calories" value={form.calories} onChange={handleChange} style={input} />
          <input name="protein" placeholder="Protein (g)" value={form.protein} onChange={handleChange} style={input} />
          <input name="carbs" placeholder="Carbs (g)" value={form.carbs} onChange={handleChange} style={input} />
          <input name="fat" placeholder="Fat (g)" value={form.fat} onChange={handleChange} style={input} />

          <h4>Micronutrients</h4>

          {form.micros.map((micro, index) => (
            <div key={index} style={{ display: "flex", gap: "5px" }}>
              <input
                placeholder="Name (Vitamin C)"
                value={micro.name}
                onChange={(e) => updateMicro(index, "name", e.target.value)}
                style={{ ...input, flex: 1 }}
              />
              <input
                placeholder="Value (200 mg)"
                value={micro.value}
                onChange={(e) => updateMicro(index, "value", e.target.value)}
                style={{ ...input, flex: 1 }}
              />
              <button type="button" onClick={() => removeMicro(index)}>
                X
              </button>
            </div>
          ))}

          <button type="button" onClick={addMicro} style={primaryButton}>
            + Add Micro
          </button>

          <button type="submit" disabled={loadingSubmit} style={gradientButton}>
            {loadingSubmit ? "Adding..." : "Add Meal"}
          </button>

        </form>
      </div>
    </div>
  );
}
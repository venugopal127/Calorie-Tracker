import React, { useEffect, useState } from "react";
import api from "../api/api";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
  ResponsiveContainer, BarChart, Bar
} from "recharts";

export default function Reports() {
  const [totals, setTotals] = useState({});
  const [goals, setGoals] = useState({});
  const [trend, setTrend] = useState([]);
  const [micros, setMicros] = useState({});
  const [weightTrend, setWeightTrend] = useState([]);
  const [weightInfo, setWeightInfo] = useState({ current: 0, goal: 0, unit: "kg" });
  const [range, setRange] = useState("today");
  const [specificDate, setSpecificDate] = useState("");
  const [mealType, setMealType] = useState("all");
  const [trendPage, setTrendPage] = useState(1);
  const trendLimit = 7;

  const loadReports = async () => {
    try {
      const params = { range, mealType, page: trendPage, limit: trendLimit };
      if (range === "specific" && specificDate) params.date = specificDate;

      const { data } = await api.get("/reports/advanced", { params });

      setTotals(data.totals || {});
      setGoals(data.goals || {});
      setTrend(data.trend || []);
      setMicros(data.micros || {});
      setWeightInfo(data.weight || { current: 0, goal: 0, unit: "kg" });
      setWeightTrend(data.weightTrend || []);
    } catch (err) {
      console.error("Failed to load reports:", err);
    }
  };

  useEffect(() => { loadReports(); }, [range, specificDate, mealType, trendPage]);

  const comparisonData = [
    { name: "Calories", actual: totals.calories || 0, goal: goals.calories || 0 },
    { name: "Protein", actual: totals.protein || 0, goal: goals.protein || 0 },
    { name: "Carbs", actual: totals.carbs || 0, goal: goals.carbs || 0 },
    { name: "Fat", actual: totals.fat || 0, goal: goals.fat || 0 }
  ];

  const macroPie = [
    { name: "Protein", value: totals.protein || 0 },
    { name: "Carbs", value: totals.carbs || 0 },
    { name: "Fat", value: totals.fat || 0 }
  ];
  const macroColors = ["#4CAF50", "#2196F3", "#FF9800"];
  const microPie = Object.entries(micros).map(([key, value]) => ({ name: key, value }));
  const microColors = ["#FF6384","#36A2EB","#FFCE56","#4BC0C0","#9966FF","#FF9F40","#8BC34A"];

  return (
    <div style={container}>
      <h2>📊 Nutrition & Weight Dashboard</h2>

      {/* Filters */}
      <div style={{ marginBottom: 20 }}>
        <select value={range} onChange={e => setRange(e.target.value)} style={select}>
          <option value="today">Today</option>
          <option value="week">Last 7 Days</option>
          <option value="specific">Specific Date</option>
        </select>

        {range === "specific" && (
          <input type="date" value={specificDate} onChange={e => setSpecificDate(e.target.value)} style={select} />
        )}

        <select value={mealType} onChange={e => setMealType(e.target.value)} style={select}>
          <option value="all">All Meals</option>
          <option value="Breakfast">Breakfast</option>
          <option value="Lunch">Lunch</option>
          <option value="Dinner">Dinner</option>
          <option value="Snacks">Snacks</option>
        </select>
      </div>

      {/* Current Weight */}
      {/* Weight Trend with Pagination */}
{weightTrend.length > 0 && (
  <div style={card}>
    <h3>📈 Weight Trend</h3>
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={weightTrend}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Line type="monotone" dataKey="weight" stroke="#ff5722" strokeWidth={3} />
      </LineChart>
    </ResponsiveContainer>
    <div style={{ marginTop: 10 }}>
      <button onClick={() => setTrendPage(p => Math.max(p-1,1))}>Previous</button>
      <button onClick={() => setTrendPage(p => p+1)}>Next</button>
    </div>
  </div>
)}

      {/* Calorie Trend */}
      <div style={card}>
        <h3>📈 Calorie Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trend}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="calories" stroke="#2e7d32" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
        <div style={{ marginTop: 10 }}>
          <button onClick={() => setTrendPage(p => Math.max(p-1,1))}>Previous</button>
          <button onClick={() => setTrendPage(p => p+1)}>Next</button>
        </div>
      </div>

      {/* Goal vs Actual */}
      <div style={card}>
        <h3>📊 Goal vs Actual</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart layout="vertical" data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" />
            <Tooltip />
            <Legend />
            <Bar dataKey="actual" fill="#1976d2" />
            <Bar dataKey="goal" fill="#9e9e9e" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Macro Pie */}
      <div style={card}>
        <h3>🥧 Macronutrients</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={macroPie} dataKey="value" nameKey="name" outerRadius={100} label>
              {macroPie.map((entry, index) => (
                <Cell key={index} fill={macroColors[index % macroColors.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Micro Pie */}
      <div style={card}>
        <h3>🥦 Micronutrients</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={microPie} dataKey="value" nameKey="name" outerRadius={100} label>
              {microPie.map((entry, index) => (
                <Cell key={index} fill={microColors[index % microColors.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const container = { padding: "30px", background: "linear-gradient(135deg, #e3f2fd, #fce4ec)", minHeight: "100vh" };
const card = { background: "white", padding: "25px", marginBottom: "30px", borderRadius: "12px", boxShadow: "0 6px 18px rgba(0,0,0,0.08)" };
const select = { padding: "10px", marginRight: "10px" };
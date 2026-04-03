import React, { useEffect, useState, useCallback } from "react";
import api from "../api/api";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
  ResponsiveContainer, BarChart, Bar
} from "recharts";

export default function Reports() {
  /* ── Trend state (independent of date filter) ── */
  const [calorieTrend, setCalorieTrend] = useState([]);
  const [caloriePage, setCaloriePage] = useState(1);
  const [calorieTotalDays, setCalorieTotalDays] = useState(0);

  const [weightTrend, setWeightTrend] = useState([]);
  const [weightPage, setWeightPage] = useState(1);
  const [weightTotalDays, setWeightTotalDays] = useState(0);

  /* ── Filtered analytics state ── */
  const [averages, setAverages] = useState({});
  const [goals, setGoals] = useState({});
  const [macros, setMacros] = useState({});
  const [micros, setMicros] = useState({});

  /* ── Filters ── */
  const [range, setRange] = useState("week");
  const [specificDate, setSpecificDate] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [mealType, setMealType] = useState("all");

  const LIMIT = 7;

  /* ================================================================
     🔹 LOAD TRENDS (independent — no date/meal filter)
  ================================================================ */
  const loadCalorieTrend = useCallback(async (page) => {
    try {
      const { data } = await api.get("/reports/calorie-trend", {
        params: { page, limit: LIMIT }
      });
      setCalorieTrend(data.trend || []);
      setCalorieTotalDays(data.totalDays || 0);
    } catch (err) {
      console.error("Calorie Trend Error ❌", err);
    }
  }, []);

  const loadWeightTrend = useCallback(async (page) => {
    try {
      const { data } = await api.get("/reports/weight-trend", {
        params: { page, limit: LIMIT }
      });
      setWeightTrend(data.trend || []);
      setWeightTotalDays(data.totalDays || 0);
    } catch (err) {
      console.error("Weight Trend Error ❌", err);
    }
  }, []);

  useEffect(() => { loadCalorieTrend(caloriePage); }, [caloriePage, loadCalorieTrend]);
  useEffect(() => { loadWeightTrend(weightPage); }, [weightPage, loadWeightTrend]);

  /* ================================================================
     🔹 LOAD FILTERED ANALYTICS (depends on date + mealType)
  ================================================================ */
  const loadAnalytics = useCallback(async () => {
    try {
      const params = { range, mealType };

      if (range === "specific" && specificDate) params.date = specificDate;
      if (range === "custom" && startDate && endDate) {
        params.startDate = startDate;
        params.endDate = endDate;
      }

      const { data } = await api.get("/reports/analytics", { params });

      setAverages(data.averages || {});
      setGoals(data.goals || {});
      setMacros(data.macros || {});
      setMicros(data.micros || {});
    } catch (err) {
      console.error("Analytics Error ❌", err);
    }
  }, [range, specificDate, startDate, endDate, mealType]);

  useEffect(() => { loadAnalytics(); }, [loadAnalytics]);

  /* ================================================================
     🔹 CHART DATA
  ================================================================ */
  const comparisonData = [
    { name: "Calories", actual: Math.round(averages.calories || 0), goal: goals.calories || 0 },
    { name: "Protein (g)", actual: Math.round(averages.protein || 0), goal: goals.protein || 0 },
    { name: "Carbs (g)", actual: Math.round(averages.carbs || 0), goal: goals.carbs || 0 },
    { name: "Fat (g)", actual: Math.round(averages.fat || 0), goal: goals.fat || 0 }
  ];

  const macroPie = [
    { name: "Protein", value: Math.round(macros.protein || 0) },
    { name: "Carbs", value: Math.round(macros.carbs || 0) },
    { name: "Fat", value: Math.round(macros.fat || 0) }
  ].filter(m => m.value > 0);

  const macroColors = ["#4CAF50", "#2196F3", "#FF9800"];

  const microPie = Object.entries(micros)
    .map(([k, v]) => ({ name: k, value: Math.round(Number(v) || 0) }))
    .filter(m => m.value > 0);

  const microColors = ["#FF6384","#36A2EB","#FFCE56","#4BC0C0","#9966FF","#FF9F40","#8BC34A"];

  const calorieTotalPages = Math.ceil(calorieTotalDays / LIMIT) || 1;
  const weightTotalPages  = Math.ceil(weightTotalDays  / LIMIT) || 1;

  /* ================================================================
     🔹 RENDER
  ================================================================ */
  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>📊 Nutrition Dashboard</h2>

      {/* ══════════════════════════════════════════
          SECTION 1 — TRENDS (no date filter)
      ══════════════════════════════════════════ */}
      <div style={styles.sectionLabel}>📈 Overall Trends (all-time, paginated)</div>

      {/* Weight Trend */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>⚖️ Weight Trend</h3>
          <PaginationControls
            page={weightPage}
            totalPages={weightTotalPages}
            onPrev={() => setWeightPage(p => Math.max(p - 1, 1))}
            onNext={() => setWeightPage(p => Math.min(p + 1, weightTotalPages))}
          />
        </div>
        {weightTrend.length === 0 ? (
          <EmptyState msg="No weight logs found." />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={weightTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="weight" stroke="#ff5722" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Calorie Trend */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>🔥 Calorie Trend</h3>
          <PaginationControls
            page={caloriePage}
            totalPages={calorieTotalPages}
            onPrev={() => setCaloriePage(p => Math.max(p - 1, 1))}
            onNext={() => setCaloriePage(p => Math.min(p + 1, calorieTotalPages))}
          />
        </div>
        {calorieTrend.length === 0 ? (
          <EmptyState msg="No calorie data found." />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={calorieTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="calories" stroke="#2e7d32" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ══════════════════════════════════════════
          SECTION 2 — DATE + MEAL TYPE FILTERS
      ══════════════════════════════════════════ */}
      <div style={styles.sectionLabel}>🔍 Filter Analytics</div>
      <div style={styles.filterBar}>
        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Date Range</label>
          <select value={range} onChange={e => setRange(e.target.value)} style={styles.select}>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="specific">Specific Date</option>
            <option value="custom">Custom Range</option>
          </select>
          {range === "specific" && (
            <input
              type="date"
              value={specificDate}
              onChange={e => setSpecificDate(e.target.value)}
              style={styles.dateInput}
            />
          )}
          {range === "custom" && (
            <>
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={styles.dateInput} />
              <span style={{ alignSelf: "center", color: "#666" }}>→</span>
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={styles.dateInput} />
            </>
          )}
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Meal Type</label>
          <select value={mealType} onChange={e => setMealType(e.target.value)} style={styles.select}>
            <option value="all">All Meals</option>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
          </select>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          SECTION 3 — FILTERED CHARTS
      ══════════════════════════════════════════ */}

      {/* Goal vs Average Intake */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>
          📊 Goal vs Average Daily Intake
          {mealType !== "all" && <span style={styles.badge}>{mealType}</span>}
        </h3>
        <p style={styles.subText}>Showing daily averages for the selected period</p>
        {comparisonData.every(d => d.actual === 0 && d.goal === 0) ? (
          <EmptyState msg="No data for selected filters." />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart layout="vertical" data={comparisonData} margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} width={80} />
              <Tooltip formatter={(v) => v.toLocaleString()} />
              <Legend />
              <Bar dataKey="actual" name="Avg Actual" fill="#1976d2" radius={[0,4,4,0]} />
              <Bar dataKey="goal" name="Daily Goal" fill="#b0bec5" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Macronutrients Pie */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>
          🥧 Macronutrients Breakdown
          {mealType !== "all" && <span style={styles.badge}>{mealType}</span>}
        </h3>
        {macroPie.length === 0 ? (
          <EmptyState msg="No macro data for selected filters." />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={macroPie} dataKey="value" nameKey="name" outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {macroPie.map((_, i) => (
                  <Cell key={i} fill={macroColors[i % macroColors.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${v}g`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Micronutrients Pie */}
      <div style={styles.card}>
        <h3 style={styles.cardTitle}>
          🥦 Micronutrients Breakdown
          {mealType !== "all" && <span style={styles.badge}>{mealType}</span>}
        </h3>
        {microPie.length === 0 ? (
          <EmptyState msg="No micronutrient data for selected filters." />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={microPie} dataKey="value" nameKey="name" outerRadius={100} label={({ name }) => name}>
                {microPie.map((_, i) => (
                  <Cell key={i} fill={microColors[i % microColors.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

/* ── Sub-components ── */
function PaginationControls({ page, totalPages, onPrev, onNext }) {
  return (
    <div style={styles.pagination}>
      <button
        onClick={onPrev}
        disabled={page <= 1}
        style={{ ...styles.pageBtn, opacity: page <= 1 ? 0.4 : 1 }}
      >
        ◀ Prev
      </button>
      <span style={styles.pageInfo}>Page {page} / {totalPages}</span>
      <button
        onClick={onNext}
        disabled={page >= totalPages}
        style={{ ...styles.pageBtn, opacity: page >= totalPages ? 0.4 : 1 }}
      >
        Next ▶
      </button>
    </div>
  );
}

function EmptyState({ msg }) {
  return (
    <div style={styles.empty}>
      <span style={{ fontSize: 32 }}>📭</span>
      <p>{msg}</p>
    </div>
  );
}

/* ── Styles ── */
const styles = {
  container: {
    padding: "30px",
    background: "linear-gradient(135deg, #e3f2fd, #fce4ec)",
    minHeight: "100vh",
    fontFamily: "'Segoe UI', sans-serif"
  },
  heading: {
    fontSize: 26,
    fontWeight: 700,
    marginBottom: 24,
    color: "#1a237e"
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#546e7a",
    marginBottom: 12,
    marginTop: 8
  },
  card: {
    background: "white",
    padding: "20px 24px",
    marginBottom: 24,
    borderRadius: 14,
    boxShadow: "0 4px 20px rgba(0,0,0,0.07)"
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 700,
    margin: 0,
    color: "#1a237e",
    display: "flex",
    alignItems: "center",
    gap: 8
  },
  subText: {
    fontSize: 12,
    color: "#888",
    margin: "0 0 12px 0"
  },
  badge: {
    background: "#e3f2fd",
    color: "#1565c0",
    borderRadius: 20,
    padding: "2px 10px",
    fontSize: 12,
    fontWeight: 600,
    textTransform: "capitalize"
  },
  filterBar: {
    background: "white",
    borderRadius: 14,
    padding: "16px 20px",
    marginBottom: 24,
    boxShadow: "0 4px 20px rgba(0,0,0,0.07)",
    display: "flex",
    flexWrap: "wrap",
    gap: 20
  },
  filterGroup: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap"
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: "#546e7a"
  },
  select: {
    padding: "8px 12px",
    borderRadius: 8,
    border: "1.5px solid #cfd8dc",
    fontSize: 14,
    color: "#263238",
    outline: "none",
    cursor: "pointer"
  },
  dateInput: {
    padding: "8px 12px",
    borderRadius: 8,
    border: "1.5px solid #cfd8dc",
    fontSize: 14,
    color: "#263238"
  },
  pagination: {
    display: "flex",
    alignItems: "center",
    gap: 10
  },
  pageBtn: {
    padding: "6px 14px",
    borderRadius: 8,
    border: "1.5px solid #b0bec5",
    background: "white",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    color: "#1976d2",
    transition: "all 0.15s"
  },
  pageInfo: {
    fontSize: 13,
    color: "#546e7a",
    fontWeight: 500
  },
  empty: {
    textAlign: "center",
    padding: "30px 0",
    color: "#90a4ae",
    fontSize: 14
  }
};

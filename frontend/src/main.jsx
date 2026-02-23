import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import App from './App';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Goals from './pages/Goals';
import AddMeal from './pages/AddMeal';
import Reports from './pages/Reports';
import ChatPage from './pages/Chat';
import ImportPDF from './pages/ImportPDF';
import DailyMeals from './pages/DailyMeals';
/* 🔐 Protected Route */
function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Private Routes */}
        <Route path="/" element={<App />}>
          <Route index element={<Navigate to="/login" />} />

          <Route path="dashboard" element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } />
          
          <Route path="goals" element={
            <PrivateRoute>
              <Goals />
            </PrivateRoute>
          } />

          <Route path="add-meal" element={
            <PrivateRoute>
              <AddMeal />
            </PrivateRoute>
          } />
          <Route path="daily-meals" element={
            <PrivateRoute>
              <DailyMeals />
            </PrivateRoute>
          } />
          <Route path="reports" element={
            <PrivateRoute>
              <Reports />
            </PrivateRoute>
          } />

          <Route path="chat" element={
            <PrivateRoute>
              <ChatPage />
            </PrivateRoute>
          } />

          <Route path="import-pdf" element={
            <PrivateRoute>
              <ImportPDF />
            </PrivateRoute>
          } />

        </Route>

      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)

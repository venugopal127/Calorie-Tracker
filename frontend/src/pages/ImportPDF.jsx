import React, { useState } from "react";
import api from "../api/api";

export default function ImportPDF() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const uploadImage = async () => {
    if (!image) return alert("Select image first");

    const formData = new FormData();
    formData.append("image", image);

    try {
      setLoading(true);
      const { data } = await api.post("/import/image", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setResult(data);
      alert("Meal Imported Successfully!");
    } catch (err) {
      alert("Import failed");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to render the extracted data in a nice format
  const renderResult = () => {
    if (!result) return null;

    return (
      <div style={resultBox}>
        <h4>📊 Extracted Meal Data</h4>
        <div style={resultContainer}>
          {result.food_entries && result.food_entries.length > 0 ? (
            result.food_entries.map((food, index) => (
              <div key={index} style={foodEntryContainer}>
                <h5>{food.food_name}</h5>
                <p><strong>Calories:</strong> {food.calories} kcal</p>
                <p><strong>Protein:</strong> {food.protein} g</p>
                <p><strong>Carbs:</strong> {food.carbs} g</p>
                <p><strong>Fat:</strong> {food.fat} g</p>
                <p><strong>Quantity:</strong> {food.quantity}</p>
                {food.micros && (
                  <div>
                    <h6>Micronutrients:</h6>
                    <ul style={{ paddingLeft: 20 }}>
                      {Object.entries(food.micros).map(([key, value], idx) => (
                        <li key={idx}><strong>{key}:</strong> {value}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <hr style={{ margin: "10px 0" }} />
              </div>
            ))
          ) : (
            <p>No meal data detected.</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={outerContainer}>
      <div style={card}>
        <h2 style={title}>📸 Import Meal From Image</h2>

        <label style={uploadBox}>
          {image ? image.name : "Click to Select Image"}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            style={{ display: "none" }}
          />
        </label>

        {image && (
          <img
            src={URL.createObjectURL(image)}
            alt="preview"
            style={previewImage}
          />
        )}

        <button
          onClick={uploadImage}
          style={button}
          disabled={loading}
        >
          {loading ? "Uploading..." : "Upload Image"}
        </button>

        {renderResult()}
      </div>
    </div>
  );
}

/* ===== Styles ===== */
const outerContainer = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  background: "linear-gradient(135deg, #e3f2fd, #fce4ec)",
  padding: "20px"
};

const card = {
  width: "450px",
  background: "rgba(255,255,255,0.95)",
  padding: "30px",
  borderRadius: "18px",
  boxShadow: "0 15px 40px rgba(0,0,0,0.15)",
  display: "flex",
  flexDirection: "column",
  gap: "20px",
  textAlign: "center"
};

const title = {
  margin: 0,
  color: "#0d253c"
};

const uploadBox = {
  border: "2px dashed #1976d2",
  padding: "20px",
  borderRadius: "12px",
  cursor: "pointer",
  background: "#f8fbff",
  fontWeight: "500",
  color: "#1976d2"
};

const previewImage = {
  width: "100%",
  borderRadius: "12px",
  maxHeight: "200px",
  objectFit: "cover",
  boxShadow: "0 5px 15px rgba(0,0,0,0.1)"
};

const button = {
  padding: "12px",
  borderRadius: "12px",
  border: "none",
  background: "linear-gradient(90deg, #0d253c, #1976d2)",
  color: "white",
  fontWeight: "bold",
  cursor: "pointer",
  fontSize: "15px",
  boxShadow: "0 5px 20px rgba(0,0,0,0.2)"
};

const resultBox = {
  background: "#f8f9fa",
  padding: "15px",
  borderRadius: "12px",
  textAlign: "left",
  maxHeight: "400px",
  overflowY: "auto",
  marginTop: "20px"
};

const resultContainer = {
  display: "flex",
  flexDirection: "column",
  gap: "10px"
};

const foodEntryContainer = {
  padding: "10px",
  backgroundColor: "#e3f2fd",
  borderRadius: "8px",
  boxShadow: "0 2px 6px rgba(0,0,0,0.1)"
};

const resultText = {
  fontSize: "12px",
  whiteSpace: "pre-wrap"
};
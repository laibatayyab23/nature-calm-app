import { useState } from "react";

export default function App() {
  const [playing, setPlaying] = useState(false);

  return (
    <div
      style={{
        height: "100vh",
        background: "linear-gradient(to bottom, #0a0f0d, #0f1a14)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
        fontFamily: "sans-serif",
        textAlign: "center",
        padding: "20px"
      }}
    >
      <h1 style={{ fontSize: "40px", marginBottom: "10px" }}>
        🌿 Nature Calm App
      </h1>

      <p style={{ opacity: 0.7, marginBottom: "30px" }}>
        Relax, breathe and feel nature
      </p>

      <button
        onClick={() => setPlaying(!playing)}
        style={{
          padding: "15px 30px",
          borderRadius: "12px",
          border: "none",
          fontSize: "16px",
          cursor: "pointer",
          backgroundColor: playing ? "#22c55e" : "#374151",
          color: "white"
        }}
      >
        {playing ? "Stop Relax Mode" : "Start Relax Mode"}
      </button>

      {playing && (
        <p style={{ marginTop: "20px", fontSize: "18px" }}>
          🌊 Ocean + Forest vibes playing...
        </p>
      )}
    </div>
  );
}

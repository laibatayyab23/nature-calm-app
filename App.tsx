import { useState } from "react";

export default function App() {
  const [sound, setSound] = useState(false);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0f0d",
      color: "white",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      fontFamily: "sans-serif"
    }}>
      
      <h1>🌿 Nature Calm App</h1>
      <p>Relaxing Sound Experience (Working Version)</p>

      <button
        onClick={() => setSound(!sound)}
        style={{
          marginTop: "20px",
          padding: "12px 24px",
          borderRadius: "10px",
          border: "none",
          background: sound ? "green" : "gray",
          color: "white",
          cursor: "pointer"
        }}
      >
        {sound ? "Stop Sound" : "Play Sound"}
      </button>

      <p style={{ marginTop: "20px", opacity: 0.6 }}>
        Status: {sound ? "Playing" : "Stopped"}
      </p>

    </div>
  );
}

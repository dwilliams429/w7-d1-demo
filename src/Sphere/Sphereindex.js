// src/Sphere/Sphereindex.js
import React from "react";
import Spheres from "./Spheres";

const SphereDemo = () => {
  return (
    <div
      style={{
        padding: 40,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 24
      }}
    >
      <h2 style={{ margin: 0 }}>Spheres Animation</h2>
      <p style={{ marginTop: 4, color: "#475569", fontSize: 14 }}>
        Move your mouse over the ball to change its spin.
      </p>
      <Spheres width={520} height={520} pointCount={520} />
    </div>
  );
};

export default SphereDemo;

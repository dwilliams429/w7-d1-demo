// src/Sphere/Spheres.js
import React, { useRef, useEffect } from "react";

// Generate random points on a sphere
function createSpherePoints(count) {
  const pts = [];
  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);

    const r = 1;
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.cos(phi);
    const z = r * Math.sin(phi) * Math.sin(theta);

    pts.push({ x, y, z, sx: 0, sy: 0, sr: 0 });
  }
  return pts;
}

const Spheres = ({
  width = 500,
  height = 500,
  pointCount = 450,
  background = "#020617",
}) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  const pointsRef = useRef([]);
  const rotationRef = useRef({
    ax: 0,
    ay: 0,
    vx: 0.01,
    vy: 0.015,
    dragging: false,
    lastX: 0,
    lastY: 0,
    baseRadius: 0,
    radius: 0,
    targetRadius: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Setup geometry + state
    pointsRef.current = createSpherePoints(pointCount);
    const baseRadius = Math.min(width, height) * 0.32;

    const state = rotationRef.current;
    state.baseRadius = baseRadius;
    state.radius = baseRadius;
    state.targetRadius = baseRadius;

    const DEPTH = 3;

    const draw = () => {
      // Smooth radius animation (for expand/collapse)
      state.radius += (state.targetRadius - state.radius) * 0.08;

      // Apply rotation
      state.ax += state.vx;
      state.ay += state.vy;

      const sinX = Math.sin(state.ax);
      const cosX = Math.cos(state.ax);
      const sinY = Math.sin(state.ay);
      const cosY = Math.cos(state.ay);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Card background
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(width / 2, height / 2);

      for (const p of pointsRef.current) {
        // rotate around Y
        let x = p.x * cosY - p.z * sinY;
        let z = p.x * sinY + p.z * cosY;

        // rotate around X
        let y = p.y * cosX - z * sinX;
        z = p.y * sinX + z * cosX;

        // perspective
        const perspective = DEPTH / (DEPTH + z + 2);
        const px = x * state.radius * perspective;
        const py = y * state.radius * perspective;
        const r = 2.2 * perspective + 0.3;

        // store screen coords for hit-testing
        p.sx = px;
        p.sy = py;
        p.sr = r;

        const alpha = 0.4 + 0.6 * perspective;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(96, 165, 250, ${alpha})`;
        ctx.fill();
      }

      ctx.restore();

      animationRef.current = requestAnimationFrame(draw);
    };

    // ---- Helpers ----
    const getLocalPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    // ---- Drag to rotate (anchor) ----
    const handleMouseDown = (e) => {
      const pos = getLocalPos(e);
      state.dragging = true;
      state.lastX = pos.x;
      state.lastY = pos.y;
    };

    const handleMouseMove = (e) => {
      const pos = getLocalPos(e);

      if (state.dragging) {
        const dx = pos.x - state.lastX;
        const dy = pos.y - state.lastY;

        // drag controls rotation directly
        state.ay += dx * 0.01;
        state.ax += dy * 0.01;

        // carry some velocity after release
        state.vx = dy * 0.002;
        state.vy = dx * 0.002;

        state.lastX = pos.x;
        state.lastY = pos.y;
      }
    };

    const handleMouseUp = () => {
      state.dragging = false;
    };

    const handleMouseLeave = () => {
      state.dragging = false;
      // if we somehow ended up with zero spin, give it a gentle one
      if (!state.vx && !state.vy) {
        state.vx = 0.01;
        state.vy = 0.015;
      }
    };

    // ---- Click point to expand/collapse sphere ----
    const handleClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left - width / 2;
      const my = e.clientY - rect.top - height / 2;

      // find a point under the cursor
      let clicked = false;
      for (const p of pointsRef.current) {
        const dx = mx - p.sx;
        const dy = my - p.sy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= p.sr + 4) {
          clicked = true;
          break;
        }
      }

      if (clicked) {
        // toggle expand
        if (state.targetRadius === state.baseRadius) {
          state.targetRadius = state.baseRadius * 1.6;
        } else {
          state.targetRadius = state.baseRadius;
        }
      }
    };

    canvas.addEventListener("mousedown", handleMouseDown);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseup", handleMouseUp);
    canvas.addEventListener("mouseleave", handleMouseLeave);
    canvas.addEventListener("click", handleClick);

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      canvas.removeEventListener("mousedown", handleMouseDown);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseup", handleMouseUp);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
      canvas.removeEventListener("click", handleClick);
    };
  }, [width, height, pointCount, background]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        borderRadius: 24,
        boxShadow: "0 25px 50px rgba(15,23,42,0.6)",
        display: "block",
        cursor: "grab",
      }}
    />
  );
};

export default Spheres;

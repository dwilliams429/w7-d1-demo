// src/Tree/Tree.js
import React, { useState, useEffect, useMemo } from "react";
import { hierarchy, tree as d3Tree } from "d3-hierarchy";

// Demo data for the tree
const rawData = {
  name: "A",
  children: [
    { name: "A1", children: [{ name: "A2" }, { name: "A3" }] },
    {
      name: "B",
      children: [{ name: "B1" }, { name: "B2" }, { name: "B3" }]
    },
    { name: "C", children: [{ name: "C1" }] },
    {
      name: "D",
      children: [{ name: "D1" }, { name: "D2" }, { name: "D3" }]
    }
  ]
};

const Tree = () => {
  // controls vertical / horizontal flip
  const [orientation, setOrientation] = useState("vertical");
  // whether user has clicked a node yet
  const [activated, setActivated] = useState(false);

  // Auto animate orientation
  useEffect(() => {
    const id = setInterval(() => {
      setOrientation((o) => (o === "vertical" ? "horizontal" : "vertical"));
    }, 3500);
    return () => clearInterval(id);
  }, []);

  const width = 900;
  const height = 500;

  const margin = { top: 60, right: 80, bottom: 40, left: 80 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  // Build tree layout with d3-hierarchy
  const { nodes, links } = useMemo(() => {
    const root = hierarchy(rawData);

    const layout =
      orientation === "vertical"
        ? d3Tree().size([innerW, innerH])
        : d3Tree().size([innerH, innerW]);

    const t = layout(root);

    const mapNode = (n) => ({
      ...n,
      x: orientation === "vertical" ? n.x : n.y,
      y: orientation === "vertical" ? n.y : n.x
    });

    return {
      nodes: t.descendants().map(mapNode),
      links: t.links().map((l) => {
        const s = mapNode(l.source);
        const t2 = mapNode(l.target);
        return { source: s, target: t2 };
      })
    };
  }, [orientation, innerW, innerH]);

  // If not activated yet => no links, if activated => show all links
  const visibleLinks = activated ? links : [];

  return (
    <div style={{ padding: 40 }}>
      <h2 style={{ margin: 0 }}>Tree Animation</h2>
      <p style={{ marginTop: 4, color: "#475569", fontSize: 14 }}>
        • Click a dot: the full tree connects. •
        Click background: hide links again.


      </p>

      <svg
        width={width}
        height={height}
        style={{ background: "white", cursor: activated ? "default" : "pointer" }}
        onClick={(e) => {
          // clicking empty background toggles links off
          if (e.target.tagName === "svg") {
            setActivated(false);
          }
        }}
      >
        <g transform={`translate(${margin.left},${margin.top})`}>
          {/* Links (only when activated) */}
          {visibleLinks.map((link, i) => (
            <line
              key={i}
              x1={link.source.x}
              y1={link.source.y}
              x2={link.target.x}
              y2={link.target.y}
              stroke="#64748b"
              strokeWidth={2}
              style={{
                transition: "all 500ms ease"
              }}
            />
          ))}

          {/* Nodes */}
          {nodes.map((node, i) => (
            <g
              key={i}
              transform={`translate(${node.x},${node.y})`}
              style={{
                cursor: "pointer",
                transition: "transform 600ms ease"
              }}
              onClick={(e) => {
                e.stopPropagation(); // don't trigger svg click
                setActivated(true);
              }}
            >
              <circle
                r={14}
                fill="#0f172a"
                stroke={activated ? "#60A5FA" : "#94a3b8"}
                strokeWidth={activated ? 2 : 1.5}
              />
              <text
                dy=".35em"
                textAnchor="middle"
                style={{
                  fill: "white",
                  fontSize: 11,
                  fontFamily: "system-ui"
                }}
              >
                {node.data.name}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
};

export default Tree;

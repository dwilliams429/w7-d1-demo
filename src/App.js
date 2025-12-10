// src/App.js
import React from "react";
import { BrowserRouter as Router, Route, Switch, NavLink } from "react-router-dom";

import BarChart from "./BarChart/BarChart";
import SphereDemo from "./Sphere/Sphereindex"; // <— NOTE: inside Sphere folder
import TreeDemo from "./Tree/Treeindex";       // <— NOTE: inside Tree folder
import "./App.css";

function App() {
  return (
    <Router>
      <div style={{ padding: 20 }}>
        <h1>Animation Demos</h1>

        <nav style={{ marginBottom: 20 }}>
          <NavLink to="/barchart" style={{ marginRight: 10 }}>
            Bar Chart
          </NavLink>
          <NavLink to="/spheres" style={{ marginRight: 10 }}>
            Spheres
          </NavLink>
          <NavLink to="/tree">
            Tree
          </NavLink>
        </nav>

        <Switch>
          <Route path="/barchart" component={BarChart} />
          <Route path="/spheres" component={SphereDemo} />
          <Route path="/tree" component={TreeDemo} />
          {/* default route */}
          <Route path="/" exact component={BarChart} />
        </Switch>
      </div>
    </Router>
  );
}

export default App;

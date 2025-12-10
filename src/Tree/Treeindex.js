// src/Tree/Treeindex.js

import React, { Component } from "react";
import data from "./data";
import Tree from "./Tree";

class TreeDemo extends Component {
  state = {
    data,
    width: 800,
    height: 600,
  };

  render() {
    const { data, width, height } = this.state;
    return <Tree data={data} width={width} height={height} />;
  }
}

export default TreeDemo;

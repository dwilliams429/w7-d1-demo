// src/Tree/NodesMove.js
import React, { Fragment } from "react";
import { Group } from "@visx/group";
import { NodeGroup } from "react-move";
import Node from "./Node";
import { findCollapsedParent, getTopLeft } from "./utils";

function NodesMove({
  nodes,
  layout,
  orientation,
  onNodeClick = () => {}, // default so clicks never crash
}) {
  return (
    <NodeGroup
      data={nodes}
      keyAccessor={(d) => d.data.name}
      start={(node) => {
        const parentTopLeft = getTopLeft(
          node.parent || { x: 0, y: 0 },
          layout,
          orientation
        );

        return {
          top: parentTopLeft.top,
          left: parentTopLeft.left,
          opacity: 0,
        };
      }}
      enter={(node) => {
        const topLeft = getTopLeft(node, layout, orientation);

        return {
          top: [topLeft.top],
          left: [topLeft.left],
          opacity: [1],
          timing: { duration: 500 },
        };
      }}
      update={(node) => {
        const collapsedParent = findCollapsedParent(node);

        if (collapsedParent) {
          const topLeft = getTopLeft(collapsedParent, layout, orientation);

          return {
            top: [topLeft.top],
            left: [topLeft.left],
            opacity: [0],
            timing: { duration: 500 },
          };
        }

        const topLeft = getTopLeft(node, layout, orientation);

        return {
          top: [topLeft.top],
          left: [topLeft.left],
          opacity: [1],
          timing: { duration: 500 },
        };
      }}
      leave={(node) => {
        const collapsedParent = findCollapsedParent(node);

        const topLeft = getTopLeft(
          collapsedParent || node.parent || { x: 0, y: 0 },
          layout,
          orientation
        );

        return {
          top: [topLeft.top],
          left: [topLeft.left],
          opacity: [0],
          timing: { duration: 500 },
        };
      }}
    >
      {(nodes) => (
        <Fragment>
          {nodes.map((node) => (
            <Group
              key={node.key}
              top={node.state.top}
              left={node.state.left}
              opacity={node.state.opacity}
            >
              <Node
                node={node.data}
                layout={layout}
                orientation={orientation}
                onClick={() => onNodeClick(node.data)}
              />
            </Group>
          ))}
        </Fragment>
      )}
    </NodeGroup>
  );
}

export default NodesMove;

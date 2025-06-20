import React from 'react';
import Graph from 'react-vis-graph-wrapper';

export default function GraphView() {
    const graph = {
        nodes: [
            { id: 1, label: 'Node 1', title: "This is node 1", shape: "circle" },
            { id: 2, label: 'Node 2' , title: "This is node 2", shape: "circle"},
            { id: 3, label: 'Node 3' , title: "This is node 3", shape: "circle"},
            { id: 4, label: 'Node 4' , shape: "circle"},
            { id: 5, label: 'Node 5' , shape: "circle"},
            { id: 6, label: 'Node 6', shape: "circle" },
            { id: 7, label: 'Node 7', shape: "circle" },
            { id: 8, label: 'Node 8' , shape: "circle"},
            { id: 9, label: 'Node 9' , shape: "circle"},
        ],
        edges: [
            { from: 1, to: 2 },
            { from: 2, to: 3 },
            { from: 1, to: 3 },
            { from: 1, to: 1 },
        ],
    };
    
    const options = {
        
        height: "900px",

        physics: {
            enabled: true
        },
        edges: {
            color: "yellow"
        }
    };
    
    return (
        <div className='container'>
            <Graph
                graph={graph}
                options={options}
            />
        </div>
    );
}
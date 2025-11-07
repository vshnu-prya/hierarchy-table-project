import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [rows, setRows] = useState([
    {
      id: 1,
      label: "Electronics",
      value: 1500,
      original: 1500,
      children: [
        { id: 2, label: "Phones", value: 800, original: 800, children: [] },
        { id: 3, label: "Laptops", value: 700, original: 700, children: [] },
      ],
    },
    {
      id: 4,
      label: "Furniture",
      value: 1000,
      original: 1000,
      children: [
        { id: 5, label: "Tables", value: 300, original: 300, children: [] },
        { id: 6, label: "Chairs", value: 700, original: 700, children: [] },
      ],
    },
  ]);

  const findRow = (list, id) => {
    for (let item of list) {
      if (item.id === id) return item;
      if (item.children.length) {
        const found = findRow(item.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const updateParentTotals = (list) => {
    for (let item of list) {
      if (item.children.length) {
        let total = 0;
        item.children.forEach((child) => {
          total += child.value;
        });
        item.value = total;
        updateParentTotals(item.children); 
      }
    }
  };

  const variance = (orig, val) => {
    if (orig === 0) return val === 0 ? "0.00" : "Infinity";
    return (((val - orig) / orig) * 100).toFixed(2);
  };

  const updateValue = (id, mode, input) => {
    const newRows = [...rows];
    const row = findRow(newRows, id);

    if (mode === "%") {
      if (!isNaN(input)) {
        row.value += row.value * (input / 100);
      }
    } else if (mode === "val") {
      if (!isNaN(input)) {
        if (row.children.length) {
          const totalBefore = row.children.reduce((sum, c) => sum + c.value, 0);
          if (totalBefore > 0) {
            row.children.forEach((c) => {
              const ratio = c.value / totalBefore;
              c.value = input * ratio;
            });
          }
        } else {
          row.value = input;
        }
      }
    }

    updateParentTotals(newRows); 
    setRows(newRows);
  };

  const grandTotal = rows.reduce((sum, r) => sum + r.value, 0);

  return (
    <div>
      <h2>Hierarchy Table Project</h2>
      <table
        border="1"
        cellPadding="6"
        style={{ borderCollapse: "collapse", width: "100%" }}
      >
        <thead>
          <tr>
            <th>Label</th>
            <th>Value</th>
            <th>Input</th>
            <th>Buttons</th>
            <th>Variance %</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <Row
              key={r.id}
              row={r}
              level={0}
              updateValue={updateValue}
              variance={variance}
            />
          ))}
        </tbody>
      </table>
      <h3>Grand Total: {grandTotal.toFixed(2)}</h3>
    </div>
  );
}

function Row({ row, level, updateValue, variance }) {
  const [input, setInput] = useState("");

  const handleInputChange = (e) => {
    const value = e.target.value;
    if (value === "") {
      alert("Input cannot be empty");
    } else if (!isNaN(value)) {
      setInput(value);
    }
  };

  return (
    <>
      <tr>
        <td>{row.label}</td>
        <td>{row.value.toFixed(2)}</td>
        <td>
          <input
            type="number"
            value={input}
            onChange={handleInputChange}
            placeholder="Enter number"
          />
        </td>
        <td>
          <button
            onClick={() => {
              const numInput = Number(input);
              if (input.trim() === "") {
                alert("Input cannot be empty");
                return;
              }

              if (!isNaN(numInput)) {
                updateValue(row.id, "%", numInput);
                setInput("");
              }
            }}
          >
            Allocation %
          </button>
          <button
            onClick={() => {
              const numInput = Number(input);
              if (input.trim() === "") {
                alert("Input cannot be empty");
                return;
              }

              if (!isNaN(numInput)) {
                updateValue(row.id, "val", numInput);
                setInput("");
              }
            }}
          >
            Allocation Val
          </button>
        </td>
        <td>{variance(row.original, row.value)}%</td>
      </tr>

      {row.children.map((child) => (
        <Row
          key={child.id}
          row={child}
          level={level + 1}
          updateValue={updateValue}
          variance={variance}
        />
      ))}
    </>
  );
}

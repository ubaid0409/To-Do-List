import React, { useState, useEffect } from 'react';
import { Link } from "react-router-dom";

export default function App() {
  const [list, setList] = useState("");
  const [items, setItems] = useState([]);
  const [editItem, setEditItem] = useState(null);
  const [ws, setWs] = useState(null);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8081");
    setWs(socket);

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "updateItems") {
        setItems(data.items);
      }
    };

    return () => socket.close();
  }, []);

  function handleAdd() {
    if (!list.trim()) return;

    let updated;
    if (editItem !== null) {
      updated = [...items];
      updated[editItem].text = list;

      ws.send(JSON.stringify({
        type: "updateItem",
        index: editItem,
        text: list,
        items: updated
      }));

      setEditItem(null);
    } else {
      updated = [...items, { text: list }];
      ws.send(JSON.stringify({
        type: "addItem",
        text: list,
        items: updated
      }));
    }

    setList("");
  }

  function handleEdit(index) {
    setList(items[index].text);
    setEditItem(index);
  }

  function handleDelete(index) {
    const deletedText = items[index].text;
    const updated = items.filter((_, i) => i !== index);

    ws.send(JSON.stringify({
      type: "deleteItem",
      text: deletedText,
      items: updated
    }));
  }

  return (
    <div className="max-h-screen bg-gray-100 flex justify-center p-4">
      <div className="bg-white p-4 rounded shadow w-full max-w-sm">
        <h1 className="text-4xl font-bold mt-3 ml-2">To-Do List (WebSocket)</h1>
        <Link to="/logs" className="text-blue-500 hover:text-blue-600 underline mt-2 inline-block ">
          View Action Logs
        </Link>
        <div>
          <input
            type="text"
            className="border-2 rounded-sm mt-5 ml-2"
            value={list}
            onChange={(e) => setList(e.target.value)}
            placeholder="Enter list..."
          />
          <button
            className="ml-3 border rounded-sm bg-blue-400 hover:bg-blue-500 cursor-pointer w-20"
            onClick={handleAdd}
          >
            {editItem !== null ? "Update" : "Add"}
          </button>
        </div>

        <ul>
          {items.length === 0 && <p className="text-gray-500 text-center">No items yet...</p>}
          {items.map((item, index) => (
            <li key={index} className="flex justify-between items-center mb-2 bg-gray-50 p-2 rounded mt-4">
              {item.text}
              <div className="flex gap-2">
                <button
                  className="ml-3 border-1 rounded-sm bg-blue-400 hover:bg-blue-500 cursor-pointer w-20"
                  onClick={() => handleEdit(index)}
                >
                  Edit
                </button>
                <button
                  className="ml-3 border-1 rounded-sm bg-blue-400 hover:bg-blue-500 cursor-pointer w-20"
                  onClick={() => handleDelete(index)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

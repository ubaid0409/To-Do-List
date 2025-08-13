import React, { useEffect, useState } from "react";

export default function Logs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8081");

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "updateLogs") {
        setLogs(data.logs); // full replacement from server
      }
    };

    return () => socket.close();
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Action Logs</h1>
      {logs.length === 0 ? (
        <p className="text-gray-500">No actions yet...</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {logs.map((log, index) => (
            <li key={index} className="bg-gray-100 p-2 rounded">
              <strong>{log.action}</strong> - {log.text} at {log.time}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

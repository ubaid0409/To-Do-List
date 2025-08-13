import WebSocket, { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8081 });
console.log("✅ WebSocket server running on ws://localhost:8081");

let items = [];
let logs = [];

function broadcast(data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  });
}

wss.on("connection", (ws) => {
  // Send current state to new client
  ws.send(JSON.stringify({ type: "updateItems", items }));
  ws.send(JSON.stringify({ type: "updateLogs", logs }));

  ws.on("message", (message) => {
    const data = JSON.parse(message);
    let actionText = "";

    if (data.type === "addItem") {
      items = data.items;
      actionText = `Added "${data.text}"`;
    } 
    else if (data.type === "updateItem") {
      items = data.items;
      actionText = `Updated "${data.text}"`;
    } 
    else if (data.type === "deleteItem") {
      items = data.items;
      actionText = `Deleted "${data.text}"`;
    }

    if (actionText) {
      logs.push({ action: data.type, text: data.text, time: new Date().toLocaleTimeString() });
    }

    broadcast({ type: "updateItems", items });
    broadcast({ type: "updateLogs", logs });
  });
});

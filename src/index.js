import express from "express";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { WebSocketServer } from "ws";

var app = express();
var server = createServer(app);
var wss = new WebSocketServer({ server });

var clients = new Map();

wss.on("connection", function connHandler(ws) {
  var clientId = randomUUID();
  ws.id = clientId;
  clients.set(clientId, ws);

  console.log("Client connected: ", clientId);

  ws.send(
    JSON.stringify({
      type: "pong",
      message: "Connected",
      clientId,
    }),
  );

  ws.on("close", function closeHandler() {
    console.log("Client left");
  });
});

app.get("/", function healthHandler(req, res) {
  res.send(200);
});

server.listen(3000, function serverListener() {
  console.log("Server is listening on 3000");
});

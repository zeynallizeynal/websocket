import express from "express";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { cwd } from "node:process";
import { WebSocketServer } from "ws";
import pinoHttp from "pino-http";

import { logger } from "./logger.js";

const app = express();
app.set("view engine", "pug");

// middlewares
app.use(express.static(path.join(cwd(), "public")));
app.use(pinoHttp({ logger }));

app.get("/", function homePageHandler(req, res) {
  res.render("index", { title: "Express Websockets" });
});

const server = createServer(app);
const wss = new WebSocketServer({ noServer: true });

const users = {};
const clients = {};

function deleteUser(id) {
  users[id].disconnectedAt = new Date().toISOString();
  delete clients[id];
}

function createUser(id, obj, ws) {
  users[id] = {
    ...obj,
    connectedAt: new Date().toISOString(),
  };
  clients[id] = ws;
}

server.on("upgrade", function serverUpgradeRequest(req, socket, head) {
  const { searchParams } = new URL(req.url);
  const username = searchParams.get("username") || "";
  if (!username) {
    socket.emit("error", {
      message: "Username is required",
    });
    socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, function wsUpgradeHandler(ws) {
    const clientId = randomUUID();
    ws.id = clientId;
    createUser(clientId, { username }, ws);

    console.log("Client connected: ", clientId);

    ws.send(
      JSON.stringify({
        type: "upgrade",
        message: "connection successful",
        clientId,
      }),
    );

    ws.on("close", function closeListener() {
      console.log("Client disconnected: ", clientId);
      deleteUser(clientId);
    });
  });
});

server.listen(3000, function serverListener() {
  console.log("Server is listening on 3000");
  console.log("http://localhost:3000/");
});

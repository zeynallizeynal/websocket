import express from "express";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import path from "node:path";
import { cwd } from "node:process";
import { WebSocketServer } from "ws";

var app = express();
app.set("view engine", "pug");
app.use(express.static(path.join(cwd(), "public")));

app.get("/", function homePageHandler(req, res) {
  res.render("index", { title: "Express Websockets" });
});

var server = createServer(app);
var wss = new WebSocketServer({ noServer: true });

var chats = {}; // [clientId, chatObject]
var users = {};
var clients = {};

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
  var { searchParams } = new URL(req.url);
  var username = searchParams.get("username") || "";
  if (!username) {
    socket.emit("error", {
      message: "Username is required",
    });
    socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, function wsUpgradeHandler(ws) {
    var clientId = randomUUID();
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

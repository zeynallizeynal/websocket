import { randomUUID } from "node:crypto";
import { logger } from "../logger.js";
import { UserRepository } from "../user/repository.js";
import { WebSocketErrors } from "./error.js";

export const clients = {};
export const handlers = {
  "users.list": UserRepository.findAll,
};

export function websocketUpgrader(wss) {
  return function (req, socket, head) {
    var { searchParams } = new URL(req.url, "http://localhost:3000");
    var username = searchParams.get("username") || "";
    if (!username) {
      socket.emit("error", {
        message: "Username is required",
      });
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, async function wsUpgradeHandler(ws) {
      const clientId = randomUUID();
      ws.id = clientId;

      clients[clientId] = ws;

      logger.info("Client connected: %s", clientId);

      ws_initLoad(ws);

      ws.send(
        JSON.stringify({
          type: "upgrade",
          message: "connection successful",
          clientId,
        }),
      );

      ws.on("close", function closeListener() {
        logger.info("Client disconnected: ", clientId);
        delete clients[clientId];
      });
    });
  };
}

async function ws_initLoad(ws) {
  const { rows: users } = await UserRepository.findAll();

  ws_sendMessage(ws, "init_load", {
    users,
  });
}

export function ws_sendMessage(ws, type, data) {
  const res = {
    type,
    data: {
      ...data
    },
  };

  ws.send(JSON.stringify(res));
}

export function ws_sendError(ws, error) {
  ws.send(
    JSON.stringify({
      type: "error",
      code: error.code || WebSocketErrors.BadMessage,
      error,
    }),
  );
}

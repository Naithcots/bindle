import type { RoomMessage } from "@repo/types/websockets";
import type { WebSocket } from "ws";

const rooms = new Map<string, Set<WebSocket>>();

function getRoomKey(type: "channel" | "conversation", id: string) {
  if (type === "channel") return `channel_${id}`;
  else return `conversation_${id}`;
}

export function subscribe({
  socket,
  type,
  id,
}: {
  socket: WebSocket;
  type: "channel" | "conversation";
  id: string;
}) {
  const roomKey = getRoomKey(type, id);
  const room = rooms.get(roomKey);

  if (room) {
    room.add(socket);
  } else {
    rooms.set(roomKey, new Set([socket]));
  }
}

export function unsubscribe({
  socket,
  type,
  id,
}: {
  socket: WebSocket;
  type: "channel" | "conversation";
  id: string;
}) {
  const roomKey = getRoomKey(type, id);
  const room = rooms.get(roomKey);

  if (room) {
    room.delete(socket);
    if (room.size === 0) {
      rooms.delete(roomKey);
    }
  }
}

export function unsubscribeAll(socket: WebSocket) {
  rooms.forEach((sockets, roomKey) => {
    if (sockets.has(socket)) {
      sockets.delete(socket);
      if (sockets.size === 0) {
        rooms.delete(roomKey);
      }
    }
  });
}

export function broadcast({
  message,
  room,
}: {
  message: RoomMessage;
  room: { id: string; type: "channel" | "conversation" };
}) {
  const roomKey = getRoomKey(room.type, room.id);
  const sockets = rooms.get(roomKey);

  console.log(`Broadcasting to room ${roomKey}, connections: ${sockets?.size}`);

  if (!sockets) return;

  const data = JSON.stringify(message);
  sockets.forEach((socket) => {
    socket.send(data);
  });
}

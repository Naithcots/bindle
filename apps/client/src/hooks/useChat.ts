import type {
  ClientToServerMessage,
  ServerToClientMessage,
} from "@repo/types/ws";
import { useEffect, useRef } from "react";

interface ChatHookProps {
  options: { id: string; type: "channel" | "conversation" };
  actions: {
    onJoin?: () => void;
    onLeave?: () => void;
    onMessage: (message: ServerToClientMessage) => void;
  };
}

export default function useChat({ options, actions }: ChatHookProps) {
  const wsRef = useRef<WebSocket>(null);

  useEffect(() => {
    if (wsRef.current) return;
    const ws = new WebSocket(import.meta.env.VITE_WS_URL!);

    ws.onopen = () => {
      console.log("WebSocket connection established");
      wsRef.current = ws;
      actions.onJoin?.();
      const data: ClientToServerMessage = {
        type: "room:join",
        payload: {
          type: options.type,
          id: options.id,
        },
      };
      ws.send(JSON.stringify(data));
    };

    ws.onmessage = async (event) => {
      const data: ServerToClientMessage = JSON.parse(event.data);
      console.log("Message received:", data);
      actions.onMessage(data);
    };

    ws.onclose = () => {
      console.log("WebSocket connection closed");
      wsRef.current = null;
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
      wsRef.current = null;
    };

    return () => {
      if (ws.readyState !== WebSocket.OPEN) return;
      console.log("WebSocket connection closing");
      const data: ClientToServerMessage = {
        type: "room:leave",
        payload: {
          type: options.type,
          id: options.id,
        },
      };
      actions.onLeave?.();
      ws.send(JSON.stringify(data));
      ws.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return wsRef;
}

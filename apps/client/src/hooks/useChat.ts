import type {
  ClientToServerMessage,
  ServerToClientMessage,
} from "@repo/types/ws";
import { useEffect, useRef } from "react";

type ChannelChat = {
  type: "channel";
  channelId: string;
};

type ConversationChat = {
  type: "conversation";
  conversationId: string;
};

type ChatType = ChannelChat | ConversationChat;

interface ChatHookProps {
  options: ChatType;
  actions: {
    onJoin?: () => void;
    onLeave?: () => void;
    onNewMessage: (message: ServerToClientMessage["payload"]) => void;
  };
}

export default function useChat({ options, actions }: ChatHookProps) {
  const wsRef = useRef<WebSocket>(null);

  const emit = (data: ClientToServerMessage) => {
    wsRef.current?.send(JSON.stringify(data));
  };

  useEffect(() => {
    const ws = new WebSocket(import.meta.env.VITE_WS_URL!);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connection established");
      actions.onJoin?.();
      let data: ClientToServerMessage;
      switch (options.type) {
        case "channel":
          data = {
            type: "channel:join",
            payload: {
              channelId: options.channelId,
              token: localStorage.getItem("token")!,
            },
          };
          break;
        case "conversation":
          data = {
            type: "conversation:join",
            payload: {
              conversationId: options.conversationId,
              token: localStorage.getItem("token")!,
            },
          };
          break;
      }
      ws.send(JSON.stringify(data));
    };

    ws.onmessage = async (event) => {
      const data: ServerToClientMessage = JSON.parse(event.data);
      console.log("Message received:", data);
      actions.onNewMessage(data.payload);
    };

    ws.onclose = () => {
      console.log("WebSocket connection closed");
      // const data: ClientToServerMessage = {
      //   type: "channel:leave",
      //   payload: { channelId },
      // };
      // ws.send(JSON.stringify(data));
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    return () => {
      if (ws.readyState !== WebSocket.OPEN) return;
      console.log("WebSocket connection closing");
      let data: ClientToServerMessage;
      switch (options.type) {
        case "channel":
          data = {
            type: "channel:leave",
            payload: { channelId: options.channelId },
          };
          break;
        case "conversation":
          data = {
            type: "conversation:leave",
            payload: { conversationId: options.conversationId },
          };
          break;
      }
      actions.onLeave?.();
      ws.send(JSON.stringify(data));
      ws.close();
    };
  }, [actions, options]);

  return { wsRef, emit };
}

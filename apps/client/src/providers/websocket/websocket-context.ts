import { createContext, useContext } from "react";

export type ReadyState = "CONNECTING" | "OPEN" | "CLOSING" | "CLOSED" | "ERROR";

type WebsocketContext = {
  send: (data: unknown) => void;
  subscribe: (listener: (ev: MessageEvent) => void) => () => void;
  readyState: ReadyState;
};

export const WebsocketContext = createContext<WebsocketContext | null>(null);

export function useWebsocket() {
  const context = useContext(WebsocketContext);
  if (!context) {
    throw new Error("useWebsocket must be used within a WebsocketProvider");
  }
  return context;
}

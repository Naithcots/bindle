import { useCallback, useEffect, useRef, useState } from "react";
import { type ReadyState, WebsocketContext } from "./websocket-context";

interface WebsocketProviderProps {
  url: string;
  children: React.ReactNode;
  maxReconnectCount?: number;
}

export function WebsocketProvider({
  url,
  children,
  maxReconnectCount = Infinity,
}: WebsocketProviderProps) {
  const socket = useRef<WebSocket>(null);
  const manuallyClosed = useRef(false);
  const reconnectAttempt = useRef(0);
  const sendQueue = useRef<unknown[]>([]);
  const [readyState, setReadyState] = useState<ReadyState>("CLOSED");

  const connect = useCallback(() => {
    setReadyState("CONNECTING");
    const ws = new WebSocket(url);
    socket.current = ws;
    manuallyClosed.current = false;

    ws.onopen = () => {
      reconnectAttempt.current = 0;
      setReadyState("OPEN");

      sendQueue.current.forEach((message) => {
        try {
          ws.send(JSON.stringify(message));
        } catch {
          console.error("Failed to send queued message:", message);
        }
      });
    };

    ws.onclose = () => {
      socket.current = null;
      if (manuallyClosed.current) {
        setReadyState("CLOSED");
        return;
      }

      setReadyState("CONNECTING");
      if (reconnectAttempt.current < maxReconnectCount) {
        const delay = Math.min(1000 * 2 ** reconnectAttempt.current, 30_000);
        reconnectAttempt.current += 1;
        setTimeout(() => {
          connect();
        }, delay);
      } else {
        setReadyState("CLOSED");
      }
    };

    ws.onerror = () => {
      setReadyState("ERROR");
    };
  }, [url, maxReconnectCount]);

  const disconnect = useCallback(() => {
    manuallyClosed.current = true;
    if (socket.current && socket.current.readyState === WebSocket.OPEN) {
      socket.current.close();
    }
  }, []);

  useEffect(() => {
    connect();
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  const send = useCallback((data: unknown) => {
    if (socket.current && socket.current.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify(data));
    } else {
      sendQueue.current.push(data);
    }
  }, []);

  const subscribe = useCallback((listener: (ev: MessageEvent) => void) => {
    if (!socket.current) {
      console.warn("WebSocket is not connected");
      return () => {};
    }
    socket.current.addEventListener("message", listener);
    return () => {
      socket.current?.removeEventListener("message", listener);
    };
  }, []);

  return (
    <WebsocketContext.Provider value={{ readyState, send, subscribe }}>
      {children}
    </WebsocketContext.Provider>
  );
}

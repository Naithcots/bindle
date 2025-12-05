import { useEffect, useEffectEvent, useMemo } from "react";
import { useWebsocket } from "../providers/websocket/websocket-context";
import type {
  ClientToServerMessage,
  ServerToClientMessage,
} from "@repo/types/websockets";

interface ChatHookProps {
  options: { id: string; type: "channel" | "conversation" };
  actions: {
    onJoin?: () => void;
    onLeave?: () => void;
    onMessage: (message: ServerToClientMessage) => void;
  };
}

export default function useChat({ options, actions }: ChatHookProps) {
  const { subscribe, send } = useWebsocket();

  const joinMessage: ClientToServerMessage = useMemo(
    () => ({
      type: "room:join",
      payload: {
        id: options.id,
        type: options.type,
      },
    }),
    [options.id, options.type],
  );

  const leaveMessage: ClientToServerMessage = useMemo(
    () => ({
      type: "room:leave",
      payload: {
        id: options.id,
        type: options.type,
      },
    }),
    [options.id, options.type],
  );

  const handleEvent = useEffectEvent((ev: MessageEvent<string>) => {
    const data = JSON.parse(ev.data);
    actions.onMessage(data);
  });

  useEffect(() => {
    send(joinMessage);

    const unsub = subscribe(handleEvent);
    return () => {
      send(leaveMessage);
      unsub();
    };
  }, [send, subscribe, joinMessage, leaveMessage]);
}

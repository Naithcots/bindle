import { type ReactNode, useEffect, useEffectEvent } from "react";
import { io } from "socket.io-client";
import { getAuthToken } from "../auth/auth-context";
import { SocketContext } from "./socket-context";

const url = import.meta.env.PROD ? undefined : import.meta.env.VITE_API_URL;

export const socket = io(url, {
  autoConnect: false,
  auth: { token: getAuthToken() },
});

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const onConnect = useEffectEvent(() => {
    console.log("socket connected!");
  });

  const onDisconnect = useEffectEvent(() => {
    console.log("socket connected!");
  });

  useEffect(() => {
    socket.connect();

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);

      socket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};

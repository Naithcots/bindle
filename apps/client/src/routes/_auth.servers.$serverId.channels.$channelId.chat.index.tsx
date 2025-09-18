import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { SendHorizonalIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { trpcQuery } from "../../lib/trpc";
import { useAuth } from "../providers/auth/auth-context";

export const Route = createFileRoute(
  "/_auth/servers/$serverId/channels/$channelId/chat/",
)({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <article className="flex grow flex-col overflow-hidden px-4 pt-2 pb-4">
      <section className="flex grow flex-col gap-y-4 overflow-auto">
        <Messages />
      </section>
      <section className="mt-4">
        <MessageInput />
      </section>
    </article>
  );
}

function Messages() {
  const { user } = useAuth();
  const { channelId } = Route.useParams();
  const { data: messages = [] } = useQuery(
    trpcQuery.channels.messages.queryOptions({ channelId }),
  );

  return (
    <>
      {messages.length === 0 && (
        <p className="text-center text-gray-500">
          No messages yet. Start the conversation!
        </p>
      )}
      {messages.map((message) => (
        <div key={message.id}>
          <div className="mb-1 flex items-center gap-2">
            <span
              className={`font-bold ${message.authorId === user?.id ? "text-primary" : ""}`}
            >
              {message.sender?.nickname ?? "?"}
            </span>
            <span className="opacity-35">
              ({new Date(message.createdAt).toLocaleTimeString()})
            </span>
          </div>
          <div>{message.content}</div>
        </div>
      ))}
      {/* {[...Array(100)].map((_, i) => (
        <div key={i}>
          <div className="mb-1 flex items-center gap-2">
            <span className={`font-bold`}>{"User" + (i + 1)}</span>
            <span className="opacity-35">
              ({new Date().toLocaleTimeString()})
            </span>
          </div>
          <div>{"Message content for user " + (i + 1)}</div>
        </div>
      ))} */}
    </>
  );
}

function MessageInput() {
  const { channelId } = Route.useParams();
  const [input, setInput] = useState("");
  const wsRef = useRef<WebSocket>(null);

  const handleSend = () => {
    if (input.trim().length === 0) return;
    wsRef.current?.send(
      JSON.stringify({
        type: "sendMessageToChannel",
        payload: { channelId, message: input },
      }),
    );
    setInput("");
  };

  useEffect(() => {
    const ws = new WebSocket(import.meta.env.VITE_WS_URL!);

    ws.onopen = () => {
      console.log("WebSocket connection established");
      ws.send(
        JSON.stringify({
          type: "joinChannel",
          payload: { channelId, token: localStorage.getItem("token") },
        }),
      );
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("Received message:", data);
      // Handle incoming messages as needed
    };

    ws.onclose = () => {
      console.log("WebSocket connection closed");
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    wsRef.current = ws;

    return () => {
      // ws.send(JSON.stringify({ type: "leaveChannel", payload: { channelId } }));
      if (ws.readyState === ws.OPEN) ws.close();
    };
  }, [channelId]);

  return (
    <div className="flex gap-x-3">
      <input
        type="text"
        name="message"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type your message..."
        className="d-input bg-base-200 w-full"
        onKeyUp={(e) => {
          if (e.key === "Enter") {
            handleSend();
          }
        }}
      />
      <button onClick={handleSend} className="d-btn d-btn-circle d-btn-accent">
        <span className="sr-only">Send message</span>
        <SendHorizonalIcon size={20} />
      </button>
    </div>
  );
}

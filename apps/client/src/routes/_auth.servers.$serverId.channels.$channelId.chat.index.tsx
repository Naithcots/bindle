import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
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
  const { channelId } = Route.useParams();
  const queryClient = useQueryClient();
  const wsRef = useRef<WebSocket>(null);

  const [pendingMessages, setPendingMessages] = useState<
    { id: string | null; tempId: string; content: string }[]
  >([]);
  const addPendingMessage = (tempId: string, content: string) => {
    setPendingMessages((prev) => [...prev, { id: null, tempId, content }]);
  };
  const removePendingMessage = (tempId: string) => {
    setPendingMessages((prev) => prev.filter((msg) => msg.tempId !== tempId));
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

    ws.onmessage = async (event) => {
      const data = JSON.parse(event.data) as { type: string; payload: unknown };
      console.log("Received message:", data);

      if (data.type === "newMessage") {
        await queryClient.invalidateQueries(
          trpcQuery.channels.messages.infiniteQueryFilter({
            channelId,
          }),
        );

        const message = data.payload as {
          tempId: string;
          content: string;
          id: string;
          authorId: string;
        };
        removePendingMessage(message.tempId);
      }
    };

    ws.onclose = () => {
      console.log("WebSocket connection closed");
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    wsRef.current = ws;

    return () => {
      if (ws.readyState === ws.OPEN) {
        ws.send(
          JSON.stringify({ type: "leaveChannel", payload: { channelId } }),
        );
        ws.close();
      }
    };
  }, [channelId]);

  return (
    <article className="flex grow flex-col overflow-hidden px-4 pt-2 pb-4">
      <section className="flex grow flex-col gap-y-4 overflow-auto">
        <Messages pendingMessages={pendingMessages} />
      </section>
      <section className="mt-4">
        <MessageInput wsRef={wsRef} addPendingMessage={addPendingMessage} />
      </section>
    </article>
  );
}

function Messages({
  pendingMessages,
}: {
  pendingMessages: { id: string | null; tempId: string; content: string }[];
}) {
  const { user } = useAuth();
  const { channelId } = Route.useParams();
  const { data: messages } = useInfiniteQuery(
    trpcQuery.channels.messages.infiniteQueryOptions(
      {
        channelId,
        limit: 50,
        cursor: null,
      },
      { getNextPageParam: (lastPage) => lastPage.at(-1)?.id ?? undefined },
    ),
  );

  console.log(messages);

  return (
    <>
      {messages?.pages.length === 0 && (
        <p className="text-center text-gray-500">
          No messages yet. Start the conversation!
        </p>
      )}
      {messages?.pages.map((page) =>
        page.map((message) => (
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
        )),
      )}
      {pendingMessages.map((msg) => (
        <div key={msg.tempId} className="opacity-50">
          <div className="mb-1 flex items-center gap-2">
            <span className={`font-bold ${user ? "text-primary" : ""}`}>
              {user?.profile.nickname ?? "You"}
            </span>
            <span className="opacity-35">(sending...)</span>
          </div>
          <div>{msg.content}</div>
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

function MessageInput({
  wsRef,
  addPendingMessage,
}: {
  wsRef: React.RefObject<WebSocket | null>;
  addPendingMessage: (tempId: string, content: string) => void;
}) {
  const { channelId } = Route.useParams();
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (input.trim().length === 0) return;
    const tempId = Math.random().toString(36).substring(2, 5);
    wsRef?.current?.send(
      JSON.stringify({
        type: "sendMessageToChannel",
        payload: { channelId, content: input, tempId },
      }),
    );
    addPendingMessage(tempId, input);
    setInput("");
  };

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

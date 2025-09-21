import { type ClientToServerMessage } from "@repo/types/ws";
import { SendHorizontalIcon } from "lucide-react";
import { useState } from "react";

export default function MessageInput({
  wsRef,
  channelId,
  addPendingMessage,
}: {
  wsRef: React.RefObject<WebSocket | null>;
  channelId: string;
  addPendingMessage: (tempId: string, content: string) => void;
}) {
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (input.trim().length === 0) return;
    const tempId = Math.random().toString(36).substring(2, 5);
    const data: ClientToServerMessage = {
      type: "channel:message:send",
      payload: { channelId, content: input, tempId },
    };
    wsRef?.current?.send(JSON.stringify(data));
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
        <SendHorizontalIcon size={20} />
      </button>
    </div>
  );
}

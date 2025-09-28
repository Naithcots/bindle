import { SendHorizontalIcon } from "lucide-react";
import { useState } from "react";

interface MessageInputProps {
  onSend: (content: string) => void;
}

export default function MessageInput({ onSend }: MessageInputProps) {
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (input.trim().length === 0) return;
    onSend(input);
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

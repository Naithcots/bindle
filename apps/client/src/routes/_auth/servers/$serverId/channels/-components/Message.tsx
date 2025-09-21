interface MessageProps {
  sender: {
    isOwner: boolean;
    nickname: string;
    avatarUrl?: string;
  };
  content: string[];
  createdAt: string;
}

export default function Message({ content, sender, createdAt }: MessageProps) {
  return (
    <article className="flex gap-x-3">
      <div className="d-avatar d-avatar-placeholder">
        <div
          className={`${sender.isOwner ? "bg-primary text-primary-content" : "bg-neutral text-neutral-content"} h-10 w-10 rounded-full`}
        >
          {sender.avatarUrl ? (
            <img src={sender.avatarUrl} />
          ) : (
            <span className="text-sm font-bold select-none">
              {sender.nickname.substring(0, 2).toUpperCase()}
            </span>
          )}
        </div>
      </div>
      <div>
        <p className={`font-semibold ${sender.isOwner ? "text-primary" : ""}`}>
          {sender.nickname}{" "}
          <span className="text-base-content text-xs opacity-35">
            ({new Date(createdAt).toLocaleTimeString()})
          </span>
        </p>
        {content.map((text, index) => (
          <p key={index}>{text}</p>
        ))}
      </div>
    </article>
  );
}

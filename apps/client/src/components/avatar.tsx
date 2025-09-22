interface AvatarProps {
  nickname: string;
  src: string | null;
}

export default function Avatar({ nickname, src }: AvatarProps) {
  return (
    <article className="d-avatar d-avatar-placeholder">
      <div className="bg-primary h-10 w-10 rounded-full">
        {src ? (
          <img src={src} alt="Avatar Image" />
        ) : (
          <span className="font-semibold">
            {nickname.substring(0, 2).toUpperCase()}
          </span>
        )}
      </div>
    </article>
  );
}

import Avatar from "../../../../../components/avatar";

interface FriendCardProps {
  nickname: string;
  avatarUrl: string | null;
  children?: React.ReactNode;
}

export default function FriendCard({
  nickname,
  avatarUrl = null,
  children,
}: FriendCardProps) {
  return (
    <article className="d-card d-card-xs bg-base-200 p-2">
      <div className="d-card-body">
        <Avatar name={nickname} src={avatarUrl} size="lg" className="mx-auto" />
        <p className="text-center font-semibold">{nickname}</p>
      </div>
      {children && <div className="d-card-actions">{children}</div>}
    </article>
  );
}

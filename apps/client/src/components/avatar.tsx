interface AvatarProps {
  text: string;
  src: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export default function Avatar({
  text: name,
  src,
  size = "md",
  className = "",
}: AvatarProps) {
  const sizeClass = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-12 w-12",
    xl: "h-14 w-14",
  }[size];

  return (
    <div className={`d-avatar d-avatar-placeholder ${className}`}>
      <div className={`bg-primary ${sizeClass} rounded-full`}>
        {src ? (
          <img src={src} alt="Avatar" />
        ) : (
          <span className="font-semibold">
            {name.substring(0, 2).toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
}

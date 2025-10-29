import { MoreHorizontalIcon, PencilIcon, TrashIcon } from "lucide-react";

interface PopupProps {
  disabled?: boolean;
  isAuthor: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onMore: () => void;
}

export default function MessageGroupPopup({
  disabled = false,
  isAuthor,
  onEdit,
  onDelete,
  onMore,
}: PopupProps) {
  return (
    <div className="absolute top-0 right-4 hidden -translate-y-1/2 space-x-1 group-hover:block group-focus:block">
      {isAuthor && (
        <button
          type="button"
          disabled={disabled}
          className="d-btn d-btn-square d-btn-sm d-btn-accent"
          onClick={onEdit}
        >
          <PencilIcon size={16} />
        </button>
      )}
      {isAuthor && (
        <button
          type="button"
          disabled={disabled}
          className="d-btn d-btn-square d-btn-sm d-btn-error"
          onClick={onDelete}
        >
          <TrashIcon size={16} />
        </button>
      )}
      <button
        type="button"
        disabled={disabled}
        className="d-btn d-btn-square d-btn-sm d-btn-info"
        onClick={onMore}
      >
        <MoreHorizontalIcon size={16} />
      </button>
    </div>
  );
}

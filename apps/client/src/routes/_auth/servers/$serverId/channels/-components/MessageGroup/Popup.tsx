import { MoreHorizontalIcon, PencilIcon, TrashIcon } from "lucide-react";

interface PopupProps {
  onEdit: () => void;
  onDelete: () => void;
  onMore: () => void;
}

export default function MessageGroupPopup({
  onEdit,
  onDelete,
  onMore,
}: PopupProps) {
  return (
    <div className="absolute -top-1/4 right-4 hidden space-x-1 group-hover:block group-focus:block">
      <button
        className="d-btn d-btn-square d-btn-sm d-btn-accent"
        onClick={onEdit}
      >
        <PencilIcon size={16} />
      </button>
      <button
        className="d-btn d-btn-square d-btn-sm d-btn-error"
        onClick={onDelete}
      >
        <TrashIcon size={16} />
      </button>
      <button
        className="d-btn d-btn-square d-btn-sm d-btn-info"
        onClick={onMore}
      >
        <MoreHorizontalIcon size={16} />
      </button>
    </div>
  );
}

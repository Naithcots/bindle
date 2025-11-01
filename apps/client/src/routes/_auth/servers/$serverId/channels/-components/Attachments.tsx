import { FileIcon, X } from "lucide-react";

interface AttachmentsProps {
  data: { id: string; file: File }[];
  onRemove: (id: string) => void;
}

interface AttachmentProps {
  id: string;
  title: string;
  imgSrc?: string;
  onRemove: (id: string) => void;
}

function Attachment({ id, title, imgSrc, onRemove }: AttachmentProps) {
  return (
    <div className="group relative flex h-20 w-20 flex-col rounded-md border border-primary/50 bg-base-100 hover:bg-base-200">
      <button
        type="button"
        className="d-btn d-btn-error d-btn-square d-btn-xs absolute top-1 right-1 z-10 hidden group-hover:block"
        onClick={() => {
          onRemove(id);
          if (imgSrc) {
            URL.revokeObjectURL(imgSrc);
          }
        }}
      >
        <X size={20} className="mx-auto text-white" />
      </button>
      <div className="grid grow place-items-center overflow-hidden">
        {imgSrc ? <img src={imgSrc} alt={title} /> : <FileIcon size={40} />}
      </div>
      <span className="bg-base-300 p-1 font-semibold text-xs">{title}</span>
    </div>
  );
}

export default function Attachments({ data, onRemove }: AttachmentsProps) {
  const images = data
    .filter((attachment) => attachment.file.type.startsWith("image/"))
    .map((attachment) => {
      const url = URL.createObjectURL(attachment.file);
      return { attachment, url };
    });
  const otherFiles = data.filter(
    (attachment) => !attachment.file.type.startsWith("image/"),
  );

  return (
    <div className="flex gap-1">
      {images.map(({ attachment, url }) => (
        <Attachment
          key={attachment.id}
          id={attachment.id}
          title={attachment.file.name}
          imgSrc={url}
          onRemove={onRemove}
        />
      ))}
      {otherFiles.map((attachment) => (
        <Attachment
          key={attachment.id}
          id={attachment.id}
          title={attachment.file.name}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}

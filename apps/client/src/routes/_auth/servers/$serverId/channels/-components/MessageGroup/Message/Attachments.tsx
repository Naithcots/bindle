import { DownloadIcon, FileIcon } from "lucide-react";
import type { MessageGroup } from "@/types";

interface AttachmentsProps {
  data: MessageGroup["messages"][number]["attachments"];
}

export default function Attachments({ data }: AttachmentsProps) {
  const images = data.filter((att) => att.mimeType.startsWith("image/"));
  const otherFiles = data.filter((att) => !att.mimeType.startsWith("image/"));

  return (
    <article className="space-y-3">
      <section className="flex flex-wrap gap-1">
        {otherFiles.map((attachment) => (
          <section
            key={attachment.id}
            className="flex max-w-32 items-center gap-x-2 rounded-box border border-primary/50 p-2"
          >
            <FileIcon className="shrink-0" />
            <h2 className="line-clamp-1 font-semibold text-xs hover:underline">
              <a
                href={attachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className=""
              >
                {attachment.url.split("/").at(-1)}
              </a>
            </h2>
            <button
              type="button"
              className="d-btn d-btn-sm d-btn-square d-btn-primary ml-auto"
              onClick={() => {
                const link = document.createElement("a");
                link.href = attachment.url;
                link.download = attachment.url.split("/").at(-1) ?? "file";
                link.click();
              }}
            >
              <DownloadIcon />
            </button>
          </section>
        ))}
      </section>
      <section>
        {images.map((attachment) => (
          <div key={attachment.id} className="h-48 w-auto">
            <img
              src={attachment.url}
              alt="Attachment"
              height={192}
              className="h-full w-auto object-contain"
            />
          </div>
        ))}
      </section>
    </article>
  );
}

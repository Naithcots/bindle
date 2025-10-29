import { useMutation } from "@tanstack/react-query";
import { type RefObject, useMemo } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import uploadFile from "../../../../../../api/queries/uploadFile";

interface QuillEditorProps {
  ref: RefObject<ReactQuill | null>;
  defaultValue?: string;
  className?: string;
  onHandleEnter?: () => void;
}

export default function QuillEditor({
  ref,
  defaultValue,
  className,
  onHandleEnter = () => {},
}: QuillEditorProps) {
  const uploadFileMutation = useMutation({
    mutationKey: ["image-upload"],
    mutationFn: uploadFile,
  });

  const quillModules = useMemo(
    () => ({
      toolbar: {
        container: [
          // ["bold", "italic", "underline", "strike"],
          [{ list: "ordered" }, { list: "bullet" }],
          ["link", "image"],
          ["code-block"],
        ],
        handlers: {
          image: async () => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/*";
            input.click();

            input.onchange = async () => {
              const file = input.files?.[0];
              if (!file) return;

              let resourceUrl: string;
              try {
                const { url } = await uploadFileMutation.mutateAsync({
                  file,
                });
                resourceUrl = url;
              } catch {
                return;
              }

              const editor = ref.current?.getEditor();
              const range = editor?.getSelection(true);

              if (editor && range) {
                editor.insertEmbed(range.index, "image", resourceUrl);
                editor.setSelection(range.index + 1);
              }
            };
          },
        },
      },
      keyboard: {
        bindings: {
          handleEnter: {
            key: "Enter",
            handler: onHandleEnter,
          },
        },
      },
    }),
    [ref, uploadFileMutation, onHandleEnter],
  );

  return (
    <ReactQuill
      ref={ref}
      defaultValue={defaultValue}
      theme="snow"
      modules={quillModules}
      className={className}
    />
  );
}

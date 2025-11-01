import { CircleXIcon } from "lucide-react";

export default function DefaultError() {
  return (
    <div className="grid h-full w-full place-items-center">
      <div role="alert" className="d-alert d-alert-error">
        <CircleXIcon />
        <span className="font-semibold">
          An error occurred. Please try again later.
        </span>
      </div>
    </div>
  );
}

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./tooltip.module.css";

interface TooltipProps {
  children: React.ReactNode;
  text: string;
  offset?: number;
}

type TooltipState = {
  visible: boolean;
  top: number;
  left: number;
};

export default function Tooltip({ children, text, offset = 12 }: TooltipProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState>({
    visible: false,
    top: 0,
    left: 0,
  });

  const show = () => {
    if (!triggerRef.current) return;
    const triggerRect = triggerRef.current.getBoundingClientRect();

    setTooltip({
      visible: true,
      top: triggerRect.top + triggerRect.height / 2,
      left: triggerRect.right + offset,
    });
  };

  const hide = () => {
    setTooltip((prev) => ({ ...prev, visible: false }));
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onMouseEnter={show}
        onMouseLeave={hide}
      >
        {children}
      </button>
      {createPortal(
        <div
          style={{
            top: tooltip.top,
            left: tooltip.left,
          }}
          className={`${styles.tooltip} ${tooltip.visible ? styles.visible : ""}`}
        >
          {text}
        </div>,
        document.getElementById("tooltip-root") ?? document.body,
      )}
    </>
  );
}

import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import ReactLogo from "../assets/react.svg";
import styles from "./sidenav.module.css";

const Sidenav = () => {
  return (
    <nav className="flex">
      <div className="bg-base-300 border-base-100 md:rounded-box flex flex-col border p-2 md:m-2">
        <HomeLink />
        <div className="d-divider mt-1 mb-2" />
        <div
          className={`${styles["scroll-container"]} flex h-full flex-col gap-y-3 overflow-y-auto`}
        >
          {[...Array(25)].map((_, index) => (
            <PlaceholderLink key={index} />
          ))}
        </div>
      </div>
    </nav>
  );
};

const HomeLink = () => {
  return (
    <Link to="/">
      <div className="d-tooltip d-tooltip-right">
        <div className="d-tooltip-content px-4 py-2">
          <span className="text-base font-semibold">Home</span>
        </div>
        <div className="d-avatar">
          <div className="bg-primary h-12 w-12 rounded-full p-2">
            <img src={ReactLogo} alt="Home Logo" />
          </div>
        </div>
      </div>
    </Link>
  );
};

const PlaceholderLink = () => {
  const anchorRef = useRef<HTMLAnchorElement>(null);
  const [tooltip, setTooltip] = useState<{
    visible: boolean;
    top: number;
    left: number;
  }>({ visible: false, top: 0, left: 0 });
  const offset = 14;

  const showTooltip = () => {
    if (!anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    setTooltip({
      visible: true,
      top: rect.top + rect.height / 2,
      left: rect.right + offset,
    });
  };

  const hideTooltip = () => {
    setTooltip((prev) => ({ ...prev, visible: false }));
  };

  return (
    <Link
      to="/"
      ref={anchorRef}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
    >
      <div className="d-avatar d-avatar-placeholder">
        <div className="bg-secondary text-secondary-content h-12 w-12 rounded-full p-2">
          <span className="text-xl">PL</span>
        </div>
      </div>
      {tooltip.visible &&
        createPortal(
          <div
            style={{
              top: tooltip.top,
              left: tooltip.left,
              transform: "translateY(-50%)",
              zIndex: 1000,
            }}
            className="bg-base-200 border-base-100 absolute border p-1 before:absolute before:top-1/2 before:-left-2 before:-z-1 before:h-4 before:w-4 before:-translate-y-1/2 before:rotate-45 before:bg-inherit"
          >
            Placeholder
          </div>,
          document.getElementById("tooltip-root")!,
        )}
    </Link>
  );
};

export default Sidenav;

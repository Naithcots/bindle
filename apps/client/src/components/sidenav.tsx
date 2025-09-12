import { Link } from "@tanstack/react-router";
import ReactLogo from "../assets/react.svg";

const Sidenav = () => {
  return (
    <nav className="flex">
      <div className="bg-base-300 border-base-100 md:rounded-box flex flex-col border p-2 md:m-2">
        {/* <HomeLink /> */}
        {/* <div className="d-divider mt-1 mb-2" /> */}
        <div className="flex h-full flex-col gap-y-3 overflow-y-auto">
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
  return (
    <Link to="/">
      <div className="d-tooltip d-tooltip-right">
        <div className="d-tooltip-content px-4 py-2">
          <span className="text-base font-semibold">Placeholder</span>
        </div>
        <div className="d-avatar d-avatar-placeholder">
          <div className="bg-secondary text-secondary-content h-12 w-12 rounded-full p-2">
            <span className="text-xl">PL</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default Sidenav;

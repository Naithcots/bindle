import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { trpcQuery } from "../../../lib/trpc";
import ReactLogo from "../../assets/react.svg";
import styles from "./sidenav.module.css";
import Tooltip from "./tooltip";

const Sidenav = () => {
  const { data } = useQuery(trpcQuery.auth.servers.queryOptions());

  return (
    <nav className="flex">
      <div className="bg-base-300 md:rounded-box flex flex-col p-2">
        <HomeLink />
        <div className="d-divider mt-1 mb-2" />
        <div
          className={`${styles["scroll-container"]} flex h-full flex-col gap-y-3 overflow-y-auto`}
        >
          {data?.map(({ id, name }) => (
            <ServerLink serverId={id} serverName={name} key={id} />
          ))}
          {/* {[...Array(25)].map((_, index) => (
            <PlaceholderLink key={index} />
          ))} */}
        </div>
      </div>
    </nav>
  );
};

const HomeLink = () => {
  return (
    <Tooltip text="Home">
      <Link to="/">
        <div className="d-avatar">
          <div className="bg-primary h-12 w-12 rounded-full p-2">
            <img src={ReactLogo} alt="Home Logo" />
          </div>
        </div>
      </Link>
    </Tooltip>
  );
};

const ServerLink = ({
  serverName,
  serverId,
}: {
  serverName: string;
  serverId: string;
}) => {
  return (
    <Tooltip text={serverName}>
      <Link to={`/servers/$serverId`} params={{ serverId }} className="group">
        <div className="d-avatar d-avatar-placeholder">
          <div className="bg-secondary text-secondary-content h-12 w-12 rounded-full p-2 group-data-[status=active]:border group-data-[status=active]:border-white">
            <span className="text-xl uppercase">
              {serverName.substring(0, 2)}
            </span>
          </div>
        </div>
      </Link>
    </Tooltip>
  );
};

// const PlaceholderLink = () => {
//   return (
//     <Tooltip text="Placeholder">
//       <Link to="/">
//         <div className="d-avatar d-avatar-placeholder">
//           <div className="bg-secondary text-secondary-content h-12 w-12 rounded-full p-2">
//             <span className="text-xl">PL</span>
//           </div>
//         </div>
//       </Link>
//     </Tooltip>
//   );
// };

export default Sidenav;

import { Outlet } from "@tanstack/react-router";
import Aside from "../aside";
import Header from "../header";
import Profile from "../profile";
import Sidenav from "../sidenav/sidenav";
import { DRAWER_ID } from "./lib";

export default function DrawerMobile() {
  return (
    <div className="md:hidden">
      <div className="d-drawer">
        <input id={DRAWER_ID} type="checkbox" className="d-drawer-toggle" />
        <div className="d-drawer-content">
          <div className="flex h-dvh flex-col">
            <Header />
            <main className="grow overflow-y-hidden">
              <Outlet />
            </main>
          </div>
        </div>
        <div className="d-drawer-side">
          <label
            htmlFor={DRAWER_ID}
            aria-label="close sidebar"
            className="d-drawer-overlay"
          />
          <div className="text-base-content bg-base-200 flex h-full w-4/5 flex-col">
            <div className="flex grow">
              <Sidenav />
              <Aside />
            </div>
            <Profile />
          </div>
        </div>
      </div>
    </div>
  );
}

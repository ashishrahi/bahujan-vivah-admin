"use client";

import { tabs } from "@/data/tabs";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import UserProfileMenu from "./UserProfileMenu";

const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { token } = useAuth();
  const [stateReady, setStateReady] = useState(false);

  useEffect(() => {
    setStateReady(true);
  }, []);

  return (
    <>
      {stateReady && token && (
        <nav className="bg-white fixed w-[var(--main-width,83%)] ml-[var(--sidebar-width,17%)] z-50 px-4 py-3 text-black transition-[margin,width] duration-200">
          <div className="flex justify-between items-center">
            {tabs.map((tab) => {
              let isPageTitleExist: any = [];
              if (tab?.tabs)
                isPageTitleExist = tab?.tabs.filter(
                  (item) => item?.href === pathname
                );
              const isSettingsRoute = pathname.startsWith("/dashboard/settings");
              const showTitle =
                pathname === tab?.href ||
                isPageTitleExist?.length > 0 ||
                (isSettingsRoute && tab?.href === "/dashboard/settings/general");
              return (
                <div
                  key={tab?.id}
                  className={`${
                    !showTitle && "hidden"
                  } text-2xl font-serif font-medium`}
                >
                  {isPageTitleExist && isPageTitleExist.length > 0
                    ? isPageTitleExist[0]?.pageTitle
                    : tab?.pageTitle}
                </div>
              );
            })}
            <UserProfileMenu />
          </div>
        </nav>
      )}
    </>
  );
};

export default Navbar;

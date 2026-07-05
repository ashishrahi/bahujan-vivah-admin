"use client";

import Loader from "./common/Loader";
import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { tabs, getFirstAllowedRoute } from "@/data/tabs";
import {
  isSettingsRoute,
  PERMISSIONS,
  hasPermission,
} from "@/constants/permissions";

const isRouteInTabs = (pathname: string) => {
  if (isSettingsRoute(pathname)) return true;
  for (const tab of tabs) {
    if (tab.href && pathname === tab.href) return true;
    for (const child of tab.tabs ?? []) {
      if (child.href && pathname === child.href) return true;
    }
  }
  return false;
};

const isRouteAllowed = (pathname: string, permissions?: string[]) => {
  if (!permissions?.length) return false;
  if (isSettingsRoute(pathname)) {
    return hasPermission(permissions, PERMISSIONS.MANAGE_SETTINGS);
  }
  for (const tab of tabs) {
    if (
      tab.href &&
      pathname === tab.href &&
      permissions.includes(tab.permission)
    )
      return true;
    for (const child of tab.tabs ?? []) {
      if (
        child.href &&
        pathname === child.href &&
        permissions.includes(child.permission)
      )
        return true;
    }
  }
  return false;
};

const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const permissions = (user as { permissions?: string[] } | null)?.permissions;
  const routeInTabs = isRouteInTabs(pathname);
  const routeDenied =
    routeInTabs && !isRouteAllowed(pathname, permissions);

  useEffect(() => {
    if (token === null) {
      router.replace("/auth/login");
      return;
    }
    if (!token) return;

    if (pathname === "/") {
      const route = getFirstAllowedRoute(permissions);
      if (route) router.replace(route);
      return;
    }

    if (routeDenied) {
      const route = getFirstAllowedRoute(permissions);
      if (route) router.replace(route);
    }
  }, [token, pathname, permissions, router, routeDenied]);

  if (
    typeof window !== "undefined" &&
    !token &&
    !localStorage.getItem("adminToken")
  ) {
    return <Loader />;
  }

  if (!token) {
    return <Loader />;
  }

  if (pathname === "/" || routeDenied) {
    return <Loader />;
  }

  return <>{children}</>;
};

export default AuthGuard;

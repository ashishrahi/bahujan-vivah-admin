"use client";

import { Fetch } from "@/hooks/apiUtils";
import { useRouter } from "next/navigation";
import Loader from "@/components/common/Loader";
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { usePathname } from "next/navigation";
import { getFirstAllowedRoute } from "@/data/tabs";

interface AuthContextProps {
  user: any;
  token: string | null;
  login: (token: string, userData: object) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const navigate = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const [user, setUser] = useState<object | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const fetchUser = async (sharedToken: string) => {
      try {
        const endpoint = "get-current-user";
        const response: { success: boolean; data: any; message: string } =
          await Fetch(endpoint, {}, 5000, "User Logged In Successfully");
          if (response?.success && response?.data) {
            setLoading(false);
            setToken(sharedToken);
            setUser(response?.data?.user);
          
            if (pathname === "/" || pathname === "/auth/login") {
              const route = getFirstAllowedRoute(response?.data?.user?.permissions);
              if (route) return navigate.replace(route);
            }
            return;
          } else return navigate.replace("/auth/login");
      } catch (error) {
        setLoading(false);
        console.error(error);
        localStorage.clear();
        return navigate.replace("/auth/login");
      }
    };
    const sharedToken = localStorage.getItem("adminToken");
    if (sharedToken) fetchUser(sharedToken);
    else setLoading(false);
  }, [navigate, pathname]);

  const login = (token: string, userData: object) => {
    setToken(token);
    setUser(userData);
    localStorage.setItem("adminToken", token);
    const route = getFirstAllowedRoute(
      (userData as { permissions?: string[] })?.permissions
    );
    if (route) return navigate.push(route);
  };

  const logout = () => {
    setToken(null);
    setUser({});
    localStorage.removeItem("adminToken");
    return navigate.replace("/auth/login");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {loading ? <Loader /> : children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

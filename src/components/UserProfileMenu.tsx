"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Mail, Settings, User } from "lucide-react";

const getDisplayName = (user: {
  firstName?: string;
  lastName?: string;
  email?: string;
}) => {
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  if (fullName) return fullName;
  if (user?.email) return user.email.split("@")[0];
  return "Profile";
};

const getInitials = (user: {
  firstName?: string;
  lastName?: string;
  email?: string;
}) => {
  if (user?.firstName && user?.lastName) {
    return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
  }
  if (user?.firstName) return user.firstName.slice(0, 2).toUpperCase();
  if (user?.email) return user.email.slice(0, 2).toUpperCase();
  return "U";
};

const getRoleLabel = (role?: string) => {
  if (role === "admin") return "Administrator";
  if (!role) return "";
  return role.charAt(0).toUpperCase() + role.slice(1).replace(/-/g, " ");
};

const UserAvatar = ({
  user,
  size = "md",
}: {
  user: {
    firstName?: string;
    lastName?: string;
    email?: string;
    profileImage?: string;
  };
  size?: "sm" | "md";
}) => {
  const sizeClass = size === "sm" ? "h-9 w-9 text-xs" : "h-10 w-10 text-sm";
  const initials = getInitials(user);

  if (user?.profileImage) {
    return (
      <img
        src={`/api/image?url=${user.profileImage}`}
        alt=""
        className={`${sizeClass} shrink-0 rounded-full border-2 border-gray-100 object-cover`}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={`${sizeClass} inline-flex shrink-0 items-center justify-center rounded-full border-2 border-gray-100 bg-gray-100 font-semibold text-gray-600`}
    >
      {initials}
    </span>
  );
};

const UserProfileMenu: React.FC = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const displayName = getDisplayName(user ?? {});
  const roleLabel = getRoleLabel(user?.role);
  const email = user?.email ?? "";

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    triggerRef.current?.focus();
  }, []);

  const handleLogout = () => {
    closeMenu();
    logout();
  };

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (!menuRef.current) return;
      const items = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]'),
      );
      if (!items.length) return;

      const currentIndex = items.findIndex(
        (item) => item === document.activeElement,
      );

      if (event.key === "ArrowDown") {
        event.preventDefault();
        const nextIndex =
          currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
        items[nextIndex]?.focus();
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        const nextIndex =
          currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
        items[nextIndex]?.focus();
      }

      if (event.key === "Home") {
        event.preventDefault();
        items[0]?.focus();
      }

      if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeMenu]);

  useEffect(() => {
    if (!isOpen || !menuRef.current) return;
    const firstItem = menuRef.current.querySelector<HTMLElement>(
      '[role="menuitem"]',
    );
    firstItem?.focus();
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label="User account menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-[52px] items-center gap-3 rounded-2xl border border-gray-200 bg-white px-[14px] py-2 shadow-sm transition-colors duration-200 ease-in-out hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-300 focus-visible:ring-offset-2"
      >
        <UserAvatar user={user ?? {}} />

        <span className="hidden min-w-0 flex-col items-start text-left sm:flex">
          <span className="truncate text-[15px] font-semibold leading-tight text-gray-900">
            {displayName}
          </span>
          {roleLabel ? (
            <span className="truncate text-xs leading-tight text-gray-500">
              {roleLabel}
            </span>
          ) : null}
        </span>

        <ChevronDown
          aria-hidden
          className={`ml-1 h-4 w-4 shrink-0 text-gray-500 transition-transform duration-200 ease-out ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        ref={menuRef}
        role="menu"
        aria-label="User account options"
        className={`absolute right-0 z-[100] mt-2 w-[260px] origin-top-right rounded-[18px] border border-gray-200 bg-white p-2 shadow-[0_12px_32px_rgba(0,0,0,0.12)] transition-all duration-200 ease-out ${
          isOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
        }`}
      >
        <div className="flex items-center gap-3 px-2 py-2.5">
          <UserAvatar user={user ?? {}} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">
              {displayName}
            </p>
            {email ? (
              <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-gray-500">
                <Mail aria-hidden className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{email}</span>
              </p>
            ) : null}
          </div>
        </div>

        <div className="my-1 h-px bg-gray-200" role="separator" />

        <Link
          href="/dashboard/settings/general"
          role="menuitem"
          tabIndex={isOpen ? 0 : -1}
          onClick={closeMenu}
          className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-gray-700 transition-colors duration-150 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-300"
        >
          <User aria-hidden className="h-4 w-4 shrink-0 text-gray-500" />
          My Profile
        </Link>

        <Link
          href="/dashboard/settings/security"
          role="menuitem"
          tabIndex={isOpen ? 0 : -1}
          onClick={closeMenu}
          className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-gray-700 transition-colors duration-150 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-300"
        >
          <Settings aria-hidden className="h-4 w-4 shrink-0 text-gray-500" />
          Account Settings
        </Link>

        <div className="my-1 h-px bg-gray-200" role="separator" />

        <button
          type="button"
          role="menuitem"
          tabIndex={isOpen ? 0 : -1}
          onClick={handleLogout}
          className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-red-500 transition-colors duration-150 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
        >
          <LogOut aria-hidden className="h-4 w-4 shrink-0" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default UserProfileMenu;

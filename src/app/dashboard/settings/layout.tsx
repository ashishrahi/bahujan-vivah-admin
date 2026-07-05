"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";

const settingsNav = [
  { label: "General", href: "/dashboard/settings/general" },
  { label: "Security", href: "/dashboard/settings/security" },
  { label: "Notifications", href: "/dashboard/settings/notifications" },
  { label: "Permissions", href: "/dashboard/settings/permissions" },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <AuthGuard>
      <Wrapper>
        <div className="max-w-3xl">
          <h1 className="text-2xl font-semibold text-primary mb-6">Settings</h1>
          <nav className="flex flex-wrap gap-2 border-b border-gray-200 mb-8">
            {settingsNav.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          {children}
        </div>
      </Wrapper>
    </AuthGuard>
  );
}

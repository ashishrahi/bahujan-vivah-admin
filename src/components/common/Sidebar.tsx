"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { tabs, getFirstAllowedRoute } from "@/data/tabs";
import { useAuth } from "@/context/AuthContext";
import { RiArrowDropUpLine } from "react-icons/ri";
import { RiArrowDropDownLine } from "react-icons/ri";
import { PanelLeft } from "lucide-react";

const AUTOMATION_RULES_TAB_ID = 999;

const AUTOMATION_SIDEBAR_GROUPS = [
  {
    id: "automation-management",
    label: "Automation Management",
    childIds: [502, 1000, 504],
  },
  {
    id: "templates",
    label: "Templates",
    childIds: [501, 500],
  },
  {
    id: "post-session-followup",
    label: "Post Session Followup",
    childIds: [505, 506, 507, 508, 509, 510],
  },
] as const;

const getVisibleChildTabs = (
  childTabs: (typeof tabs)[number]["tabs"],
  userPermissions: string[] | undefined
) =>
  (childTabs ?? []).filter((child) =>
    userPermissions?.includes(child.permission)
  );
type TabChild = NonNullable<(typeof tabs)[number]["tabs"]>[number];

type ShowListState = {
  tab: string;
  list: TabChild[];
};

const activeItemClass = "bg-[#555D4D] text-white";
const inactiveItemClass = "hover:bg-[#555D4D] hover:text-white";

const collapsedTooltipClass =
  "pointer-events-none fixed z-[60] -translate-y-1/2 whitespace-nowrap rounded-md bg-primary px-3 py-1.5 text-xs text-white shadow-md opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100";

const setCollapsedTooltipPosition = (
  e: React.MouseEvent<HTMLElement> | React.FocusEvent<HTMLElement>
) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty(
    "--tooltip-top",
    `${rect.top + rect.height / 2}px`
  );
  e.currentTarget.style.setProperty(
    "--tooltip-left",
    `${rect.right + 8}px`
  );
};

const Sidebar: React.FC = () => {
  const [list, showList] = useState<ShowListState>({ tab: "", list: [] });
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();
  const { token, user } = useAuth();

  useEffect(() => {
    const sidebarWidth = isCollapsed ? "4rem" : "17%";
    const mainWidth = isCollapsed ? "calc(100% - 4rem)" : "83%";
    document.documentElement.style.setProperty("--sidebar-width", sidebarWidth);
    document.documentElement.style.setProperty("--main-width", mainWidth);
    return () => {
      document.documentElement.style.removeProperty("--sidebar-width");
      document.documentElement.style.removeProperty("--main-width");
    };
  }, [isCollapsed]);

  if (!token) return null;

  const userPermissions = user?.permissions ?? [];
  const filteredTabs = tabs.filter((tab) =>
    userPermissions.includes(tab.permission)
  );
  const homeHref = getFirstAllowedRoute(userPermissions);
  const sidebarWidthClass = isCollapsed ? "w-16" : "w-[17%]";

  const isChildActive = (child: TabChild) => pathname === child.href;

  const isTabActive = (tab: (typeof tabs)[number]) => {
    if (pathname === tab.href) return true;
    return (
      tab.tabs?.some(
        (child) =>
          userPermissions.includes(child.permission) && pathname === child.href
      ) ?? false
    );
  };

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      if (!prev) {
        showList({ tab: "", list: [] });
        setExpandedGroups([]);
      }
      return !prev;
    });
  };

  const toggleAutomationGroup = (groupId: string) => {
    setExpandedGroups((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId]
    );
  };

  const renderChildTabLink = (tabChild: TabChild) => {
    const Icon = tabChild.icon;
    const isActive = isChildActive(tabChild);
    return (
      <Link
        key={tabChild?.id}
        href={tabChild?.href}
        aria-label={tabChild?.label}
        className={`w-full text-xs pr-2 pl-9 py-2 flex justify-between gap-2 items-center ${
          isActive ? activeItemClass : inactiveItemClass
        }`}
      >
        <span className="flex">
          <Icon size={15} className="w-7" /> {tabChild?.label}
        </span>
      </Link>
    );
  };

  const renderNestedChildTabLink = (tabChild: TabChild) => {
    const Icon = tabChild.icon;
    const isActive = isChildActive(tabChild);
    return (
      <Link
        key={tabChild?.id}
        href={tabChild?.href}
        aria-label={tabChild?.label}
        className={`w-full text-xs pr-2 pl-12 py-2 flex justify-between gap-2 items-center ${
          isActive ? activeItemClass : inactiveItemClass
        }`}
      >
        <span className="flex">
          <Icon size={15} className="w-7" /> {tabChild?.label}
        </span>
      </Link>
    );
  };

  const renderAutomationRuleChildren = (allowedChildren: TabChild[]) => (
    <div className="flex flex-col w-full bg-primary/20">
      {AUTOMATION_SIDEBAR_GROUPS.map((group) => {
        const groupChildIds = group.childIds as readonly number[];
        const groupChildren = allowedChildren
          .filter((child) => groupChildIds.includes(child.id))
          .sort(
            (a, b) => groupChildIds.indexOf(a.id) - groupChildIds.indexOf(b.id)
          );
        if (groupChildren.length === 0) return null;

        const isGroupExpanded = expandedGroups.includes(group.id);
        const isGroupActive = groupChildren.some((child) => isChildActive(child));

        return (
          <div key={group.id} className="flex flex-col w-full">
            <button
              type="button"
              aria-label={group.label}
              aria-expanded={isGroupExpanded}
              onClick={() => toggleAutomationGroup(group.id)}
              className={`w-full text-xs pr-2 pl-7 py-2 flex justify-between gap-2 items-center ${
                isGroupActive && !isGroupExpanded
                  ? activeItemClass
                  : inactiveItemClass
              }`}
            >
              <span>{group.label}</span>
              {isGroupExpanded ? (
                <RiArrowDropUpLine size={20} className="w-fit" />
              ) : (
                <RiArrowDropDownLine size={20} className="w-fit" />
              )}
            </button>
            {isGroupExpanded &&
              groupChildren.map((tabChild) =>
                renderNestedChildTabLink(tabChild)
              )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      className={`fixed left-0 top-0 ${sidebarWidthClass} text-black h-full overflow-y-scroll no-scrollbar transition-[width] duration-200`}
    >
      <div
        className={`flex bg-white ${sidebarWidthClass} items-center justify-between px-3 py-[17px] fixed top-0 left-0 z-40 transition-[width] duration-200`}
      >
        <div className="min-w-0 shrink">
          {!isCollapsed && (
            <Link href={homeHref ?? "#"} className="min-w-0 shrink">
              <Image
                priority
                width={150}
                height={50}
                alt="Unfazed_Logo"
                src={"/assets/logo/unfaze_logo.png"}
                className="h-auto max-w-full"
              />
            </Link>
          )}
        </div>
        <button
          type="button"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={toggleSidebar}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-black hover:bg-primary/10"
        >
          <PanelLeft className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
      <nav className="flex flex-col justify-center items-center mt-[72px] w-full">
        {filteredTabs.map((tab) => {
          const Icon = tab.icon;
          const visibleChildTabs = getVisibleChildTabs(tab?.tabs, userPermissions);
          const allowedChildren =
            tab?.tabs?.filter((child) =>
              userPermissions.includes(child.permission)
            ) ?? [];
          const isExpanded = !isCollapsed && list?.tab === tab?.permission;
          const isActive = isTabActive(tab);

          return (
            <div key={tab?.id} className="w-full">
              <Link
                href={tab?.href}
                aria-label={tab?.label}
                onClick={(e) => {
                  if (allowedChildren.length > 0) {
                    e.preventDefault();
                    if (isCollapsed) {
                      setIsCollapsed(false);
                      showList({
                        tab: tab?.permission,
                        list: allowedChildren,
                      });
                      return;
                    }
                    showList((prev) =>
                      prev.tab === tab?.permission
                        ? { tab: "", list: [] }
                        : {
                            tab: tab?.permission,
                            list: allowedChildren,
                          }
                    );
                  }
                }}
                onMouseEnter={
                  isCollapsed ? setCollapsedTooltipPosition : undefined
                }
                onFocus={isCollapsed ? setCollapsedTooltipPosition : undefined}
                className={`group w-full text-xs py-2 flex gap-2 items-center ${
                  isCollapsed ? "justify-center px-2" : "justify-between px-4"
                } ${isActive ? activeItemClass : inactiveItemClass}`}
              >
                <span className="flex items-center">
                  <Icon size={15} className={isCollapsed ? "" : "w-7"} />
                  {!isCollapsed && <span>{tab?.label}</span>}
                </span>
                {!isCollapsed && visibleChildTabs.length > 0 && (
                  <>
                    {isExpanded ? (
                      <RiArrowDropUpLine size={20} className="w-fit" />
                    ) : (
                      <RiArrowDropDownLine size={20} className="w-fit" />
                    )}
                  </>
                )}
                {isCollapsed && (
                  <span
                    role="tooltip"
                    aria-hidden="true"
                    className={collapsedTooltipClass}
                    style={{
                      top: "var(--tooltip-top)",
                      left: "var(--tooltip-left)",
                    }}
                  >
                    {tab?.label}
                  </span>
                )}
              </Link>
              {isExpanded &&
                (tab?.id === AUTOMATION_RULES_TAB_ID ? (
                  renderAutomationRuleChildren(allowedChildren)
                ) : (
                  <div className="flex flex-col w-full bg-primary/20">
                    {list?.list &&
                      list?.list.length > 0 &&
                      list?.list.map((tabChild) => renderChildTabLink(tabChild))}
                  </div>
                ))}
            </div>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;

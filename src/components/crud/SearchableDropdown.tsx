"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Fetch } from "@/hooks/apiUtils";

type SelectionDisplay = "above" | "inline";

interface Props {
  endpoint: string;
  value: string;
  onChange: (val: string) => void;
  labelKey?: string;
  valueKey?: string;
  placeholder?: string;
  singleEndpoint?: string;
  /** Optional Tailwind/classes to align with admin filter row */
  wrapperClassName?: string;
  inputClassName?: string;
  listClassName?: string;
  /** "above" = selected row + search input (legacy). "inline" = trigger shows selection; search lives inside open panel. */
  selectionDisplay?: SelectionDisplay;
  /** Shown when the list is empty and not loading */
  emptyMessage?: string;
  /** Inline mode only: static top option label; selecting it calls onChange("") */
  allOptionLabel?: string;
}

const SearchableDropdown: React.FC<Props> = ({
  endpoint,
  value,
  onChange,
  labelKey = "name",
  valueKey = "_id",
  placeholder = "Select",
  singleEndpoint,
  wrapperClassName,
  inputClassName,
  listClassName,
  selectionDisplay = "above",
  emptyMessage = "No data",
  allOptionLabel,
}) => {
  const isInline = selectionDisplay === "inline";

  const [items, setItems] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const dropdownRef = useRef<any>(null);
  const fetchedSingleRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);

  const getLabel = useCallback(
    (item: any) => {
      if (!item) return "";

      if (item.firstName) {
        return `${item.firstName} ${item.lastName || ""}`.trim();
      }

      return item[labelKey] || item.email || "";
    },
    [labelKey]
  );

  const selectedItem = items.find(
    (i) => String(i[valueKey]) === String(value)
  );

  /* ============================= */
  /* DEBOUNCE */
  /* ============================= */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  /* ============================= */
  /* FETCH DATA */
  /* ============================= */
  const fetchData = useCallback(
    async (pageNo = 1, searchText = "") => {
      const currentRequestId = ++requestIdRef.current;

      setLoading(true);
      try {
        const res: any = await Fetch(
          `${endpoint}?page=${pageNo}&limit=10&search=${encodeURIComponent(searchText)}`
        );

        if (currentRequestId !== requestIdRef.current) return;

        const newItems = res?.data?.result || [];

        if (pageNo === 1) {
          setItems(newItems);
        } else {
          setItems((prev) => {
            const ids = new Set(prev.map((i) => i[valueKey]));
            const filtered = newItems.filter((i: any) => !ids.has(i[valueKey]));
            return [...prev, ...filtered];
          });
        }

        setHasMore(newItems.length === 10);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [endpoint, valueKey]
  );

  /* ============================= */
  /* FETCH SELECTED ITEM */
  /* ============================= */
  const fetchSingleItem = useCallback(async () => {
    if (!value) return;
    if (fetchedSingleRef.current === value) return;

    try {
      if (!singleEndpoint) return;

      const res: any = await Fetch(`${singleEndpoint}${value}`);

      let item = res?.data?.data || res?.data;

      if (item && item.user_id) {
        item = {
          _id: item.user_id,
          firstName: item.userName?.split(" ")[0] || "",
          lastName: item.userName?.split(" ")[1] || "",
        };
      }

      if (item && item.therapist_id) {
        item = {
          _id: item.therapist_id,
          firstName: item.therapistName?.split(" ")[0] || "",
          lastName: item.therapistName?.split(" ")[1] || "",
        };
      }

      if (item) {
        setItems((prev) => {
          const exists = prev.find(
            (i) => String(i[valueKey]) === String(item[valueKey])
          );
          if (exists) return prev;
          return [item, ...prev];
        });

        fetchedSingleRef.current = value;
      }
    } catch {
      console.log("Failed to fetch selected item");
    }
  }, [value, singleEndpoint, valueKey]);

  useEffect(() => {
    if (!value) return;

    const exists = items.find(
      (i) => String(i[valueKey]) === String(value)
    );

    if (!exists) {
      fetchSingleItem();
    }
  }, [value, items, valueKey, fetchSingleItem]);

  /* ============================= */
  /* SEARCH — above (always) */
  /* ============================= */
  useEffect(() => {
    if (isInline) return;
    setItems([]);
    setPage(1);
    fetchData(1, debouncedSearch);
  }, [debouncedSearch, isInline, fetchData]);

  /* ============================= */
  /* SEARCH — inline (panel search, only while open) */
  /* ============================= */
  useEffect(() => {
    if (!isInline || !open) return;
    setItems([]);
    setPage(1);
    fetchData(1, debouncedSearch);
  }, [debouncedSearch, open, isInline, fetchData]);

  useEffect(() => {
    if (!isInline) return;
    if (!value) {
      fetchedSingleRef.current = null;
    }
  }, [value, isInline]);

  /* ============================= */
  /* SCROLL */
  /* ============================= */
  const activeQuery = debouncedSearch;

  const inlineDisplayLabel =
    !value && allOptionLabel
      ? allOptionLabel
      : value && selectedItem
        ? getLabel(selectedItem)
        : "";

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;

    if (!el || !hasMore || loading) return;

    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 10) {
      setPage((prev) => {
        const nextPage = prev + 1;
        fetchData(nextPage, activeQuery);
        return nextPage;
      });
    }
  };

  /* ============================= */
  /* OUTSIDE CLICK */
  /* ============================= */
  useEffect(() => {
    const handleClickOutside = (e: any) => {
      if (!dropdownRef.current?.contains(e.target)) {
        setOpen(false);
        if (isInline) {
          setSearch("");
        }
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isInline]);

  const openInlinePanel = () => {
    setSearch("");
    setDebouncedSearch("");
    setOpen(true);
  };

  const handleInlineSelect = (item: any) => {
    onChange(item[valueKey]);
    setSearch("");
    setOpen(false);
  };

  const handleInlineSelectAll = () => {
    onChange("");
    setSearch("");
    setOpen(false);
  };

  const listItems = (
    <>
      {isInline && allOptionLabel && (
        <div
          className="p-2 hover:bg-primary/10 cursor-pointer min-w-0 truncate"
          title={allOptionLabel}
          onClick={handleInlineSelectAll}
        >
          <span className="block truncate">{allOptionLabel}</span>
        </div>
      )}
      {items.map((item) => (
        <div
          key={item[valueKey]}
          className="p-2 hover:bg-primary/10 cursor-pointer min-w-0 truncate"
          title={getLabel(item)}
          onClick={() => {
            if (isInline) {
              handleInlineSelect(item);
            } else {
              onChange(item[valueKey]);
              setSearch("");
              setOpen(false);
            }
          }}
        >
          <span className="block truncate">{getLabel(item)}</span>
        </div>
      ))}

      {!items.length && !loading && (
        <div className="p-2 text-gray-500 text-sm">{emptyMessage}</div>
      )}

      {loading && (
        <div className="p-2 text-gray-400 text-sm">Loading...</div>
      )}
    </>
  );

  const listUi = (
    <div
      onScroll={handleScroll}
      className={
        isInline
          ? "overflow-y-auto flex-1 min-h-0"
          : listClassName ??
            "absolute z-50 w-full bg-white border rounded mt-1 max-h-60 overflow-auto"
      }
    >
      {listItems}
    </div>
  );

  if (isInline) {
    return (
      <div
        className={
          wrapperClassName ? `relative ${wrapperClassName}` : "relative"
        }
        ref={dropdownRef}
      >
        <input
          type="text"
          readOnly
          placeholder={!inlineDisplayLabel ? placeholder : undefined}
          value={inlineDisplayLabel}
          onFocus={openInlinePanel}
          onClick={openInlinePanel}
          className={
            inputClassName ?? "p-2 border rounded w-full min-w-0 truncate"
          }
          title={inlineDisplayLabel || placeholder}
          autoComplete="off"
        />

        {open && (
          <div
            className={`flex flex-col overflow-hidden ${
              listClassName ??
              "absolute z-50 w-full bg-white border rounded mt-1 shadow-md"
            }`}
          >
            <input
              type="text"
              placeholder={placeholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="w-full min-w-0 px-2 py-2 text-sm border-0 border-b border-primary/30 rounded-t-md outline-none focus:ring-2 focus:ring-primary/50 text-primary bg-white"
              autoComplete="off"
            />
            {listUi}
          </div>
        )}
      </div>
    );
  }

  /* ----- above (legacy) ----- */
  return (
    <div
      className={wrapperClassName ? `relative ${wrapperClassName}` : "relative"}
      ref={dropdownRef}
    >
      {selectedItem && !search && (
        <div className="mb-2 text-sm bg-gray-100 px-2 py-1 rounded flex justify-between items-center">
          <span className="min-w-0 truncate" title={getLabel(selectedItem)}>
            {getLabel(selectedItem)}
          </span>
          <button
            type="button"
            className="text-blue-500 text-xs shrink-0"
            onClick={() => {
              onChange("");
              setSearch("");
              setOpen(true);
            }}
          >
            Change
          </button>
        </div>
      )}

      <input
        type="text"
        placeholder={placeholder}
        value={search}
        onFocus={() => setOpen(true)}
        onChange={(e) => setSearch(e.target.value)}
        className={
          inputClassName ?? "p-2 border rounded w-full min-w-0 truncate"
        }
        autoComplete="off"
      />

      {open && listUi}
    </div>
  );
};

export default SearchableDropdown;

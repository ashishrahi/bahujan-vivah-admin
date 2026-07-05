"use client";

import dayjs from "dayjs";
import Modal from "./Modal";
import { toast } from "react-toastify";
import FormRenderer from "./FormRender";
import NoDataFound from "./NoDataFound";
import { FaFilter } from "react-icons/fa";
import { IoIosSend } from "react-icons/io";
import { TbPackages } from "react-icons/tb";
import { SlCalender } from "react-icons/sl";
import { endpoints } from "@/data/endpoints";
import { TbBrandBooking } from "react-icons/tb";
import { Delete, Fetch } from "@/hooks/apiUtils";
import GenerateExcelButton from "./GenerateExcel";
import React, { useState, useEffect, useRef, useCallback } from "react";
import GenerateExcelAllButton from "./GenerateExcelAll";
import ConfirmationModal from "../crud/ConfirmationModal";
import UserFilters from "../UserFilters";
import { BiSolidMessageRoundedDetail } from "react-icons/bi";
import ConfirmationOfferModal from "../crud/ConfirmationOfferModal";
import { FaEdit, FaTrash, FaSort, FaSortUp, FaSortDown } from "react-icons/fa";

interface TableColumn {
  key: string;
  label: string;
  isDate?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  render?: (row: any) => React.ReactNode;
}

interface TableProps<T> {
  data: any;
  type?: any;
  hideStatus?: boolean;
  columns: TableColumn[];
  operationsAllowed: any;
  pagination_data?: Pagination;
}

interface Pagination {
  totalPages: number;
  totalItems: number;
  currentPage: number;
  itemsPerPage: number;
}

function normalizePagination(
  pagination: Partial<Pagination> | null | undefined,
  resultLength: number
): Pagination {
  const totalItems = pagination?.totalItems || resultLength || 0;
  const itemsPerPage = pagination?.itemsPerPage || 10;
  const currentPage = pagination?.currentPage || 1;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  return { totalItems, itemsPerPage, currentPage, totalPages };
}

const TableComponent = <T extends { [key: string]: any }>({
  data,
  type,
  columns,
  hideStatus,
  pagination_data,
  operationsAllowed,
}: TableProps<T>) => {
  const [paginate, setPaginate] = useState<Pagination>(() =>
    normalizePagination(
      pagination_data,
      Array.isArray(data) ? data.length : 0
    )
  );
  const [activeStatus, setActiveStatus] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [sort, setSortConfig] = useState<{
    key: string;
    direction: "asc" | "desc" | null;
  }>({
    key: "",
    direction: null,
  });
  const [formData, setData] = useState<any>({});
  const [endDate, setEndDate] = useState("");
  const [startDate, setStartDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [formConfig, setFormConfig] = useState<any>("");
  const [showOfferModal, setOfferModal] = useState(false);
  const [showOfferModalID, setOfferModalID] = useState("");
  const [organisationId, setOrganisationId] = useState<any>("");
  const [organizationList, setOrganizationList] = useState<any>([]);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [filteredData, setFilteredData] = useState<Array<T>>(data ?? []);
  const [selectIdForDeletion, setSelectIdForDeletion] = useState<string>("");
  const [utmFilters, setUtmFilters] = useState({
    sourcename: "",
    utm_campaign: "",
    utm_medium: "",
  });
  const isFirstUtmFilterRender = useRef(true);

  useEffect(() => {
    const nextRows = Array.isArray(data) ? data : [];
    setFilteredData(nextRows);
    setPaginate(normalizePagination(pagination_data, nextRows.length));
  }, [data, pagination_data]);

  const handleCloseModal = () => {
    setFormConfig("");
    setIsModalVisible(false);
  };

  useEffect(() => {
    const fetchCategories = async () => {
      const resp: any = await Fetch("public/get-organization-list");
      if (resp.success) return setOrganizationList(resp?.data?.list);
    };
    if (type === "Corporate_User") fetchCategories();
  }, [type]);

  const handleActiveStatus = (activeStatus: any) => {
    setActiveStatus(activeStatus);
    if (activeStatus === "all") return handleReset();
    fetchFilteredData({ status: activeStatus });
  };
  const handleCorporateByCompany = (id: any) => {
    setOrganisationId(id);
    if (id === "") return handleReset();
    fetchFilteredData({ organisationId: id });
  };
  const handleReset = async () => {
    setEndDate("");
    setStartDate("");
    setSearchTerm("");
    setUtmFilters({
      sourcename: "",
      utm_campaign: "",
      utm_medium: "",
    });
    setOrganisationId("");
    setActiveStatus("all");
    await fetchFilteredData({
      limit: 10,
      page: 1,
      end: "",
      start: "",
      sortkey: "",
      sortdir: "",
      status: "all",
      sourcename: "",
      utm_campaign: "",
      utm_medium: "",
    });
  };
  const handleUtmFilterChange = (
    key: "sourcename" | "utm_campaign" | "utm_medium",
    value: string
  ) => {
    const validUtmKeys = ["sourcename", "utm_campaign", "utm_medium"];
    console.log("[Table] handleUtmFilterChange called", { key, value });
    if (!validUtmKeys.includes(key)) {
      console.warn("[Table] Invalid UTM filter key", { key, value });
      return;
    }
    setUtmFilters((prev) => {
      const nextFilters = {
        ...prev,
        [key]: value,
      };
      console.log("[Table] UTM local state update queued", {
        prev,
        next: nextFilters,
      });
      return nextFilters;
    });
  };
  const handleEdit = async (id?: string) => {
    let resp: any;
    if (id && id !== "") {
      const endpoint = endpoints[type].read;
      if (endpoint) resp = await Fetch(`${endpoint}${id}`);
    }
    if (resp?.success && (resp?.data?._id || resp?.data?.result?._id))
      setData(resp.data.result ? resp.data.result : resp.data);
    else setData({});
    setIsModalVisible(true);
  };
  const handleDelete = async (id: string) => {
    setSelectIdForDeletion(id);
    if (!showDeleteModal) return setShowDeleteModal(true);
    if (type && id) {
      const deleteEndpoint = endpoints[type].delete;
      const fetchEndpoint = endpoints[type].fetchAll;

      if (deleteEndpoint && fetchEndpoint) {
        const deleteResp: any = await Delete(`${deleteEndpoint}${id}`);
        if (deleteResp?.success) {
          setShowDeleteModal(false);
          const targetPage =
            paginate.currentPage > 1 && filteredData.length <= 1
              ? paginate.currentPage - 1
              : paginate.currentPage;
          await fetchFilteredData({ page: targetPage });
        } else {
          window.location.reload(); // TODO: handle this more gracefully in the future
        }
      }
    }
  };

  const handleCalender = async (id: string) => {
    let resp: any;
    if (id && id !== "") {
      const endpoint = endpoints[type].read;
      if (endpoint) resp = await Fetch(`${endpoint}${id}`);
    }
    if (resp?.success && (resp?.data?._id || resp?.data?.result?._id))
      setData(
        resp.data.result
          ? { ...resp.data.result, therapist_id: id }
          : { ...resp.data, therapist_id: id }
      );
    else setData({});
    setIsModalVisible(true);
    setFormConfig("Calender");
  };

  const handleTherapistByRevenue = () => {
    setIsModalVisible(true);
    setFormConfig("TherapistByRevenue");
  };

  const handleUserReview = async (id: string, manualBooking?: boolean) => {
    let resp: any;
    if (id && id !== "") {
      const endpoint = endpoints[type].read;
      if (endpoint) resp = await Fetch(`${endpoint}${id}`);
    }
    if (resp?.success && (resp?.data?._id || resp?.data?.result?._id))
      setData(resp.data.result ? resp.data.result : resp.data);
    else setData({});
    setIsModalVisible(true);
    if (manualBooking) setFormConfig("UserManualBooking");
    else setFormConfig("UserByRevenue");
  };

  const handleUserPackageBooking = async (id: string) => {
    let resp: any;
    if (id && id !== "") {
      const endpoint = endpoints[type].read;
      if (endpoint) resp = await Fetch(`${endpoint}${id}`);
    }
    if (resp?.success && (resp?.data?._id || resp?.data?.result?._id))
      setData(resp.data.result ? resp.data.result : resp.data);
    else setData({});
    setIsModalVisible(true);
    setFormConfig("UserManualPackageBooking");
  };

  const handleConversation = async (row: any) => {
    let resp: any;
    if (row?.conversationId && row?.conversationId !== "") {
      const endpoint = endpoints[type].read;
      if (endpoint) resp = await Fetch(`${endpoint}${row?.conversationId}`);
    }
    if (resp?.success && resp?.data?.result && resp?.data?.result.length > 0)
      setData({
        data: resp.data.result,
        senderName: row?.userName,
        receiverName: row?.therapistName,
        conversationId: row?.conversationId,
      });
    else setData([]);
    setIsModalVisible(true);
    setFormConfig("Conversation");
  };

  const debounce = (func: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout | null = null;
    return (...args: any[]) => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func(...args);
      }, delay);
    };
  };

  const fetchFilteredData = async (filterParams?: any) => {
    const data = {
      end: filterParams?.end ?? endDate,
      sortkey: filterParams?.key ?? sort.key,
      start: filterParams?.start ?? startDate,
      sortdir: filterParams?.dir ?? sort.direction,
      status: filterParams?.status ?? activeStatus,
      current: filterParams?.page ?? paginate.currentPage,
      limit: filterParams?.limit ?? paginate.itemsPerPage,
      orgId: filterParams?.organisationId ?? "",
      sourcename: filterParams?.sourcename ?? utmFilters.sourcename,
      utm_campaign: filterParams?.utm_campaign ?? utmFilters.utm_campaign,
      utm_medium: filterParams?.utm_medium ?? utmFilters.utm_medium,
    };
    console.log("[Table] fetchFilteredData invoked", {
      filterParams,
      resolvedData: data,
    });

    // if (paginate?.totalPages * data.limit === paginate.totalItems) {
    //   setPaginate({
    //     ...paginate,
    //     currentPage: data.current,
    //     itemsPerPage: data.limit,
    //   });
    //   return;
    // }
    // if (
    //   (data.current === 1 && 2 * paginate.totalItems < data.limit) ||
    //   (data.current - 1 !== 0 &&
    //     (data?.current - 1) * data?.limit > paginate.totalItems)
    // ) {
    //   setPaginate({
    //     ...paginate,
    //     currentPage: data?.current,
    //     itemsPerPage: paginate.itemsPerPage,
    //   });
    //   return toast.info(`Only ${paginate.totalItems} Documents available!`);
    // }

    setPaginate({
      ...paginate,
      currentPage: data.current,
      itemsPerPage: data.limit,
    });
    let params: any = { page: data.current, limit: data.limit };

    if (searchTerm.trim())
      Object.assign(params, { search: searchTerm });
    if (activeStatus !== "all" && data?.status !== "all")
      Object.assign(params, {
        status: data?.status ? data.status : activeStatus,
      });

    if (organisationId || data?.orgId)
      Object.assign(params, { orgId: data?.orgId ?? organisationId });
    if (startDate || data?.start)
      Object.assign(params, {
        startDate: dayjs(data?.start ?? startDate).format("YYYY-MM-DD"),
      });
    if (endDate || data?.end)
      Object.assign(params, {
        endDate: dayjs(data?.end ?? endDate).format("YYYY-MM-DD"),
      });

    if (sort.key || data?.sortkey)
      Object.assign(params, {
        sortkey: data?.sortkey ?? sort.key,
        sortdir: data?.sortdir ?? sort.direction,
      });
    if (data?.sourcename) Object.assign(params, { sourcename: data.sourcename });
    if (data?.utm_campaign)
      Object.assign(params, { utm_campaign: data.utm_campaign });
    if (data?.utm_medium) Object.assign(params, { utm_medium: data.utm_medium });
    console.log("[Table] API params ready", params);

    const fetchEndpoint = endpoints[type]?.fetchAll;
    if (fetchEndpoint) {
      console.log("[Table] Fetching endpoint", { fetchEndpoint, params });
      const response: any = await Fetch(`${fetchEndpoint}`, params);
      if (response?.success) {
        const result = response?.data?.result || [];
        console.log("[Table] API success", {
          resultCount: result.length,
          pagination: response?.data?.pagination,
        });
        setFilteredData(result);
        setPaginate(normalizePagination(response?.data?.pagination, result.length));
      }
    }
  };

  const fetchFilteredDataRef = useRef(fetchFilteredData);
  fetchFilteredDataRef.current = fetchFilteredData;

  const applyUtmFilters = useCallback(() => {
    void fetchFilteredDataRef.current({ ...utmFilters, page: 1 });
  }, [utmFilters]);

  const handleSort = (key: string) => {
    let direction: "asc" | "desc" | null = "asc";
    if (sort.key === key && sort.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
    fetchFilteredData({ key, dir: direction });
  };

  useEffect(() => {
    if (isModalVisible) {
      document.body.style.overflow = "hidden"; // prevent overflow
    } else document.body.style.overflow = "scroll";
  }, [isModalVisible]);

  useEffect(() => {
    if (type !== "User") return;
    if (isFirstUtmFilterRender.current) {
      isFirstUtmFilterRender.current = false;
      return;
    }
    console.log("[Table] UTM state updated, triggering fetch", {
      utmFilters,
      type,
    });
    applyUtmFilters();
  }, [type, utmFilters, applyUtmFilters]);

  useEffect(() => {
    if (type !== "User") return;
    console.log("[Table] UserFilters state propagated to Table", utmFilters);
  }, [type, utmFilters]);

  if (filteredData?.length === 0 && !isModalVisible)
    return (
      <NoDataFound
        type={type}
        debounce={debounce}
        handleEdit={handleEdit}
        handleReset={handleReset}
        operationsAllowed={operationsAllowed}
      />
    );

  const handleDeleteModal = () => {
    setShowDeleteModal(false);
  };

  const handleEmail = async (id: string) => {
    try {
      const response: any = await Fetch(
        `admin/corporate/send-pw-reset-link/${id}`
      );
      toast.success(response?.message);
    } catch (error: any) {
      toast.error(error?.response?.data?.message);
    }
  };

  return (
    <>
      <Modal
        formtype={
          formConfig ? "" : formData._id ? "Edit " + type : "Add " + type
        }
        isVisible={isModalVisible}
        onClose={handleCloseModal}
      >
        {type && formData && (
          <FormRenderer
            data={formData}
            setPaginate={setPaginate}
            onClose={handleCloseModal}
            setFilteredData={setFilteredData}
            formType={formConfig ? formConfig : type}
          />
        )}
      </Modal>
      <Modal isVisible={showDeleteModal} onClose={handleDeleteModal}>
        <ConfirmationModal
          id={selectIdForDeletion}
          handleDelete={handleDelete}
          handleDeleteModal={handleDeleteModal}
        />
      </Modal>
      <Modal isVisible={showOfferModal} onClose={() => setOfferModal(false)}>
        <ConfirmationOfferModal
          setOfferModalID={setOfferModalID}
          setFilteredData={setFilteredData}
          showOfferModalID={showOfferModalID}
          closeModal={() => setOfferModal(false)}
        />
      </Modal>
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-serif text-black w-fit">All {type}</h2>
        <div className="space-x-2 flex">
          <GenerateExcelButton data={filteredData} />
          <GenerateExcelAllButton
            total={paginate.totalItems}
            type={type}
            filters={{
              ...(searchTerm && searchTerm.length > 3 ? { search: searchTerm } : {}),
              ...(activeStatus !== "all" ? { status: activeStatus } : {}),
              ...(organisationId ? { orgId: organisationId } : {}),
              ...(startDate
                ? { startDate: dayjs(startDate).format("YYYY-MM-DD") }
                : {}),
              ...(endDate ? { endDate: dayjs(endDate).format("YYYY-MM-DD") } : {}),
              ...(sort.key
                ? { sortkey: sort.key, sortdir: sort.direction }
                : {}),
              ...(utmFilters.sourcename
                ? { sourcename: utmFilters.sourcename }
                : {}),
              ...(utmFilters.utm_campaign
                ? { utm_campaign: utmFilters.utm_campaign }
                : {}),
              ...(utmFilters.utm_medium ? { utm_medium: utmFilters.utm_medium } : {}),
            }}
          />
          {type === "Therapist" && (
            <button
              type="button"
              onClick={handleTherapistByRevenue}
              className="bg-white text-black border flex gap-2 justify-center items-center border-black hover:border-primary outline-none px-2 py-[2px] rounded-md hover:bg-primary hover:text-white"
            >
              By Revenue
            </button>
          )}
          <button
            type="button"
            onClick={debounce(handleReset, 1000)}
            className="bg-white text-black border flex gap-2 justify-center items-center border-black outline-none px-2 py-[2px] hover:border-primary rounded-md hover:bg-primary hover:text-white"
          >
            Clear filters <FaFilter />
          </button>
          {operationsAllowed?.create && (
            <button
              className="bg-primary text-white px-4 py-1 rounded-md"
              type="button"
              onClick={() => handleEdit("")}
            >
              Add {type}
              <sup>+</sup>
            </button>
          )}
        </div>
      </div>
      <div className="pt-2">
        {/* Search and Filters */}
        <div className="flex gap-5 justify-between items-end mb-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={searchTerm}
              placeholder="Search here..."
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border px-2 py-[2px] placeholder:text-black rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black w-full"
            />
            <button
              type="button"
              className="border px-2 py-[2px] text-base rounded-md text-black border-black hover:bg-primary hover:text-white"
              onClick={debounce(() => fetchFilteredData(), 500)}
            >
              Search
            </button>
          </div>

          {/* {type === "User" && (
            <UserFilters
            onFilter={(filters) => fetchFilteredData(filters)}
          />
          )} */}


          {!hideStatus && type !== "Corporate_User" && (
            <div className="flex flex-col gap-1">
              <label className="text-xs text-black font-medium font-serif">
                Active Status:
              </label>
              <select
                value={activeStatus}
                onChange={(e) => handleActiveStatus(e.target.value as any)}
                className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          )}
          {type === "Corporate_User" && (
            <div className="flex flex-col gap-1">
              <label className="text-xs text-black font-medium font-serif">
                By Organization:
              </label>
              <select
                value={organisationId}
                onChange={(e) =>
                  handleCorporateByCompany(e.target.value as any)
                }
                className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black"
              >
                <option value="">Select Company</option>
                {organizationList.map((item: any) => {
                  return (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  );
                })}
              </select>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-black font-medium font-serif">
              Items Per Page:
            </label>
            <select
              value={paginate.itemsPerPage}
              onChange={(e: any) =>
                fetchFilteredData({ limit: e.target.value })
              }
              className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black"
            >
              {[1, 2, 3, 5, 10, 20, 50].map((items) => (
                <option key={items} value={items}>
                  {items}
                </option>
              ))}
            </select>
          </div>
          {type !== "Conversation" && (
            <div className="flex space-x-2">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-black font-medium font-serif">
                  Start Time:
                </label>
                <input
                  type="date"
                  value={startDate as any}
                  onChange={(e) => {
                    setStartDate(e.target.value as any);
                    if (endDate) fetchFilteredData({ start: e.target.value });
                  }}
                  max={endDate as any}
                  className="border px-2 py-[2px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-xs text-black font-medium font-serif">
                  End Time:
                </label>
                <input
                  type="date"
                  value={endDate as any}
                  onChange={(e) => {
                    setEndDate(e.target.value as any);
                    if (startDate) fetchFilteredData({ end: e.target.value });
                  }}
                  min={startDate as any}
                  className="border px-2 py-[2px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black"
                />
              </div>
            </div>
          )}
        </div>
        {type === "User" && (
          <div className="mb-4">
            <UserFilters
              values={utmFilters}
              onFilterChange={handleUtmFilterChange}
            />
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    style={{ maxWidth: `calc(100% /${columns.length + 1} )` }}
                    className="py-2 text-white text-sm font-medium px-4 border-b border-primary bg-primary text-left cursor-pointer"
                    onClick={() => col.sortable && handleSort(col.key)}
                  >
                    {col.label}
                    {col.sortable && (
                      <>
                        {sort.key === col.key && sort.direction === "asc" ? (
                          <FaSortUp className="inline ml-2" />
                        ) : sort.key === col.key &&
                          sort.direction === "desc" ? (
                          <FaSortDown className="inline ml-2" />
                        ) : (
                          <FaSort className="inline ml-2" />
                        )}
                      </>
                    )}
                  </th>
                ))}
                {operationsAllowed?.read && (
                  <th className="py-2 px-4 border-b text-left text-white text-sm font-medium border-primary bg-primary">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {filteredData &&
                filteredData.length > 0 &&
                filteredData.map((row: any, index: any) => (
                  <tr key={index}>
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className="text-xs py-2 px-4 border-b border-black/20"
                      >
                        {col.render
                          ? col.render(row)
                          : col.key === "isActive" && type === "FeeSetting"
                            ? (() => {
                                const isActive =
                                  row.isActive ?? row.status ?? row.active ?? row.is_active;
                                const isEnabled = isActive === true || isActive === "active";
                                const label = isEnabled ? "Active" : "Inactive";
                                const classes = isEnabled
                                  ? "bg-green-100 text-green-700 border border-green-200"
                                  : "bg-red-100 text-red-700 border border-red-200";

                                return (
                                  <span
                                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${classes}`}
                                  >
                                    {label}
                                  </span>
                                );
                              })()
                            : col.isDate
                            ? dayjs(row[col.key]).format("YYYY-MM-DD HH:mm:ss")
                            : col.key === "_id" || col.key === "conversationId"
                              ? row[col.key]?.slice(-8)
                              : col.key === "isActive"
                                ? (() => {
                                  const status =
                                    row.isActive ?? row.status ?? row.active ?? row.is_active;

                                  if (status === true || status === "active") return "Active";
                                  if (status === false || status === "inactive") return "Inactive";

                                  return "-";
                                })()
                                : row[col.key] === false
                                  ? "false"
                                  : row[col.key] === true
                                    ? "true"
                                    : row[col.key] === 0 || row[col.key] === 1
                                      ? parseInt(row[col.key])
                                      : row[col.key]
                                        ? row[col.key].toString().slice(0, 75)
                                        : "-"}
                      </td>
                    ))}
                    {operationsAllowed?.read && (
                      <td className="py-2 px-4 pb-[9px] text-nowrap border-b border-black/20 flex justify-start items-center">
                        {operationsAllowed?.update && (
                          <button
                            onClick={() => {
                              if (row?.conversationId) handleConversation(row);
                              else handleEdit(row?._id);
                            }}
                            className="text-blue-500 mr-1 hover:bg-blue-200 p-1 rounded-md"
                          >
                            <FaEdit size={18} title="Edit" />
                          </button>
                        )}
                        {operationsAllowed?.delete && (
                          <button
                            onClick={() => handleDelete(row?._id)}
                            className="text-red-500 hover:bg-red-200 p-1 rounded-md"
                          >
                            <FaTrash size={18} title="Delete" />
                          </button>
                        )}
                        {type === "Therapist" && (
                          <button
                            type="button"
                            onClick={() => handleCalender(row?._id)}
                            className="text-blue-500 hover:bg-blue-200 p-1 rounded-md"
                          >
                            <SlCalender size={18} title="Manage Calender" />
                          </button>
                        )}
                        {type === "Offer" && (
                          <button
                            type="button"
                            onClick={() => {
                              if (row?.isActive) {
                                setOfferModalID(row?._id);
                                setOfferModal(true);
                              } else toast.warn("Please activate your offer!");
                            }}
                            className="text-white bg-primary hover:bg-primary/80 px-2 py-1 ml-2 text-xs rounded-md"
                          >
                            Send
                          </button>
                        )}
                        {(type === "Corporate_Admin" ||
                          type === "Corporate_User") &&
                          !row?.isEmailVerified && (
                            <button
                              type="button"
                              onClick={() => handleEmail(row?._id)}
                              className="text-blue-500 hover:bg-blue-200 p-1 rounded-md"
                            >
                              <IoIosSend size={20} title="Send Email" />
                            </button>
                          )}
                        {(type === "User" || type === "Corporate_User") && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleUserReview(row?._id)}
                              className="text-blue-500 hover:bg-blue-200 p-1 rounded-md"
                            >
                              <BiSolidMessageRoundedDetail
                                size={18}
                                title="Manage User"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUserReview(row?._id, true)}
                              className="text-blue-500 hover:bg-blue-200 p-1 rounded-md"
                            >
                              <TbBrandBooking
                                size={20}
                                title="Manage Manual Booking"
                              />
                            </button>
                          </>
                        )}
                        {type === "User" && (
                          <button
                            type="button"
                            onClick={() => handleUserPackageBooking(row?._id)}
                            className="text-blue-500 hover:bg-blue-200 p-1 rounded-md"
                          >
                            <TbPackages
                              size={20}
                              title="Manage Manual Packages Booking"
                            />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="flex justify-between items-center mt-4">
          <button
            onClick={debounce(
              () => fetchFilteredData({ page: paginate.currentPage - 1 }),
              100
            )}
            disabled={paginate.currentPage === 1}
            className="border border-black text-black rounded-md px-4 py-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-xs">
            Showing {(paginate.currentPage - 1) * paginate.itemsPerPage + 1} to{" "}
            {paginate.totalItems < paginate.itemsPerPage * paginate.currentPage
              ? paginate.totalItems
              : paginate.itemsPerPage * paginate.currentPage}{" "}
            of {paginate.totalItems} entries
          </span>
          <button
            onClick={debounce(
              () => fetchFilteredData({ page: paginate.currentPage + 1 }),
              100
            )}
            disabled={paginate.currentPage === paginate.totalPages}
            className="border border-black hover:bg-primary hover:text-white text-black rounded-md px-4 py-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
};

export default TableComponent;
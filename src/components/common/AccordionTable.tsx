import dayjs from "dayjs";
import { toast } from "react-toastify";
import React, { useState } from "react";
import { Fetch } from "@/hooks/apiUtils";
import { FaFilter } from "react-icons/fa";
import { endpoints } from "@/data/endpoints";
import { formatTimestamp } from "../../hooks/general";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import GenerateExcelButton from "./GenerateExcel";
import GenerateExcelAllButton from "./GenerateExcelAll";
import SearchableDropdown from "@/components/crud/SearchableDropdown";

interface Transaction {
  id: string;
  username: string;
  date: string;
  time: string;
  amount: number;
  paymentMethod: string;
  status: string;
  details: {
    merchant: string;
    cardType: string;
    cardLast4: string;
    transactionId: string;
    description: string;
  };
}

interface Pagination {
  totalPages: number;
  totalItems: number;
  currentPage: number;
  itemsPerPage: number;
}

interface TransactionSummary {
  totalTransactions: number;
  totalINR: number;
  totalUSD: number;
}

interface AccordionTableProps {
  transactions: Transaction[];
  pagination_data: any;
  summary_data?: TransactionSummary;
  operationsAllowed: any;
}

const defaultSummary: TransactionSummary = {
  totalTransactions: 0,
  totalINR: 0,
  totalUSD: 0,
};

const AccordionTable: React.FC<AccordionTableProps> = ({
  transactions,
  pagination_data,
  summary_data,
  operationsAllowed,
}) => {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [paginate, setPaginate] = useState<Pagination>({
    totalPages: pagination_data?.totalPages ?? 1,
    totalItems: pagination_data?.totalItems ?? 0,
    currentPage: pagination_data?.currentPage ?? 1,
    itemsPerPage: pagination_data?.itemsPerPage ?? 10,
  });
  const [activeStatus, setActiveStatus] = useState<
    "successful" | "pending" | "failed" | "refunded" | "cancelled"
  >("successful");
  const [sort, setSortConfig] = useState<{
    key: string;
    direction: "asc" | "desc" | null;
  }>({
    key: "",
    direction: null,
  });
  const [endDate, setEndDate] = useState("");
  const [startDate, setStartDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [therapistId, setTherapistId] = useState("");
  const [filteredData, setFilteredData] = useState(transactions ?? []);
  const [summary, setSummary] = useState<TransactionSummary>(
    summary_data ?? defaultSummary
  );

  const toggleAccordion = (id: string) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  const handleActiveStatus = (activeStatus: any) => {
    setActiveStatus(activeStatus);
    if (activeStatus === "successful") return handleReset();
    fetchFilteredData({ status: activeStatus });
  };
  const handleReset = async () => {
    setEndDate("");
    setStartDate("");
    setSearchTerm("");
    setTherapistId("");
    setActiveStatus("successful");
    await fetchFilteredData({
      limit: 10,
      page: 1,
      end: "",
      start: "",
      sortkey: "",
      sortdir: "",
      status: "successful",
      therapistId: "",
    });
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
    const effectiveTherapistId =
      filterParams?.therapistId !== undefined
        ? filterParams.therapistId
        : therapistId;
    const data = {
      end: filterParams?.end ?? endDate,
      sortkey: filterParams?.key ?? sort.key,
      start: filterParams?.start ?? startDate,
      sortdir: filterParams?.dir ?? sort.direction,
      status: filterParams?.status ?? activeStatus,
      current: filterParams?.page ?? paginate?.currentPage,
      limit: filterParams?.limit ?? paginate?.itemsPerPage,
      therapistId: effectiveTherapistId,
    };

    if (data.current * data.limit === paginate?.totalItems) {
      setPaginate({
        ...paginate,
        currentPage: data.current,
        itemsPerPage: data.limit,
      });
      return;
    }
    // if (
    //   (data.current === 1 && 2 * paginate?.totalItems < data.limit) ||
    //   (data.current - 1 !== 0 &&
    //     (data?.current - 1) * data?.limit > paginate?.totalItems)
    // ) {
    //   setPaginate({
    //     ...paginate,
    //     currentPage: data?.current,
    //     itemsPerPage: paginate?.itemsPerPage,
    //   });
    //   return toast.info(`Only ${paginate?.totalItems} Documents available!`);
    // }

    setPaginate({
      ...paginate,
      currentPage: data.current,
      itemsPerPage: data.limit,
    });
    let params: any = { page: data.current, limit: data.limit };

    if (searchTerm && searchTerm.length > 3)
      Object.assign(params, { search: searchTerm });
    if (data?.status)
      Object.assign(params, {
        status: data?.status ? data.status : activeStatus,
      });

    if (startDate || data?.start)
      Object.assign(params, {
        start: dayjs(data?.start ?? startDate).format("YYYY-MM-DD"),
      });
    if (endDate || data?.end)
      Object.assign(params, {
        end: dayjs(data?.end ?? endDate).format("YYYY-MM-DD"),
      });

    if (sort.key || data?.sortkey)
      Object.assign(params, {
        sortkey: data?.sortkey ?? sort.key,
        sortdir: data?.sortdir ?? sort.direction,
      });

    if (data.therapistId)
      Object.assign(params, { therapistId: data.therapistId });

    const fetchEndpoint = endpoints["Transaction"]?.fetchAll;
    if (fetchEndpoint) {
      const response: any = await Fetch(`${fetchEndpoint}`, params);
      if (response?.success) {
        setFilteredData(response?.data || []);
        setPaginate(response?.pagination);
        if (response?.summary) {
          setSummary(response.summary);
        }
      }
    }
  };

  const handlePayment = async (id: any, method = "PHONEPAY") => {
    let url;
    if (method === "CASHFREE") url = "admin/transactions/trans-validator-cf";
    else url = "admin/transactions/transaction-validator";
    try {
      const response: any = await Fetch(`${url}/${id}`);
      if (response.success) toast.info(response.message);
    } catch (error) {}
  };

  function flattenObject(obj: any, prefix = "") {
    const flattened: any = {};

    for (let key in obj) {
      if (obj.hasOwnProperty(key)) {
        const value = obj[key];
        const newKey = prefix ? `${prefix}_${key}` : key;

        if (
          typeof value === "object" &&
          value !== null &&
          !Array.isArray(value)
        ) {
          // Recursive call for nested objects
          Object.assign(flattened, flattenObject(value, newKey));
        } else {
          flattened[newKey] = value;
        }
      }
    }
    return flattened;
  }

  function flattenArrayOfObjects(array: any) {
    return array.map((item: any) => flattenObject(item));
  }

  return (
    <div className="">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div className="bg-primary/10 border border-primary/20 rounded-lg px-4 py-3">
          <p className="text-xs font-medium text-primary/80">
            Total Transactions
          </p>
          <p className="text-lg font-bold text-primary mt-1">
            {summary.totalTransactions.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="bg-primary/10 border border-primary/20 rounded-lg px-4 py-3">
          <p className="text-xs font-medium text-primary/80">Total INR Amount</p>
          <p className="text-lg font-bold text-primary mt-1">
            ₹ {summary.totalINR.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="bg-primary/10 border border-primary/20 rounded-lg px-4 py-3">
          <p className="text-xs font-medium text-primary/80">Total USD Amount</p>
          <p className="text-lg font-bold text-primary mt-1">
            $ {summary.totalUSD.toLocaleString("en-US")}
          </p>
        </div>
      </div>
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold text-primary">
          Transaction Details
        </h2>
        <div className="flex gap-2">
          {filteredData && filteredData.length > 0 && (
            <GenerateExcelButton data={flattenArrayOfObjects(filteredData)} />
          )}
          <GenerateExcelAllButton
            type={"Transaction"}
            total={paginate.totalItems}
          />
          <div className="space-x-2 flex">
            <button
              type="button"
              onClick={debounce(handleReset, 1000)}
              className="bg-white text-primary border flex gap-2 justify-center items-center border-primary outline-none px-2 py-1.5 rounded-md hover:bg-primary hover:text-white"
            >
              Clear filters <FaFilter />
            </button>
          </div>
        </div>
      </div>
      <div className="flex gap-5 justify-between items-end mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={searchTerm}
            placeholder="Search here..."
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border px-2 py-[3px] placeholder:text-primary rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-primary border-primary w-full"
          />
          <button
            type="button"
            className="border px-2 py-[3px] text-base rounded-md text-primary border-primary hover:bg-primary hover:text-white"
            onClick={debounce(() => fetchFilteredData(), 500)}
          >
            Search
          </button>
        </div>
        <div className="flex flex-col gap-1">
          <label className="textsm text-primary font-medium font-serif">
            Payment Status:
          </label>
          <select
            value={activeStatus}
            onChange={(e) => handleActiveStatus(e.target.value as any)}
            className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-primary border-primary"
          >
            <option value="successful">Success</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
            <option value="cancelled">Cancelled</option>
            <option value="PAYMENT_INITIATED">Payment Initiated</option>
          </select>
        </div>
        <div className="flex flex-col gap-1 w-full min-w-[180px] max-w-[260px]">
          <label className="textsm text-primary font-medium font-serif">
            Therapist:
          </label>
          <SearchableDropdown
            endpoint={endpoints.Therapist.fetchAll}
            singleEndpoint={endpoints.Therapist.read}
            value={therapistId}
            onChange={(val: string) => {
              setTherapistId(val);
              fetchFilteredData({ therapistId: val, page: 1 });
            }}
            placeholder="Search therapist…"
            labelKey="name"
            selectionDisplay="inline"
            allOptionLabel="All Therapists"
            emptyMessage="No therapist found"
            wrapperClassName="min-w-0 w-full"
            inputClassName="border px-2 py-[3px] placeholder:text-primary rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-primary border-primary w-full min-w-0 bg-white"
            listClassName="absolute z-50 left-0 right-0 bg-white border border-primary rounded-md mt-1 max-h-60 overflow-y-auto shadow-md text-primary text-sm"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="textsm text-primary font-medium font-serif">
            Items Per Page:
          </label>
          <select
            value={paginate?.itemsPerPage}
            onChange={(e: any) => fetchFilteredData({ limit: e.target.value })}
            className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-primary border-primary"
          >
            {[1, 2, 3, 5, 10, 20, 50].map((items) => (
              <option key={items} value={items}>
                {items}
              </option>
            ))}
          </select>
        </div>
        <div className="flex space-x-2">
          <div className="flex flex-col gap-1">
            <label className="textsm text-primary font-medium font-serif">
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
              className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-primary border-primary"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="textsm text-primary font-medium font-serif">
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
              className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-primary border-primary"
            />
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead>
            <tr>
              <th className="border-b border-primary py-2 text-primary bg-primary/5 text-sm pl-4 text-left w-[15%]">
                Txn ID
              </th>
              <th className="border-b border-primary py-2 text-primary bg-primary/5 text-sm pl-4 text-left w-[15%]">
                Customer
              </th>
              <th className="border-b border-primary py-2 text-primary bg-primary/5 text-sm pl-4 text-left w-[12%]">
                Therapist
              </th>
              <th className="border-b border-primary py-2 text-primary bg-primary/5 text-sm pl-4 text-left w-[15%]">
                Country
              </th>
              <th className="border-b border-primary py-2 text-primary bg-primary/5 text-sm pl-4 text-left w-[15%]">
                State/City
              </th>
              <th className="border-b border-primary py-2 text-primary bg-primary/5 text-sm pl-4 text-left w-[17%]">
                Date / Time
              </th>
              <th className="border-b border-primary py-2 text-primary bg-primary/5 text-sm pl-4 text-left w-[10%]">
                Amount
              </th>
              <th className="border-b border-primary py-2 text-primary bg-primary/5 text-sm pl-4 text-left w-[15%]">
                Payment Method
              </th>
              <th className="border-b border-primary py-2 text-primary bg-primary/5 text-sm pl-4 text-left w-[15%]">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((transaction: any) => {
              const { date, time } = formatTimestamp(transaction?.updatedAt);
              return (
                <React.Fragment key={transaction?.transactionId}>
                  <tr
                    className="hover:bg-primary/10 cursor-pointer"
                    onClick={() => toggleAccordion(transaction?.transactionId)}
                  >
                    <td className="py-3 text-xs pl-4">
                      {transaction?._id.slice(-8)}
                    </td>
                    <td className="py-3 text-xs pl-4">
                      {transaction?.userData?.firstName}{" "}
                      {transaction?.userData?.lastName}
                    </td>
                    <td className="py-3 text-xs pl-4">
                      {transaction?.therapistData
                        ? `${transaction.therapistData.firstName ?? ""} ${
                            transaction.therapistData.lastName ?? ""
                          }`.trim() || "—"
                        : "—"}
                    </td>
                    <td className="py-3 text-xs pl-4">
                      {transaction?.userData?.country}
                    </td>
                    {transaction?.userData?.state &&
                    transaction?.userData?.city ? (
                      <td className="py-3 text-xs pl-4">
                        {transaction?.userData?.state} /{" "}
                        {transaction?.userData?.city}
                      </td>
                    ) : (
                      <td className="py-3 text-xs pl-4">-</td>
                    )}
                    <td className="py-3 text-xs pl-4">
                      {date}, {time}
                    </td>
                    <td className="py-3 text-xs pl-4">
                      {transaction?.payment_status === "successful" && "+"}
                      {transaction?.amount_INR
                        ? "₹ " + transaction.amount_INR.toLocaleString()
                        : "$ " + transaction?.amount_USD.toLocaleString()}
                    </td>
                    <td className="py-3 text-xs pl-4">
                      {transaction?.payment_details?.data?.paymentInstrument
                        ?.type ?? transaction?.method}
                    </td>
                    <td className="flex justify-between items-center">
                      <p
                        onClick={() => {
                          if (
                            transaction?.payment_status ===
                              "PAYMENT_INITIATED" ||
                            transaction?.payment_status === "pending"
                          )
                            handlePayment(
                              transaction?.transactionId,
                              transaction?.method
                            );
                        }}
                        className={`uppercase text-center mt-2 text-xs py-1 rounded-[6px] text-white ${
                          transaction?.payment_status === "successful"
                            ? "bg-green-400 px-2"
                            : transaction?.payment_status === "pending"
                            ? "bg-yellow-300 px-2"
                            : "bg-orange-500 px-2"
                        }`}
                      >
                        {transaction?.payment_status}
                      </p>
                      <button className="text-primary flex items-center pr-6 gap-1">
                        {expandedRow === transaction?.transactionId ? (
                          <FaChevronUp title="show less" />
                        ) : (
                          <FaChevronDown title="show more" />
                        )}
                      </button>
                    </td>
                  </tr>

                  {expandedRow === transaction.transactionId && (
                    <tr>
                      <td colSpan={9} className="py-4 px-8 border-y">
                        <div className="grid grid-cols-4 gap-5">
                          <div>
                            <p className="text-sm text-primary font-semibold">
                              Merchant ID:
                            </p>
                            <p className="text-xs pt-1">
                              {transaction.payment_details?.data?.merchantId}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-primary font-semibold">
                              Card Type:
                            </p>
                            <p className="text-xs pt-1">
                              {
                                transaction?.payment_details?.data
                                  ?.paymentInstrument?.type
                              }
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-primary font-semibold">
                              Amount:
                            </p>
                            <p className="text-xs pt-1">
                              {transaction?.amount_INR
                                ? "₹ " + transaction.amount_INR.toLocaleString()
                                : "$ " +
                                  transaction?.amount_USD.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-primary font-semibold">
                              Transaction ID:
                            </p>
                            <p className="text-xs pt-1">
                              {transaction?.transactionId}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* Pagination */}
      <div className="flex justify-between items-center mt-4">
        <button
          onClick={debounce(
            () => fetchFilteredData({ page: paginate?.currentPage - 1 }),
            100
          )}
          disabled={paginate?.currentPage === 1}
          className="border border-black text-black rounded-md px-4 py-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          Previous
        </button>
        <span className="text-xs">
          Showing {(paginate?.currentPage - 1) * paginate?.itemsPerPage + 1} to{" "}
          {paginate?.totalItems < paginate?.itemsPerPage * paginate?.currentPage
            ? paginate?.totalItems
            : paginate?.itemsPerPage * paginate?.currentPage}{" "}
          of {paginate?.totalItems} entries
        </span>
        <button
          onClick={debounce(
            () => fetchFilteredData({ page: paginate?.currentPage + 1 }),
            100
          )}
          disabled={paginate?.currentPage === paginate?.totalPages}
          className="border border-black hover:bg-primary hover:text-white text-black rounded-md px-4 py-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AccordionTable;

"use client";

import dayjs from "dayjs";
import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import { validateAutomationRule } from "@/validators/automationRuleValidator";
import BasicInfoSection from "../BasicInfoSection";
import TriggerSection from "../TriggerSection";
import ActionSection from "../ActionSection";
import ExecutionSection from "../ExecutionSection";
import StatusSection from "../StatusSection";
import TargetUserSection from "../TargetUserSection";
import { FormType } from "@/types/action";
import { handleApiError } from "@/utilities/errorHandler";
import { handleApiSuccess } from "@/utilities/successHandler";

interface Props {
  data?: any;
  formType: string;
  setFilteredData: (data: any) => void;
  onClose: () => void;
}

const AutomationRuleForm: React.FC<Props> = ({
  data,
  formType,
  setFilteredData,
  onClose,
}) => {

  const [templates, setTemplates] = useState<any[]>([]);
  const [whatsappTemplates, setWhatsappTemplates] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  const [userPage, setUserPage] = useState(1);
  const [userSearch, setUserSearch] = useState("");
  const [userStartDate, setUserStartDate] = useState("");
  const [userEndDate, setUserEndDate] = useState("");
  const [userPagination, setUserPagination] = useState<any>(null);

  const [form, setForm] = useState<FormType>({
    _id: data?._id ?? "",
    ruleName: data?.ruleName ?? "",
    priority: data?.priority ?? 1,
    triggerType: data?.triggerType ?? "AFTER_SESSION_DAYS",
    triggerValue: data?.triggerValue ?? 1,
    emailTemplateId: data?.emailTemplateId ?? "",
    whatsappTemplateKey: data?.whatsappTemplateKey ?? "",
    couponId: data?.couponId ?? "",
    maxRetry: data?.maxRetry ?? 3,
    startsAt: data?.startsAt ?? "",
    expiresAt: data?.expiresAt ?? "",
    isActive: data?.isActive ?? true,

    targetType: data?.targetType ?? "ALL",
    targetUsers: data?.targetUsers ?? [],

    actions: data?.actions ?? {
      email: false,
      whatsapp: false,
      coupon: false,
      aiReport: false,
    },
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [coupons, setCoupons] = useState<any[]>([]);

  /* ---------------- TRIGGER LABEL ---------------- */

  const getTriggerValueLabel = () => {
    switch (form.triggerType) {
      case "REGISTERED_NO_PURCHASE_DAYS":
        return "Number of days since registration";
      case "AFTER_SESSION_DAYS":
        return "Number of days after last session";
      case "SESSION_COUNT":
        return "Number of completed sessions";
      case "INACTIVE_DAYS":
        return "Days of inactivity";
      default:
        return "Trigger Value";
    }
  };

  /* ---------------- NEW FETCH USERS ---------------- */

  const fetchUsers = async (
    page = 1,
    search = "",
    dateRange?: { start?: string; end?: string },
    triggerType?: string
  ) => {
    const params: Record<string, string | number> = {
      page,
      limit: 10,
    };

    const activeTrigger = triggerType ?? form.triggerType;
    if (activeTrigger) {
      params.triggerType = activeTrigger;
    }

    if (search.trim()) {
      params.search = search;
    }

    const start = dateRange?.start ?? userStartDate;
    const end = dateRange?.end ?? userEndDate;

    if (start) {
      params.startDate = dayjs(start).format("YYYY-MM-DD");
    }
    if (end) {
      params.endDate = dayjs(end).format("YYYY-MM-DD");
    }

    const userRes: any = await Fetch(endpoints.User.fetchAll, params);

    setUsers(userRes?.data?.result || []);
    setUserPagination(userRes.data?.pagination || null);
  };

  /* ---------------- FETCH DATA ---------------- */

  useEffect(() => {

    const fetchTemplates = async () => {

      const emailRes: any = await Fetch(endpoints.EmailTemplate.fetchAll);
      if (emailRes?.success) {
        setTemplates(emailRes.data?.result || []);
      }

      const whatsappRes: any = await Fetch(endpoints.WhatsappTemplate.fetchAll);
      if (whatsappRes?.success) {
        setWhatsappTemplates(whatsappRes.data?.result || []);
      }

      const couponRes: any = await Fetch(endpoints.Coupon.fetchAll);
      if (couponRes?.success) {
        setCoupons(couponRes.data?.result || []);
      }

      // ❌ old (kept untouched)
      const userRes: any = await Fetch(endpoints.User.fetchAll);
      if (userRes?.success) {
        setUsers(userRes.data?.result || []);
      }

      // ✅ NEW
      fetchUsers(1, "");

    };

    fetchTemplates();

  }, []);

  /* ---------------- EDIT MODE: sync rule + WhatsApp key when data / templates load ---------------- */

  useEffect(() => {
    if (!data?._id) return;

    const normalizedWa =
      data.whatsappTemplateKey != null && data.whatsappTemplateKey !== ""
        ? String(data.whatsappTemplateKey).toLowerCase().trim()
        : "";

    let whatsappTemplateKey = normalizedWa;
    if (normalizedWa && whatsappTemplates.length > 0) {
      const match = whatsappTemplates.find(
        (t: any) =>
          String(t.templateKey || "").toLowerCase().trim() === normalizedWa
      );
      if (match?.templateKey != null) {
        whatsappTemplateKey = String(match.templateKey);
      }
    }

    setForm((prev) => ({
      ...prev,
      _id: data._id ?? "",
      ruleName: data.ruleName ?? "",
      priority: data.priority ?? 1,
      triggerType: data.triggerType ?? "AFTER_SESSION_DAYS",
      triggerValue: data.triggerValue ?? 1,
      emailTemplateId: data.emailTemplateId ?? "",
      whatsappTemplateKey,
      couponId: data.couponId ?? "",
      maxRetry: data.maxRetry ?? 3,
      startsAt: data.startsAt ?? "",
      expiresAt: data.expiresAt ?? "",
      isActive: data.isActive ?? true,
      targetType: data.targetType ?? "ALL",
      targetUsers: Array.isArray(data.targetUsers) ? data.targetUsers : [],
      actions: data.actions ?? {
        email: false,
        whatsapp: false,
        coupon: false,
        aiReport: false,
      },
    }));

  
  }, [data, whatsappTemplates]);

  /* ---------------- SEARCH DEBOUNCE ---------------- */

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchUsers(1, userSearch);
    }, 400);

    return () => clearTimeout(delay);
  }, [userSearch]);

  useEffect(() => {
    if (form.targetType !== "SELECTED") return;
    setUserPage(1);
    fetchUsers(1, userSearch);
  }, [form.triggerType]);

  /* ---------------- PAGINATION ---------------- */

  const handleNextUsers = () => {
    if (userPagination && userPage < userPagination.totalPages) {
      const next = userPage + 1;
      setUserPage(next);
      fetchUsers(next, userSearch);
    }
  };

  const handlePrevUsers = () => {
    if (userPage > 1) {
      const prev = userPage - 1;
      setUserPage(prev);
      fetchUsers(prev, userSearch);
    }
  };

  const handleUserStartDateChange = (value: string) => {
    setUserStartDate(value);
    setUserPage(1);
    if (userEndDate) {
      fetchUsers(1, userSearch, { start: value, end: userEndDate });
    }
  };

  const handleUserEndDateChange = (value: string) => {
    setUserEndDate(value);
    setUserPage(1);
    if (userStartDate) {
      fetchUsers(1, userSearch, { start: userStartDate, end: value });
    }
  };

  /* ---------------- INPUT HANDLER ---------------- */

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {

    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        e.target.type === "number"
          ? value === "" ? "" : Number(value)
          : value,
    }));
    
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });
  };

  /* ---------------- SUBMIT ---------------- */

  const handleSubmit = async (e: FormEvent) => {

    e.preventDefault();

    const validationErrors = validateAutomationRule(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {

      const endpoint = endpoints[formType];

      const payload = {

        ruleName: form.ruleName.trim(),
        priority: Number(form.priority),
        triggerType: form.triggerType,
        triggerValue: Number(form.triggerValue),

        // ✅ ONLY ADDED LINE
        actions: form.actions,

        emailTemplateId: form.actions?.email
          ? form.emailTemplateId
          : null,

        whatsappTemplateKey: form.actions?.whatsapp
          ? form.whatsappTemplateKey
          : null,

        couponId: form.actions?.coupon
          ? form.couponId
          : null,

        maxRetry: Number(form.maxRetry),
        startsAt: form.startsAt || null,
        expiresAt: form.expiresAt || null,
        isActive: form.isActive,

        targetType: form.targetType,
        targetUsers:
          form.targetType === "SELECTED"
            ? form.targetUsers
            : [],
      };

      let resp: any;

      if (form._id) {
        resp = await Put(`${endpoint.update}${form._id}`, payload);
      } else {
        resp = await Post(endpoint.create, payload);
      }

      if (resp?.success) {

        const refreshed: any = await Fetch(endpoints.AutomationRule.fetchAll);

        setFilteredData(refreshed?.data?.result || []);

        handleApiSuccess(resp);

        onClose();

      } else {
        toast.error("Failed to save rule");
      }

    } catch (error) {

      handleApiError(error);
      

    } finally {
      setLoading(false);
    }

  };

  /* ---------------- UI ---------------- */

  return (
    <form onSubmit={handleSubmit} noValidate>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <BasicInfoSection
          form={form}
          handleChange={handleChange}
          errors={errors}
        />

        <TriggerSection
          form={form}
          handleChange={handleChange}
          getTriggerValueLabel={getTriggerValueLabel}
        />

        <TargetUserSection
          form={form}
          setForm={setForm}
          users={users}
          userSearch={userSearch}
          setUserSearch={setUserSearch}
          userStartDate={userStartDate}
          userEndDate={userEndDate}
          onUserStartDateChange={handleUserStartDateChange}
          onUserEndDateChange={handleUserEndDateChange}
          userPagination={userPagination}
          handleNextUsers={handleNextUsers}
          handlePrevUsers={handlePrevUsers}
        />

        <ActionSection
          form={form}
          setForm={setForm}
          coupons={coupons}
          handleChange={handleChange}
          templates={templates}
          whatsappTemplates={whatsappTemplates}
          errors={errors}

        />

        <ExecutionSection
          form={form}
          handleChange={handleChange}
        />

        <StatusSection
          form={form}
          setForm={setForm}
        />

      </div>

      <div className="flex gap-3 mt-6">
        <button type="submit" disabled={loading} className="bg-primary text-white px-4 py-2 rounded">
          {loading ? "Saving..." : form._id ? "Update" : "Save"}
        </button>

        <button type="button" onClick={onClose} className="bg-red-600 text-white px-4 py-2 rounded">
          Cancel
        </button>
      </div>

    </form>
  );
};

export default AutomationRuleForm;
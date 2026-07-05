"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Delete, Fetch } from "@/hooks/apiUtils";
import { useAuth } from "@/context/AuthContext";
import { formatRelativeTime } from "@/utils/formatRelativeTime";
import Loader from "@/components/common/Loader";

const SECURITY_BASE = "admin/security";

type AdminSession = {
  id: string;
  current: boolean;
  browser: string;
  operatingSystem: string;
  ipAddress: string;
  lastActiveAt: string;
  createdAt: string;
};

const ActiveSessionsSection = () => {
  const { logout } = useAuth();
  const [sessions, setSessions] = useState<AdminSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokingOthers, setRevokingOthers] = useState(false);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const response: any = await Fetch(`${SECURITY_BASE}/sessions`);
      if (response?.success) {
        setSessions(response.data?.sessions ?? []);
      }
    } catch {
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleRevokeSession = async (session: AdminSession) => {
    setRevokingId(session.id);
    try {
      const response: any = await Delete(`${SECURITY_BASE}/sessions/${session.id}`);
      if (response?.success) {
        toast.success("Session logged out");
        if (response.data?.currentSessionRevoked) {
          logout();
          return;
        }
        await loadSessions();
      }
    } catch {
      // toast handled by apiUtils
    } finally {
      setRevokingId(null);
    }
  };

  const handleRevokeOthers = async () => {
    setRevokingOthers(true);
    try {
      const response: any = await Delete(`${SECURITY_BASE}/sessions`);
      if (response?.success) {
        toast.success("Logged out all other devices");
        await loadSessions();
      }
    } catch {
      // toast handled by apiUtils
    } finally {
      setRevokingOthers(false);
    }
  };

  const hasOtherSessions = sessions.some((session) => !session.current);

  return (
    <section className="border border-gray-200 rounded-lg p-6">
      <h2 className="text-lg font-medium mb-4">Active Sessions</h2>

      {loading ? (
        <Loader />
      ) : sessions.length === 0 ? (
        <p className="text-sm text-gray-500">No active sessions found.</p>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => (
            <div
              key={session.id}
              className="flex flex-wrap items-start justify-between gap-4 border border-gray-100 rounded-lg p-4"
            >
              <div className="space-y-1">
                <p className="font-medium text-gray-900">
                  {session.browser} • {session.operatingSystem}
                </p>
                <p className="text-sm text-gray-600">{session.ipAddress}</p>
                <p className="text-sm text-gray-500">
                  Last active: {formatRelativeTime(session.lastActiveAt)}
                </p>
                {session.current && (
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                    Current Device
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleRevokeSession(session)}
                disabled={revokingId === session.id}
                className="px-4 py-2 border border-red-500 text-red-600 rounded hover:bg-red-50 disabled:opacity-50"
              >
                {revokingId === session.id ? "Logging out..." : "Logout"}
              </button>
            </div>
          ))}
        </div>
      )}

      {hasOtherSessions && (
        <div className="mt-6 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={handleRevokeOthers}
            disabled={revokingOthers}
            className="px-4 py-2 border border-primary text-primary rounded hover:bg-primary/5 disabled:opacity-50"
          >
            {revokingOthers ? "Logging out..." : "Logout All Other Devices"}
          </button>
        </div>
      )}
    </section>
  );
};

export default ActiveSessionsSection;

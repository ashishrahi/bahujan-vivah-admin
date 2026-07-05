"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import Image from "next/image";
import Loader from "@/components/common/Loader";
import Modal from "@/components/common/Modal";
import { Fetch, Post } from "@/hooks/apiUtils";
import ActiveSessionsSection from "@/components/settings/ActiveSessionsSection";
import LoginActivitySection from "@/components/settings/LoginActivitySection";

type TwoFactorStatus = {
  enabled: boolean;
  confirmedAt: string | null;
  backupCodesRemaining: number;
};

type SetupData = {
  qrCode: string;
  manualKey: string;
};

type VerificationMode = "disable" | "regenerate";

const TWO_FA_BASE = "admin/2fa";

const ComingSoonCard = ({ title }: { title: string }) => (
  <section className="border border-gray-200 rounded-lg p-6">
    <h2 className="text-lg font-medium mb-2">{title}</h2>
    <p className="text-sm text-gray-500">Coming Soon</p>
  </section>
);

const SecuritySettingsPage: React.FC = () => {
  const [status, setStatus] = useState<TwoFactorStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [setupData, setSetupData] = useState<SetupData | null>(null);
  const [enableCode, setEnableCode] = useState("");
  const [isEnabling, setIsEnabling] = useState(false);
  const [newBackupCodes, setNewBackupCodes] = useState<string[] | null>(null);

  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [verifyMode, setVerifyMode] = useState<VerificationMode>("disable");
  const [verificationCode, setVerificationCode] = useState("");
  const [isUsingBackupCode, setIsUsingBackupCode] = useState(false);
  const [backupCode, setBackupCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const response: any = await Fetch(`${TWO_FA_BASE}/status`);
      if (response?.success) {
        setStatus(response.data);
      }
    } catch {
      setStatus(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const resetVerificationState = () => {
    setVerificationCode("");
    setIsUsingBackupCode(false);
    setBackupCode("");
    setVerifyModalOpen(false);
  };

  const handleStartEnable = async () => {
    try {
      const response: any = await Post(`${TWO_FA_BASE}/setup`, {});
      if (response?.success) {
        setSetupData(response.data);
        setEnableCode("");
        setNewBackupCodes(null);
        setSetupModalOpen(true);
      }
    } catch {
      // toast handled by apiUtils
    }
  };

  const handleEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsEnabling(true);
    try {
      const response: any = await Post(`${TWO_FA_BASE}/enable`, {
        code: enableCode,
      });
      if (response?.success) {
        setNewBackupCodes(response.data?.backupCodes ?? null);
        toast.success("Two-factor authentication enabled");
        await loadStatus();
      }
    } catch {
      // toast handled by apiUtils
    } finally {
      setIsEnabling(false);
    }
  };

  const closeSetupModal = () => {
    setSetupModalOpen(false);
    setSetupData(null);
    setEnableCode("");
    setNewBackupCodes(null);
    loadStatus();
  };

  const openVerifyModal = (mode: VerificationMode) => {
    setVerifyMode(mode);
    setVerificationCode("");
    setIsUsingBackupCode(false);
    setBackupCode("");
    setVerifyModalOpen(true);
  };

  const handleVerifiedAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);

    const payload = isUsingBackupCode
      ? { backupCode: backupCode.trim() }
      : { code: verificationCode };

    const endpoint =
      verifyMode === "disable"
        ? `${TWO_FA_BASE}/disable`
        : `${TWO_FA_BASE}/backup-codes/regenerate`;

    try {
      const response: any = await Post(endpoint, payload);
      if (response?.success) {
        if (verifyMode === "disable") {
          toast.success("Two-factor authentication disabled");
          resetVerificationState();
          await loadStatus();
        } else {
          setNewBackupCodes(response.data?.backupCodes ?? null);
          toast.success("Backup codes regenerated");
          resetVerificationState();
          await loadStatus();
        }
      }
    } catch {
      // toast handled by apiUtils
    } finally {
      setIsVerifying(false);
    }
  };

  if (loading && !status) return <Loader />;

  return (
    <div className="space-y-6">
      <ComingSoonCard title="Change Password" />

      <section className="border border-gray-200 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h2 className="text-lg font-medium">Two-Factor Authentication</h2>
          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold ${
              status?.enabled
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {status?.enabled ? "Enabled" : "Disabled"}
          </span>
        </div>

        {!status?.enabled && (
          <p className="text-sm text-gray-600 mb-4">
            Protect your admin account by requiring an authenticator code when
            signing in.
          </p>
        )}

        {status?.enabled && (
          <div className="space-y-2 text-sm text-gray-600 mb-6">
            {status.confirmedAt && (
              <p>
                Enabled On:{" "}
                {new Date(status.confirmedAt).toLocaleString()}
              </p>
            )}
            <p>
              Backup Codes Remaining:{" "}
              <span className="font-semibold text-gray-900">
                {status.backupCodesRemaining}
              </span>
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {!status?.enabled ? (
            <button
              type="button"
              onClick={handleStartEnable}
              className="px-4 py-2 bg-primary text-white rounded hover:opacity-90"
            >
              Enable 2FA
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openVerifyModal("regenerate")}
                className="px-4 py-2 border border-primary text-primary rounded hover:bg-primary/5"
              >
                Regenerate Backup Codes
              </button>
              <button
                type="button"
                onClick={() => openVerifyModal("disable")}
                className="px-4 py-2 border border-red-500 text-red-600 rounded hover:bg-red-50"
              >
                Disable 2FA
              </button>
            </>
          )}
        </div>
      </section>

      {newBackupCodes && !setupModalOpen && !verifyModalOpen && (
        <section className="border border-amber-300 bg-amber-50 rounded-lg p-6">
          <h3 className="text-lg font-medium text-amber-900 mb-2">
            Save your backup codes
          </h3>
          <p className="text-sm text-amber-800 mb-4">
            Store these codes in a safe place. Each code can only be used once.
          </p>
          <ul className="grid grid-cols-2 gap-2 font-mono text-sm mb-4">
            {newBackupCodes.map((code) => (
              <li key={code} className="bg-white px-3 py-2 rounded border">
                {code}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setNewBackupCodes(null)}
            className="px-4 py-2 bg-primary text-white rounded"
          >
            I have saved these codes
          </button>
        </section>
      )}

      <ActiveSessionsSection />
      <LoginActivitySection />

      <Modal
        formtype="Enable Two-Factor Authentication"
        isVisible={setupModalOpen}
        onClose={closeSetupModal}
      >
        {newBackupCodes ? (
          <div>
            <p className="text-sm text-gray-600 mb-4">
              Two-factor authentication is now enabled. Save these backup codes
              before closing.
            </p>
            <ul className="grid grid-cols-2 gap-2 font-mono text-sm mb-4">
              {newBackupCodes.map((code) => (
                <li key={code} className="bg-gray-50 px-3 py-2 rounded border">
                  {code}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={closeSetupModal}
              className="px-4 py-2 bg-primary text-white rounded"
            >
              Done
            </button>
          </div>
        ) : setupData ? (
          <div>
            <p className="text-sm text-gray-600 mb-4">
              Scan this QR code with your authenticator app, then enter the
              6-digit code to confirm.
            </p>
            <div className="flex justify-center mb-4">
              <Image
                src={setupData.qrCode}
                alt="2FA QR Code"
                width={200}
                height={200}
                unoptimized
              />
            </div>
            <p className="text-sm text-gray-600 mb-1">Manual entry key:</p>
            <p className="font-mono text-sm bg-gray-50 p-3 rounded mb-4 break-all">
              {setupData.manualKey}
            </p>
            <form onSubmit={handleEnable}>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={enableCode}
                placeholder="6-digit code"
                className="w-full p-3 border border-gray-300 rounded mb-4 focus:outline-none focus:border-primary"
                onChange={(e) =>
                  setEnableCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
              />
              <button
                type="submit"
                disabled={enableCode.length !== 6 || isEnabling}
                className="w-full bg-primary text-white py-2 rounded disabled:opacity-50"
              >
                {isEnabling ? "Enabling..." : "Confirm & Enable"}
              </button>
            </form>
          </div>
        ) : (
          <Loader />
        )}
      </Modal>

      <Modal
        formtype={
          verifyMode === "disable"
            ? "Disable Two-Factor Authentication"
            : "Regenerate Backup Codes"
        }
        isVisible={verifyModalOpen}
        onClose={resetVerificationState}
      >
        <p className="text-sm text-gray-600 mb-4">
          {verifyMode === "disable"
            ? "Verify your identity to disable two-factor authentication."
            : "Verify your identity to generate new backup codes. Old codes will stop working."}
        </p>
        {isUsingBackupCode ? (
          <form onSubmit={handleVerifiedAction}>
            <input
              type="text"
              value={backupCode}
              placeholder="ABCD-EFGH"
              className="w-full p-3 border border-gray-300 rounded mb-4 uppercase focus:outline-none focus:border-primary"
              onChange={(e) => setBackupCode(e.target.value)}
            />
            <button
              type="submit"
              disabled={backupCode.trim().length < 9 || isVerifying}
              className="w-full bg-primary text-white py-2 rounded mb-3 disabled:opacity-50"
            >
              {isVerifying ? "Verifying..." : "Verify"}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsUsingBackupCode(false);
                setBackupCode("");
              }}
              className="w-full border border-primary text-primary py-2 rounded"
            >
              Use Authenticator Code
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifiedAction}>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={verificationCode}
              placeholder="6-digit code"
              className="w-full p-3 border border-gray-300 rounded mb-4 focus:outline-none focus:border-primary"
              onChange={(e) =>
                setVerificationCode(
                  e.target.value.replace(/\D/g, "").slice(0, 6)
                )
              }
            />
            <button
              type="submit"
              disabled={verificationCode.length !== 6 || isVerifying}
              className="w-full bg-primary text-white py-2 rounded mb-3 disabled:opacity-50"
            >
              {isVerifying ? "Verifying..." : "Verify"}
            </button>
            <button
              type="button"
              onClick={() => setIsUsingBackupCode(true)}
              className="w-full border border-primary text-primary py-2 rounded"
            >
              Use Backup Code
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default SecuritySettingsPage;

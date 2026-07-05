"use client"

import { Post } from "@/hooks/apiUtils";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";
import { IoMdEye } from "react-icons/io";

import { IoEyeOff } from "react-icons/io5";

const Login: React.FC = () => {
  const { token, login } = useAuth();
  const [username, setUsername] = useState("");

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [loginToken, setLoginToken] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isUsingBackupCode, setIsUsingBackupCode] = useState(false);
  const [backupCode, setBackupCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const router = useRouter();

  const completeLogin = (response: any) => {
    if (response?.message === "Success" && response?.success) {
      const token = response?.data?.accessToken;
      const adminDetails = response?.data?.user;
      login(token, adminDetails);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const response: any = await Post(
      `${process.env.NEXT_PUBLIC_BASE_URL}public/admin/login`,
      {
        email: email,
        password: password,
      },
      5000
    );
    if (response?.success && response?.data?.requiresTwoFactor) {
      setRequiresTwoFactor(true);
      setLoginToken(response.data.loginToken);
      return;
    }
    completeLogin(response);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    try {
      const response: any = await Post(
        `${process.env.NEXT_PUBLIC_BASE_URL}public/admin/login/2fa`,
        {
          loginToken,
          code: verificationCode,
        },
        5000
      );
      completeLogin(response);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerifyBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    try {
      const response: any = await Post(
        `${process.env.NEXT_PUBLIC_BASE_URL}public/admin/login/2fa`,
        {
          loginToken,
          backupCode: backupCode.trim(),
        },
        5000
      );
      completeLogin(response);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleBack = () => {
    setRequiresTwoFactor(false);
    setLoginToken("");
    setVerificationCode("");
    setIsUsingBackupCode(false);
    setBackupCode("");
  };

  useEffect(() => {
    router.prefetch("/dashboard");
  }, [router]);

  return (
    <>
      {!token && (
        <div className="flex items-center justify-center h-screen">
          <div className="flex flex-col lg:min-h-screen h-full lg:flex-row justify-center items-center lg:gap-20">
            <div className="w-full lg:w-1/2 order-1 lg:order-2 lg:bg-primary/10 lg:min-h-screen flex items-center justify-center">
              <div className="px-4 lg:px-0">
                <Image
                  src={"/assets/login/login.png"}
                  alt="Illustration"
                  width={100}
                  height={100}
                  priority
                  unoptimized
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="w-full lg:w-1/2 order-2 lg:order-1 lg:pl-20">
              <div className="px-5 mb-5">
                <Image
                  src={"/assets/logo/unfaze_logo.png"}
                  alt="logo"
                  width={240}
                  height={160}
                  priority
                />
              </div>
              <div className="p-5 pt-3">
                {requiresTwoFactor ? (
                  <>
                    <h2 className="text-3xl font-semibold mb-5">
                      Two-Factor Authentication
                    </h2>
                    {error && <p className="text-red-500 mb-4">{error}</p>}
                    {isUsingBackupCode ? (
                      <>
                        <p className="text-gray-600 mb-5">
                          Enter one of your backup recovery codes.
                        </p>
                        <form onSubmit={handleVerifyBackup}>
                          <input
                            type="text"
                            value={backupCode}
                            placeholder="ABCD-EFGH"
                            className="w-full p-3 border-b border-b-gray-300 focus:outline-none focus:border-primary mb-5 uppercase"
                            onChange={(e) => setBackupCode(e.target.value)}
                          />
                          <button
                            type="submit"
                            disabled={
                              backupCode.trim().length < 9 || isVerifying
                            }
                            className="w-full bg-primary text-white py-2 rounded mb-3 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isVerifying ? "Verifying..." : "Verify"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsUsingBackupCode(false);
                              setBackupCode("");
                            }}
                            className="w-full border border-primary text-primary py-2 rounded mb-3"
                          >
                            Use Authenticator Code
                          </button>
                          <button
                            type="button"
                            onClick={handleBack}
                            className="w-full border border-primary text-primary py-2 rounded"
                          >
                            Back
                          </button>
                        </form>
                      </>
                    ) : (
                      <>
                        <p className="text-gray-600 mb-5">
                          Enter the 6-digit code from your authenticator app.
                        </p>
                        <form onSubmit={handleVerify}>
                          <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={6}
                            value={verificationCode}
                            placeholder="6-digit code"
                            className="w-full p-3 border-b border-b-gray-300 focus:outline-none focus:border-primary mb-5"
                            onChange={(e) =>
                              setVerificationCode(
                                e.target.value.replace(/\D/g, "").slice(0, 6)
                              )
                            }
                          />
                          <button
                            type="submit"
                            disabled={
                              verificationCode.length !== 6 || isVerifying
                            }
                            className="w-full bg-primary text-white py-2 rounded mb-3 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isVerifying ? "Verifying..." : "Verify"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsUsingBackupCode(true)}
                            className="w-full border border-primary text-primary py-2 rounded mb-3"
                          >
                            Use Backup Code
                          </button>
                          <button
                            type="button"
                            onClick={handleBack}
                            className="w-full border border-primary text-primary py-2 rounded"
                          >
                            Back
                          </button>
                        </form>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <h2 className="text-3xl font-semibold mb-5">
                      Welcome Back!
                    </h2>
                    {error && <p className="text-red-500 mb-4">{error}</p>}
                    <form onSubmit={handleSubmit}>
                      <input
                        type="text"
                        value={email}
                        placeholder="Username"
                        className="w-full p-3 border-b border-b-gray-300 focus:outline-none focus:border-primary"
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      <div className="flex mt-5 justify-between items-center border-b border-gray-300 focus:outline-none focus:border-primary p-3 mb-5">
                        <input
                          value={password}
                          placeholder="Password"
                          className="w-full outline-none"
                          type={showPassword ? "text" : "password"}
                          onChange={(e) => setPassword(e.target.value)}
                        />
                        {showPassword ? (
                          <IoMdEye
                            onClick={() => setShowPassword(false)}
                            size={25}
                            className="text-primary"
                          />
                        ) : (
                          <IoEyeOff
                            onClick={() => setShowPassword(true)}
                            size={25}
                            className="text-primary"
                          />
                        )}
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-primary text-white py-2 rounded"
                      >
                        Login
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;

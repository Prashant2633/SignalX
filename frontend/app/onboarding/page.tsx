"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../store/authStore";
import { authService } from "../../services/authService";
import { PhoneStep } from "../../components/onboarding/PhoneStep";
import { OTPStep } from "../../components/onboarding/OTPStep";
import { ProfileStep } from "../../components/onboarding/ProfileStep";
import { Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function OnboardingPage() {
  const router = useRouter();
  const { isAuthenticated, user, setAuth, updateUser } = useAuthStore();
  const [step, setStep] = useState<"phone" | "otp" | "profile">("phone");
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Redirect if already fully logged in and profile complete
  useEffect(() => {
    if (isAuthenticated && user?.is_profile_complete) {
      router.replace("/chat");
    } else if (isAuthenticated && user && !user.is_profile_complete) {
      setStep("profile");
    }
  }, [isAuthenticated, user, router]);

  const handlePhoneSubmit = async (enteredPhone: string) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      await authService.register(enteredPhone);
      setPhone(enteredPhone);
      setStep("otp");
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || "Registration failed. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (otp: string) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const response = await authService.verifyOtp(phone, otp);
      const { access_token, refresh_token, user: loggedUser } = response;
      
      setAuth(access_token, refresh_token, loggedUser);

      if (loggedUser.is_profile_complete) {
        router.replace("/chat");
      } else {
        setStep("profile");
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || "Invalid verification code. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfileSubmit = async (profileData: {
    display_name: string;
    username: string;
    bio: string;
    avatar: string;
  }) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const completedUser = await authService.setupProfile(profileData);
      updateUser(completedUser);
      router.replace("/chat");
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || "Failed to update profile. Username might be taken.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 min-h-screen w-full flex flex-col justify-between bg-gradient-to-tr from-[#f3f4f6] via-[#f8f9fb] to-[#eff6ff] dark:from-[#0F1113] dark:via-[#131518] dark:to-[#17191D] p-6 relative overflow-hidden">
      {/* Premium Background Blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#3A76F0]/10 dark:bg-[#3A76F0]/5 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Top Header */}
      <header className="flex items-center justify-between w-full max-w-6xl mx-auto py-4 shrink-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#3A76F0] flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Shield className="w-5 h-5" />
          </div>
          <span className="font-extrabold tracking-tight text-lg text-gray-900 dark:text-white">
            Signal<span className="text-[#3A76F0]">X</span>
          </span>
        </div>
      </header>

      {/* Main onboarding form block */}
      <main className="flex-1 flex items-center justify-center max-w-md w-full mx-auto my-12 shrink-0 z-10">
        <div className="w-full flex flex-col items-center">
          <AnimatePresence mode="wait">
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 text-xs font-semibold text-red-600 dark:text-red-400 text-center"
              >
                {errorMsg}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {step === "phone" && (
              <motion.div
                key="phone"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <PhoneStep onNext={handlePhoneSubmit} isLoading={isLoading} />
              </motion.div>
            )}
            {step === "otp" && (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <OTPStep
                  phone={phone}
                  onBack={() => setStep("phone")}
                  onNext={handleOtpSubmit}
                  isLoading={isLoading}
                />
              </motion.div>
            )}
            {step === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="w-full"
              >
                <ProfileStep onNext={handleProfileSubmit} isLoading={isLoading} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="w-full text-center py-4 text-xs text-gray-400 dark:text-gray-650 shrink-0 z-10 font-medium">
        SignalX — Private Conversations. Modern Engineering.
      </footer>
    </div>
  );
}

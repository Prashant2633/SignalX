import React, { useState } from "react";
import { MessageSquare, ArrowRight, ShieldCheck } from "lucide-react";

interface PhoneStepProps {
  onNext: (phone: string) => void;
  isLoading: boolean;
}

export const PhoneStep: React.FC<PhoneStepProps> = ({ onNext, isLoading }) => {
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Please enter a valid phone number (at least 10 digits).");
      return;
    }

    onNext("+" + digits);
  };

  return (
    <div className="w-full max-w-md p-8 rounded-3xl backdrop-blur-md bg-white/80 dark:bg-[#1A1D21]/80 border border-gray-200/50 dark:border-gray-800/40 shadow-2xl flex flex-col items-center">
      <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100/40 dark:border-blue-900/30 flex items-center justify-center text-[#3A76F0] mb-6 shadow-sm">
        <MessageSquare className="w-7 h-7" />
      </div>

      <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight text-center">
        Verify your phone number
      </h2>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center max-w-[280px] leading-relaxed">
        SignalX uses your phone number to identify you. Enter it below to receive an OTP.
      </p>

      <form onSubmit={handleSubmit} className="w-full mt-8 space-y-5">
        <div>
          <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">
            Phone Number
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-4 text-gray-400 dark:text-gray-500 font-medium text-sm">
              +
            </span>
            <input
              type="tel"
              placeholder="15555551234"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={isLoading}
              className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#0F1113]/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-650 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm font-medium"
            />
          </div>
          {error && <p className="text-red-500 text-[11px] mt-1.5 font-medium">{error}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading || !phone}
          className="w-full py-3 px-5 rounded-xl bg-[#3A76F0] hover:bg-blue-600 active:bg-blue-700 text-white font-semibold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed group shadow-lg shadow-blue-500/20 text-sm hover:-translate-y-0.5 active:translate-y-0"
        >
          {isLoading ? (
            <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              Continue
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 flex items-center gap-1.5 text-[10px] text-gray-400 dark:text-gray-500 font-medium">
        <ShieldCheck className="w-4 h-4 text-[#3A76F0]" />
        <span>End-to-end encrypted protocol active</span>
      </div>
    </div>
  );
};

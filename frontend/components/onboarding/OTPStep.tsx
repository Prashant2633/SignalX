import React, { useState } from "react";
import { ArrowLeft, ArrowRight, ShieldAlert } from "lucide-react";

interface OTPStepProps {
  phone: string;
  onBack: () => void;
  onNext: (otp: string) => void;
  isLoading: boolean;
}

export const OTPStep: React.FC<OTPStepProps> = ({ phone, onBack, onNext, isLoading }) => {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (otp.length !== 6) {
      setError("Please enter a 6-digit verification code.");
      return;
    }

    onNext(otp);
  };

  return (
    <div className="w-full max-w-md p-8 rounded-3xl backdrop-blur-md bg-white/80 dark:bg-[#1A1D21]/80 border border-gray-200/50 dark:border-gray-800/40 shadow-2xl flex flex-col items-center">
      <button
        onClick={onBack}
        disabled={isLoading}
        className="self-start flex items-center gap-1 text-[11px] font-bold text-gray-400 hover:text-gray-900 dark:text-gray-500 dark:hover:text-white transition-colors mb-6 disabled:opacity-50 uppercase tracking-wider"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back
      </button>

      <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight text-center">
        Enter verification code
      </h2>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center max-w-[280px] leading-relaxed">
        We've sent a verification code to <span className="font-bold text-gray-700 dark:text-gray-200">{phone}</span>.
      </p>

      <form onSubmit={handleSubmit} className="w-full mt-8 space-y-5">
        <div>
          <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2 text-center">
            6-Digit Code
          </label>
          <input
            type="text"
            maxLength={6}
            placeholder="123456"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            disabled={isLoading}
            className="w-full text-center tracking-[0.5em] font-mono text-2xl py-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#0F1113]/50 text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-bold"
          />
          {error && <p className="text-red-500 text-[11px] mt-1.5 font-medium text-center">{error}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading || otp.length !== 6}
          className="w-full py-3 px-5 rounded-xl bg-[#3A76F0] hover:bg-blue-600 active:bg-blue-700 text-white font-semibold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed group shadow-lg shadow-blue-500/20 text-sm hover:-translate-y-0.5 active:translate-y-0"
        >
          {isLoading ? (
            <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              Verify Code
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 p-3 rounded-xl bg-amber-500/5 dark:bg-amber-500/5 border border-amber-500/10 flex gap-2.5 text-[11px] text-amber-800 dark:text-amber-400 font-medium">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>Demo Mode:</strong> Use code <code className="font-mono bg-amber-500/10 dark:bg-amber-500/10 px-1.5 py-0.5 rounded font-bold">123456</code>.
        </span>
      </div>
    </div>
  );
};

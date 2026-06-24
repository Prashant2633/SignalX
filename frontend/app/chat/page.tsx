"use client";

import React, { useEffect } from "react";
import { useChatStore } from "../../store/chatStore";
import { ShieldAlert, ShieldCheck, Lock, Shield } from "lucide-react";

export default function ChatPage() {
  const setActiveId = useChatStore((state) => state.setActiveConversationId);

  // Clear active conversation on mount
  useEffect(() => {
    setActiveId(null);
  }, [setActiveId]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-[#F8F9FB] dark:bg-[#121417] p-8 text-center select-none">
      <div className="w-20 h-20 rounded-3xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100/50 dark:border-blue-900/20 flex items-center justify-center text-[#3A76F0] mb-6 shadow-sm relative group">
        <Shield className="w-10 h-10 animate-pulse" />
        <Lock className="w-4 h-4 text-[#3A76F0] absolute" />
      </div>

      <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
        Private Conversations. Modern Engineering.
      </h2>
      
      <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm max-w-sm leading-relaxed">
        Select a conversation from the sidebar to decrypt messages, or tap the new chat icon to search contacts.
      </p>

      <div className="mt-8 flex items-center gap-2 text-xs font-semibold text-gray-400 dark:text-gray-500 border border-gray-150/40 dark:border-gray-800/40 rounded-full px-4 py-1.5 bg-white dark:bg-[#1A1D21] shadow-sm">
        <ShieldCheck className="w-4 h-4 text-[#3A76F0]" />
        <span>End-to-end encrypted protocol active</span>
      </div>
    </div>
  );
}

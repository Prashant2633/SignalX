"use client";

import React, { useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../lib/queryClient";
import { useAuthStore } from "../../store/authStore";
import { useSocketStore } from "../../store/socketStore";

interface ProvidersProps {
  children: React.ReactNode;
}

export const Providers: React.FC<ProvidersProps> = ({ children }) => {
  const token = useAuthStore((state) => state.token);
  const connectSocket = useSocketStore((state) => state.connect);
  const disconnectSocket = useSocketStore((state) => state.disconnect);
  const initializeSocket = useSocketStore((state) => state.initialize);

  // Initialize Theme (Dark/Light mode) on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  // Manage socket connection lifecycle based on JWT auth
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    if (token) {
      // Connect and subscribe to connection status
      connectSocket();
      unsubscribe = initializeSocket();
    } else {
      disconnectSocket();
    }

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
      disconnectSocket();
    };
  }, [token, connectSocket, disconnectSocket, initializeSocket]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

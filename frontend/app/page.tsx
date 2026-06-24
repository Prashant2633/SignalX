"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../store/authStore";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/onboarding");
    } else if (user && !user.is_profile_complete) {
      router.replace("/onboarding");
    } else {
      router.replace("/chat");
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="flex-1 flex items-center justify-center bg-[#F8F9FB] dark:bg-[#121417]">
      <div className="w-10 h-10 border-4 border-[#3A76F0] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

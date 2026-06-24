import api from "./api";
import { User } from "@/types/user";

export const authService = {
  register: async (phone: string) => {
    const { data } = await api.post("/auth/register", { phone });
    return data;
  },

  verifyOtp: async (phone: string, otp: string) => {
    const { data } = await api.post("/auth/verify-otp", { phone, otp });
    return data;
  },

  setupProfile: async (profile: {
    display_name: string;
    username: string;
    bio?: string;
    avatar?: string;
  }) => {
    const { data } = await api.post("/auth/setup-profile", profile);
    return data;
  },

  getMe: async (): Promise<User> => {
    const { data } = await api.get("/auth/me");
    return data;
  },

  refresh: async (refreshToken: string) => {
    const { data } = await api.post("/auth/refresh", {
      refresh_token: refreshToken,
    });
    return data;
  },
};

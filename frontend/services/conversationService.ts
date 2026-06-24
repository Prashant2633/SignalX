import api from "./api";
import { Conversation } from "@/types/conversation";
import { Message, PaginatedMessages } from "@/types/message";

export const conversationService = {
  getAll: async (): Promise<Conversation[]> => {
    const { data } = await api.get("/conversations");
    return data;
  },

  getById: async (id: string): Promise<Conversation> => {
    const { data } = await api.get(`/conversations/${id}`);
    return data;
  },

  create: async (userId: string): Promise<Conversation> => {
    const { data } = await api.post("/conversations", { user_id: userId });
    return data;
  },

  getMessages: async (
    id: string,
    page = 1,
    perPage = 50
  ): Promise<PaginatedMessages> => {
    const { data } = await api.get(`/conversations/${id}/messages`, {
      params: { page, per_page: perPage },
    });
    return data;
  },

  sendMessage: async (
    conversationId: string,
    content: string,
    type = "text",
    replyToId?: string
  ): Promise<Message> => {
    const { data } = await api.post(
      `/conversations/${conversationId}/messages`,
      { content, type, reply_to_id: replyToId }
    );
    return data;
  },

  markRead: async (conversationId: string): Promise<void> => {
    await api.post(`/conversations/${conversationId}/read`);
  },
};

export const groupService = {
  create: async (group: {
    name: string;
    description?: string;
    avatar?: string;
    member_ids: string[];
  }): Promise<Conversation> => {
    const { data } = await api.post("/groups", group);
    return data;
  },

  update: async (
    conversationId: string,
    updates: { name?: string; description?: string; avatar?: string }
  ) => {
    const { data } = await api.put(`/groups/${conversationId}`, updates);
    return data;
  },

  addMember: async (conversationId: string, userId: string) => {
    await api.post(`/groups/${conversationId}/members`, { user_id: userId });
  },

  removeMember: async (conversationId: string, userId: string) => {
    await api.delete(`/groups/${conversationId}/members/${userId}`);
  },
};

export const messageService = {
  edit: async (messageId: string, content: string): Promise<Message> => {
    const { data } = await api.put(`/messages/${messageId}`, { content });
    return data;
  },

  delete: async (messageId: string): Promise<void> => {
    await api.delete(`/messages/${messageId}`);
  },
};

export const userService = {
  search: async (q: string) => {
    const { data } = await api.get("/users/search", { params: { q } });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get(`/users/${id}`);
    return data;
  },

  updateProfile: async (updates: {
    display_name?: string;
    username?: string;
    bio?: string;
    avatar?: string;
  }) => {
    const { data } = await api.put("/users/me", updates);
    return data;
  },
};

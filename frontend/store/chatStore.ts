import { create } from "zustand";
import { Conversation } from "../types/conversation";
import { Message } from "../types/message";

interface ChatState {
  conversations: Conversation[];
  activeConversationId: string | null;
  messagesByConvoId: Record<string, Message[]>;
  typingUsersByConvoId: Record<string, string[]>; // display_name or username of typing users
  
  setConversations: (conversations: Conversation[]) => void;
  updateConversation: (conversation: Partial<Conversation> & { id: string }) => void;
  setActiveConversationId: (id: string | null) => void;
  setMessages: (conversationId: string, messages: Message[]) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateMessage: (conversationId: string, messageId: string, updates: Partial<Message>) => void;
  deleteMessage: (conversationId: string, messageId: string) => void;
  
  setTyping: (conversationId: string, displayName: string, isTyping: boolean) => void;
  clearTyping: (conversationId: string) => void;
  
  incrementUnreadCount: (conversationId: string) => void;
  clearUnreadCount: (conversationId: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  conversations: [],
  activeConversationId: null,
  messagesByConvoId: {},
  typingUsersByConvoId: {},

  setConversations: (conversations) => set({ conversations }),

  updateConversation: (updated) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === updated.id ? { ...c, ...updated } : c
      ),
    })),

  setActiveConversationId: (activeConversationId) => set({ activeConversationId }),

  setMessages: (conversationId, messages) =>
    set((state) => ({
      messagesByConvoId: {
        ...state.messagesByConvoId,
        [conversationId]: messages,
      },
    })),

  addMessage: (conversationId, message) =>
    set((state) => {
      const current = state.messagesByConvoId[conversationId] || [];
      // Prevent duplicates
      if (current.some((m) => m.id === message.id)) {
        return state;
      }
      const updatedMessages = [...current, message];
      
      // Update last message of the conversation
      const updatedConvos = state.conversations.map((c) => {
        if (c.id === conversationId) {
          return {
            ...c,
            last_message: message,
            updated_at: message.created_at,
          };
        }
        return c;
      });

      return {
        messagesByConvoId: {
          ...state.messagesByConvoId,
          [conversationId]: updatedMessages,
        },
        conversations: updatedConvos,
      };
    }),

  updateMessage: (conversationId, messageId, updates) =>
    set((state) => {
      const current = state.messagesByConvoId[conversationId] || [];
      const updatedMessages = current.map((m) =>
        m.id === messageId ? { ...m, ...updates } : m
      );
      
      // Update conversation last message if it was the edited one
      const updatedConvos = state.conversations.map((c) => {
        if (c.id === conversationId && c.last_message?.id === messageId) {
          return {
            ...c,
            last_message: { ...c.last_message, ...updates },
          };
        }
        return c;
      });

      return {
        messagesByConvoId: {
          ...state.messagesByConvoId,
          [conversationId]: updatedMessages,
        },
        conversations: updatedConvos,
      };
    }),

  deleteMessage: (conversationId, messageId) =>
    set((state) => {
      const current = state.messagesByConvoId[conversationId] || [];
      const updatedMessages = current.filter((m) => m.id !== messageId);
      return {
        messagesByConvoId: {
          ...state.messagesByConvoId,
          [conversationId]: updatedMessages,
        },
      };
    }),

  setTyping: (conversationId, displayName, isTyping) =>
    set((state) => {
      const typists = state.typingUsersByConvoId[conversationId] || [];
      const alreadyTyping = typists.includes(displayName);

      if (isTyping && !alreadyTyping) {
        return {
          typingUsersByConvoId: {
            ...state.typingUsersByConvoId,
            [conversationId]: [...typists, displayName],
          },
        };
      } else if (!isTyping && alreadyTyping) {
        return {
          typingUsersByConvoId: {
            ...state.typingUsersByConvoId,
            [conversationId]: typists.filter((name) => name !== displayName),
          },
        };
      }
      return state;
    }),

  clearTyping: (conversationId) =>
    set((state) => ({
      typingUsersByConvoId: {
        ...state.typingUsersByConvoId,
        [conversationId]: [],
      },
    })),

  incrementUnreadCount: (conversationId) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId && state.activeConversationId !== conversationId
          ? { ...c, unread_count: (c.unread_count || 0) + 1 }
          : c
      ),
    })),

  clearUnreadCount: (conversationId) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId ? { ...c, unread_count: 0 } : c
      ),
    })),
}));

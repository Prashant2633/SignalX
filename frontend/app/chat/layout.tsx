"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../store/authStore";
import { useChatStore } from "../../store/chatStore";
import { useSocketStore } from "../../store/socketStore";
import { socketManager } from "../../lib/socket";
import { conversationService } from "../../services/conversationService";
import { Sidebar } from "../../components/sidebar/Sidebar";
import { SettingsPanel } from "../../components/settings/SettingsPanel";

interface ChatLayoutProps {
  children: React.ReactNode;
}

export default function ChatLayout({ children }: ChatLayoutProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { setConversations, addMessage, updateMessage, setTyping, conversations } = useChatStore();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // 1. Guard route: redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/onboarding");
    } else if (user && !user.is_profile_complete) {
      router.replace("/onboarding");
    }
  }, [isAuthenticated, user, router]);

  // 2. Fetch conversations on mount
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const fetchConvos = async () => {
      try {
        const convos = await conversationService.getAll();
        setConversations(convos);
      } catch (err) {
        console.error("Failed to load conversations:", err);
      }
    };
    
    fetchConvos();
  }, [isAuthenticated, setConversations]);

  // 3. Register WebSocket events
  useEffect(() => {
    if (!isAuthenticated) return;

    // Retrieve the socket instance
    const socket = socketManager.getSocket();
    if (!socket) return;

    const handleMessageReceive = (data: any) => {
      console.log("WS Event: message_receive", data);
      addMessage(data.conversation_id, data);
      
      // If conversation doesn't exist locally, refetch conversations list
      const exists = useChatStore.getState().conversations.some((c) => c.id === data.conversation_id);
      if (!exists) {
        conversationService.getAll().then(setConversations);
      }
      
      // Update unread count
      const activeId = useChatStore.getState().activeConversationId;
      if (activeId !== data.conversation_id) {
        useChatStore.getState().incrementUnreadCount(data.conversation_id);
      }
    };

    const handleMessageEdited = (data: any) => {
      console.log("WS Event: message_edited", data);
      updateMessage(data.conversation_id, data.id, {
        content: data.content,
        is_edited: true,
        edited_at: data.edited_at,
      });
    };

    const handleMessageDeleted = (data: any) => {
      console.log("WS Event: message_deleted", data);
      updateMessage(data.conversation_id, data.id, {
        is_deleted: true,
      });
    };

    const handleTypingStart = (data: any) => {
      console.log("WS Event: typing_start", data);
      if (data.user_id !== user?.id) {
        setTyping(data.conversation_id, data.display_name, true);
      }
    };

    const handleTypingStop = (data: any) => {
      console.log("WS Event: typing_stop", data);
      if (data.user_id !== user?.id) {
        setTyping(data.conversation_id, data.display_name, false);
      }
    };

    const handlePresenceChange = () => {
      // Simplest presence updates: trigger a refresh of conversations to reflect online indicators
      conversationService.getAll().then(setConversations);
    };

    // Attach listeners
    socket.on("message_receive", handleMessageReceive);
    socket.on("message_edited", handleMessageEdited);
    socket.on("message_deleted", handleMessageDeleted);
    socket.on("typing_start", handleTypingStart);
    socket.on("typing_stop", handleTypingStop);
    socket.on("user_online", handlePresenceChange);
    socket.on("user_offline", handlePresenceChange);

    // Cleanup listeners
    return () => {
      socket.off("message_receive", handleMessageReceive);
      socket.off("message_edited", handleMessageEdited);
      socket.off("message_deleted", handleMessageDeleted);
      socket.off("typing_start", handleTypingStart);
      socket.off("typing_stop", handleTypingStop);
      socket.off("user_online", handlePresenceChange);
      socket.off("user_offline", handlePresenceChange);
    };
  }, [isAuthenticated, addMessage, updateMessage, setTyping, setConversations, user?.id]);

  if (!isAuthenticated || (user && !user.is_profile_complete)) {
    return null;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white dark:bg-[#121417]">
      {/* Sidebar on left */}
      <Sidebar onOpenSettings={() => setIsSettingsOpen(true)} />

      {/* Main chat details viewport on right */}
      <div className="flex-1 h-full flex flex-col overflow-hidden relative">
        {children}
      </div>

      {/* Settings Dialog */}
      <SettingsPanel isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
}

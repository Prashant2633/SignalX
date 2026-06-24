"use client";

import React, { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useChatStore } from "../../../store/chatStore";
import { conversationService, messageService } from "../../../services/conversationService";
import { ChatHeader } from "../../../components/chat/ChatHeader";
import { MessageList } from "../../../components/chat/MessageList";
import { MessageInput } from "../../../components/chat/MessageInput";
import { Message } from "../../../types/message";
import { socketManager } from "../../../lib/socket";

interface ChatIdPageProps {
  params: Promise<{ id: string }>;
}

export default function ChatIdPage({ params }: ChatIdPageProps) {
  const { id: conversationId } = use(params);
  const router = useRouter();

  const activeId = useChatStore((state) => state.activeConversationId);
  const setActiveId = useChatStore((state) => state.setActiveConversationId);
  const conversations = useChatStore((state) => state.conversations);
  const messages = useChatStore((state) => state.messagesByConvoId[conversationId] || []);
  const setMessages = useChatStore((state) => state.setMessages);
  const addMessage = useChatStore((state) => state.addMessage);
  const updateMessage = useChatStore((state) => state.updateMessage);
  const clearUnread = useChatStore((state) => state.clearUnreadCount);

  // Pagination state
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Reply/Edit references state
  const [replyToMessage, setReplyToMessage] = useState<Message | null>(null);
  const [editMessage, setEditMessage] = useState<Message | null>(null);

  const conversation = conversations.find((c) => c.id === conversationId);

  // 1. Sync Active Conversation ID in store
  useEffect(() => {
    setActiveId(conversationId);
    clearUnread(conversationId);
    setPage(1);

    // Call mark read endpoint
    conversationService.markRead(conversationId).catch((err) => {
      console.error("Failed to mark conversation read:", err);
    });

    return () => {
      setActiveId(null);
    };
  }, [conversationId, setActiveId, clearUnread]);

  // 2. Fetch initial messages
  useEffect(() => {
    const fetchMessages = async () => {
      setIsLoadingMessages(true);
      try {
        const response = await conversationService.getMessages(conversationId, 1);
        setMessages(conversationId, response.messages.reverse()); // Reverse to show latest at bottom
        setHasMore(response.has_more);
      } catch (err) {
        console.error("Failed to load messages:", err);
      } finally {
        setIsLoadingMessages(false);
      }
    };

    fetchMessages();
  }, [conversationId, setMessages]);

  // 3. Load historical messages (pagination)
  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    const nextPage = page + 1;
    try {
      const response = await conversationService.getMessages(conversationId, nextPage);
      const reversedNewMessages = response.messages.reverse();
      
      // Prepend to current messages
      setMessages(conversationId, [...reversedNewMessages, ...messages]);
      setPage(nextPage);
      setHasMore(response.has_more);
    } catch (err) {
      console.error("Failed to fetch historical messages:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  // 4. Send message handler
  const handleSendMessage = async (content: string) => {
    const replyId = replyToMessage?.id;
    setReplyToMessage(null);

    try {
      // Send message to server (API returns the complete Message object)
      const sentMsg = await conversationService.sendMessage(
        conversationId,
        content,
        "text",
        replyId
      );

      // Add to store immediately for optimistic UI feel
      addMessage(conversationId, sentMsg);

      // Broadcast to other users over WebSockets
      const socket = socketManager.getSocket();
      if (socket) {
        socket.emit("message_send", sentMsg);
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  // 5. Edit message handler
  const handleSaveEditMessage = async (content: string) => {
    if (!editMessage) return;
    const msgId = editMessage.id;
    setEditMessage(null);

    try {
      const updated = await messageService.edit(msgId, content);
      
      // Update local state
      updateMessage(conversationId, msgId, {
        content: updated.content,
        is_edited: true,
        edited_at: updated.edited_at,
      });

      // Broadcast to other members over WebSocket
      const socket = socketManager.getSocket();
      if (socket) {
        socket.emit("message_edit", updated);
      }
    } catch (err) {
      console.error("Failed to edit message:", err);
    }
  };

  // 6. Delete message handler
  const handleDeleteMessage = async (messageId: string) => {
    try {
      await messageService.delete(messageId);
      
      // Update local state
      updateMessage(conversationId, messageId, {
        is_deleted: true,
      });

      // Broadcast to other members over WebSocket
      const socket = socketManager.getSocket();
      if (socket) {
        socket.emit("message_delete", {
          id: messageId,
          conversation_id: conversationId,
        });
      }
    } catch (err) {
      console.error("Failed to delete message:", err);
    }
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#F8F9FB] dark:bg-[#121417]">
        <div className="w-8 h-8 border-3 border-[#3A76F0] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden bg-white dark:bg-[#121417]">
      {/* Decrypted Room Header */}
      <ChatHeader conversation={conversation} />

      {/* Main message viewport */}
      {isLoadingMessages && messages.length === 0 ? (
        <div className="flex-1 flex items-center justify-center bg-[#F8F9FB] dark:bg-[#121417]">
          <div className="w-7 h-7 border-2 border-[#3A76F0] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <MessageList
          messages={messages}
          onReply={setReplyToMessage}
          onEdit={setEditMessage}
          onDelete={handleDeleteMessage}
          hasMore={hasMore}
          onLoadMore={handleLoadMore}
          isLoadingMore={isLoadingMore}
        />
      )}

      {/* Input area */}
      <MessageInput
        onSend={handleSendMessage}
        onSaveEdit={handleSaveEditMessage}
        replyTo={replyToMessage}
        editMessage={editMessage}
        onCancelReply={() => setReplyToMessage(null)}
        onCancelEdit={() => setEditMessage(null)}
        conversationId={conversationId}
      />
    </div>
  );
}

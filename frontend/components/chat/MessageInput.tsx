import React, { useState, useEffect, useRef } from "react";
import { Message } from "../../types/message";
import { Send, X, Edit, Paperclip, Smile } from "lucide-react";
import { socketManager } from "../../lib/socket";

interface MessageInputProps {
  onSend: (content: string) => void;
  onSaveEdit: (content: string) => void;
  replyTo: Message | null;
  editMessage: Message | null;
  onCancelReply: () => void;
  onCancelEdit: () => void;
  conversationId: string;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  onSaveEdit,
  replyTo,
  editMessage,
  onCancelReply,
  onCancelEdit,
  conversationId,
}) => {
  const [content, setContent] = useState("");
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isTypingRef = useRef(false);

  // Sync content with message to edit
  useEffect(() => {
    if (editMessage) {
      setContent(editMessage.content);
    } else {
      setContent("");
    }
  }, [editMessage]);

  // Reset input when active conversation changes
  useEffect(() => {
    setContent("");
    isTypingRef.current = false;
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, [conversationId]);

  const handleTyping = () => {
    const socket = socketManager.getSocket();
    if (!socket || !conversationId) return;

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit("typing_start", { conversation_id: conversationId });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      socket.emit("typing_stop", { conversation_id: conversationId });
    }, 2000);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    if (editMessage) {
      onSaveEdit(content.trim());
    } else {
      onSend(content.trim());
    }

    setContent("");
    isTypingRef.current = false;
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      const socket = socketManager.getSocket();
      if (socket) {
        socket.emit("typing_stop", { conversation_id: conversationId });
      }
    }
  };

  return (
    <div className="border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-[#1A1D21] p-3 flex flex-col gap-2 shrink-0 z-10">
      {/* Reply Preview Header */}
      {replyTo && (
        <div className="flex items-center justify-between bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 px-3 py-2 rounded-xl text-xs">
          <div className="flex-1 truncate pr-4">
            <span className="font-bold text-[#3A76F0] block mb-0.5">
              Replying to {replyTo.sender?.display_name || "Member"}
            </span>
            <span className="text-gray-500 dark:text-gray-400 truncate block">
              {replyTo.content}
            </span>
          </div>
          <button
            onClick={onCancelReply}
            className="p-1 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/40 text-gray-500 dark:text-gray-400"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Edit Preview Header */}
      {editMessage && (
        <div className="flex items-center justify-between bg-amber-50/40 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/30 px-3 py-2 rounded-xl text-xs">
          <div className="flex-1 truncate pr-4 flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
            <Edit className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Editing message: "{editMessage.content}"</span>
          </div>
          <button
            onClick={onCancelEdit}
            className="p-1 rounded-full hover:bg-amber-100 dark:hover:bg-amber-900/40 text-gray-500 dark:text-gray-400"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main input form */}
      <form onSubmit={handleSend} className="flex items-center gap-2">
        <button
          type="button"
          className="p-2.5 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <Paperclip className="w-5 h-5" />
        </button>

        <div className="flex-1 relative flex items-center">
          <input
            type="text"
            placeholder={editMessage ? "Edit message..." : "Write secure message..."}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              handleTyping();
            }}
            className="w-full pl-4 pr-10 py-3 rounded-2xl text-sm border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113] text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-650 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-all"
          />
          <button
            type="button"
            className="absolute right-3 text-gray-400 hover:text-gray-600 dark:hover:text-white"
          >
            <Smile className="w-5 h-5" />
          </button>
        </div>

        <button
          type="submit"
          disabled={!content.trim()}
          className="p-3 bg-[#3A76F0] hover:bg-blue-650 text-white rounded-2xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-blue-500/10 shrink-0"
        >
          <Send className="w-4.5 h-4.5" />
        </button>
      </form>
    </div>
  );
};

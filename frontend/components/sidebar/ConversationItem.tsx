import React from "react";
import { Conversation } from "../../types/conversation";
import { useChatStore } from "../../store/chatStore";
import { useAuthStore } from "../../store/authStore";
import { formatChatTimestamp } from "../../utils/dateUtils";
import { Users, User as UserIcon } from "lucide-react";

interface ConversationItemProps {
  conversation: Conversation;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({ conversation }) => {
  const activeId = useChatStore((state) => state.activeConversationId);
  const setActiveId = useChatStore((state) => state.setActiveConversationId);
  const clearUnread = useChatStore((state) => state.clearUnreadCount);
  const currentUser = useAuthStore((state) => state.user);

  const isSelected = activeId === conversation.id;

  const handleClick = () => {
    setActiveId(conversation.id);
    clearUnread(conversation.id);
  };

  // Get name and avatar to display
  let name = "";
  let avatarUrl = "";
  let isOnline = false;

  if (conversation.type === "direct") {
    const otherUser = conversation.other_user;
    name = otherUser?.display_name || otherUser?.username || otherUser?.id || "Encrypted Chat";
    avatarUrl = otherUser?.avatar || "";
    isOnline = otherUser?.is_online || false;
  } else {
    name = conversation.group_settings?.name || "Secure Group";
    avatarUrl = conversation.group_settings?.avatar || "";
  }

  // Build message snippet
  const lastMsg = conversation.last_message;
  let snippet = "Start a conversation";
  if (lastMsg) {
    const isMe = lastMsg.sender_id === currentUser?.id;
    if (lastMsg.is_deleted) {
      snippet = isMe ? "You deleted a message" : "Message deleted";
    } else {
      const senderPrefix = isMe ? "You: " : conversation.type === "group" ? `${lastMsg.sender?.display_name || "Member"}: ` : "";
      snippet = `${senderPrefix}${lastMsg.content}`;
    }
  }

  return (
    <button
      onClick={handleClick}
      className={`w-full p-3.5 flex items-center gap-3 border-b border-gray-50 dark:border-gray-800/40 text-left transition-colors duration-150 ${
        isSelected
          ? "bg-blue-50/50 dark:bg-blue-950/20 text-[#3A76F0]"
          : "hover:bg-gray-50/70 dark:hover:bg-gray-800/30"
      }`}
    >
      {/* Avatar Container */}
      <div className="relative shrink-0">
        <div className={`w-11 h-11 rounded-xl overflow-hidden flex items-center justify-center border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113]`}>
          {avatarUrl ? (
            <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
          ) : conversation.type === "group" ? (
            <Users className="w-5 h-5 text-gray-400" />
          ) : (
            <UserIcon className="w-5 h-5 text-gray-400" />
          )}
        </div>
        {/* Presence Dot */}
        {conversation.type === "direct" && isOnline && (
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border border-white dark:border-[#1A1D21] bg-green-500 flex">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          </span>
        )}
      </div>

      {/* Info Column */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline mb-0.5">
          <h4 className={`font-semibold truncate text-sm leading-tight ${isSelected ? "text-[#3A76F0] dark:text-blue-400" : "text-gray-900 dark:text-white"}`}>
            {name}
          </h4>
          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium shrink-0">
            {lastMsg ? formatChatTimestamp(lastMsg.created_at) : ""}
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate pr-2 flex-1">
            {snippet}
          </p>
          {conversation.unread_count > 0 && !isSelected && (
            <span className="h-5 min-w-5 px-1.5 flex items-center justify-center bg-[#3A76F0] text-white text-[10px] font-bold rounded-full">
              {conversation.unread_count}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};

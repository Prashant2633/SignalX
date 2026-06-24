import React from "react";
import { Conversation } from "../../types/conversation";
import { useAuthStore } from "../../store/authStore";
import { useChatStore } from "../../store/chatStore";
import { Users, User as UserIcon, Settings, Phone, Video } from "lucide-react";
import { formatLastSeen } from "../../utils/dateUtils";

interface ChatHeaderProps {
  conversation: Conversation;
  onOpenSettings?: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({ conversation, onOpenSettings }) => {
  const currentUser = useAuthStore((state) => state.user);
  const typingUsers = useChatStore((state) => state.typingUsersByConvoId[conversation.id] || []);

  let name = "";
  let avatarUrl = "";
  let isOnline = false;
  let statusText = "";

  if (conversation.type === "direct") {
    const otherUser = conversation.other_user;
    name = otherUser?.display_name || otherUser?.username || "Encrypted Chat";
    avatarUrl = otherUser?.avatar || "";
    isOnline = otherUser?.is_online || false;
    statusText = isOnline ? "Online" : formatLastSeen(otherUser?.last_seen || null);
  } else {
    name = conversation.group_settings?.name || "Group Chat";
    avatarUrl = conversation.group_settings?.avatar || "";
    
    // Group members names
    const membersList = conversation.members
      .map((m) => m.user?.display_name || m.user?.username || "")
      .filter(Boolean)
      .join(", ");
    statusText = membersList || "Secure Group";
  }

  // Override status text if typing
  if (typingUsers.length > 0) {
    statusText = `${typingUsers.join(", ")} is typing...`;
  }

  return (
    <div className="h-16 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-[#1A1D21] px-4 flex items-center justify-between shrink-0 shadow-sm z-10">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113]">
            {avatarUrl ? (
              <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
            ) : conversation.type === "group" ? (
              <Users className="w-5 h-5 text-gray-400" />
            ) : (
              <UserIcon className="w-5 h-5 text-gray-400" />
            )}
          </div>
          {conversation.type === "direct" && isOnline && (
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-[#1A1D21]"></span>
          )}
        </div>

        <div className="min-w-0">
          <h3 className="font-bold text-gray-900 dark:text-white text-sm truncate max-w-[200px] leading-tight">
            {name}
          </h3>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium truncate max-w-[250px] leading-none mt-0.5">
            {statusText}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          title="Voice Call"
          className="p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-850 transition-colors"
        >
          <Phone className="w-4.5 h-4.5" />
        </button>
        <button
          title="Video Call"
          className="p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-850 transition-colors"
        >
          <Video className="w-4.5 h-4.5" />
        </button>
        {conversation.type === "group" && onOpenSettings && (
          <button
            onClick={onOpenSettings}
            title="Group Info"
            className="p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-850 transition-colors"
          >
            <Settings className="w-4.5 h-4.5" />
          </button>
        )}
      </div>
    </div>
  );
};

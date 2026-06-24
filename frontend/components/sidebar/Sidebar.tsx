import React, { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { useChatStore } from "../../store/chatStore";
import { SearchBar } from "./SearchBar";
import { ConversationList } from "./ConversationList";
import { NewChatModal } from "./NewChatModal";
import { MessageSquarePlus, Settings, LogOut, User as UserIcon } from "lucide-react";
import { SettingsPanel } from "../settings/SettingsPanel";

interface SidebarProps {
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenSettings }) => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = () => {
    logout();
    window.location.reload();
  };

  return (
    <div className="w-80 h-full flex flex-col bg-white dark:bg-[#1A1D21] border-r border-gray-100 dark:border-gray-800 shrink-0">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/20 border border-gray-100 dark:border-gray-800 overflow-hidden flex items-center justify-center">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.display_name || "Profile"} className="w-full h-full object-cover" />
              ) : (
                <UserIcon className="w-5 h-5 text-gray-400" />
              )}
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border border-white dark:border-[#1A1D21] flex">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white leading-tight text-sm">
              {user?.display_name || "SignalX User"}
            </h3>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              @{user?.username || "username"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsNewChatOpen(true)}
            title="New Conversation"
            className="p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800/50 transition-colors"
          >
            <MessageSquarePlus className="w-5 h-5" />
          </button>
          <button
            onClick={onOpenSettings}
            title="Settings"
            className="p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800/50 transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-2 rounded-lg text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-3">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        <ConversationList filterQuery={searchQuery} />
      </div>

      {/* Modals */}
      <NewChatModal isOpen={isNewChatOpen} onClose={() => setIsNewChatOpen(false)} />
    </div>
  );
};

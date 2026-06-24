import React, { useState, useEffect } from "react";
import { X, Search, User as UserIcon, Users, Check, Plus, Minus, MessageSquare, PlusCircle } from "lucide-react";
import { userService, conversationService, groupService } from "../../services/conversationService";
import { useChatStore } from "../../store/chatStore";
import { UserPublic } from "../../types/user";

interface NewChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewChatModal: React.FC<NewChatModalProps> = ({ isOpen, onClose }) => {
  const [tab, setTab] = useState<"dm" | "group">("dm");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<UserPublic[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Group creation state
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [groupAvatar, setGroupAvatar] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<UserPublic[]>([]);

  const addConvo = useChatStore((state) => state.addMessage); // actually we need a way to insert a new conversation. Or we can just set active conversation and let the socket connection or refetch reload it.
  const setActiveId = useChatStore((state) => state.setActiveConversationId);
  const setConversations = useChatStore((state) => state.setConversations);
  const conversations = useChatStore((state) => state.conversations);

  // Reset modal state when closed/opened
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
      setSearchResults([]);
      setGroupName("");
      setGroupDesc("");
      setGroupAvatar("");
      setSelectedMembers([]);
      setTab("dm");
    }
  }, [isOpen]);

  // Debounced user search
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsLoading(true);
      try {
        const users = await userService.search(searchQuery.trim());
        setSearchResults(users);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setIsLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  if (!isOpen) return null;

  const handleStartDM = async (targetUser: UserPublic) => {
    setIsLoading(true);
    try {
      // Create conversation
      const convo = await conversationService.create(targetUser.id);
      
      // Update store: add if not already in list
      if (!conversations.some((c) => c.id === convo.id)) {
        setConversations([convo, ...conversations]);
      }
      setActiveId(convo.id);
      onClose();
    } catch (err) {
      console.error("Failed to start DM:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;

    setIsLoading(true);
    try {
      const convo = await groupService.create({
        name: groupName.trim(),
        description: groupDesc.trim() || undefined,
        avatar: groupAvatar.trim() || undefined,
        member_ids: selectedMembers.map((m) => m.id),
      });

      setConversations([convo, ...conversations]);
      setActiveId(convo.id);
      onClose();
    } catch (err) {
      console.error("Failed to create group:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMember = (u: UserPublic) => {
    if (selectedMembers.some((m) => m.id === u.id)) {
      setSelectedMembers(selectedMembers.filter((m) => m.id !== u.id));
    } else {
      setSelectedMembers([...selectedMembers, u]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1A1D21] w-full max-w-md rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">New Conversation</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-gray-100 dark:border-gray-800 p-2 gap-1 bg-gray-50/50 dark:bg-gray-950/10">
          <button
            onClick={() => setTab("dm")}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              tab === "dm"
                ? "bg-white dark:bg-[#0F1113] text-[#3A76F0] shadow-sm"
                : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Direct Message
          </button>
          <button
            onClick={() => setTab("group")}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
              tab === "group"
                ? "bg-white dark:bg-[#0F1113] text-[#3A76F0] shadow-sm"
                : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
            }`}
          >
            <Users className="w-4 h-4" />
            Group Chat
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4">
          {tab === "dm" ? (
            <div className="space-y-4 h-full flex flex-col">
              {/* Search Bar */}
              <div className="relative flex items-center">
                <Search className="absolute left-3 w-4.5 h-4.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by username, phone, or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Search Results */}
              <div className="flex-1 space-y-2 overflow-y-auto min-h-[250px]">
                {isLoading && (
                  <div className="flex items-center justify-center h-40">
                    <div className="w-6 h-6 border-2 border-[#3A76F0] border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
                {!isLoading && searchResults.length === 0 && searchQuery.trim().length >= 2 && (
                  <p className="text-center text-sm text-gray-400 py-10">No users found.</p>
                )}
                {!isLoading && searchQuery.trim().length < 2 && (
                  <p className="text-center text-xs text-gray-400 py-10 leading-relaxed">
                    Type at least 2 characters to search global SignalX users.
                  </p>
                )}
                {!isLoading &&
                  searchResults.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => handleStartDM(user)}
                      className="w-full p-3 rounded-xl flex items-center justify-between border border-gray-50 dark:border-gray-800/40 hover:bg-gray-50 dark:hover:bg-gray-800/30 text-left transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 dark:border-gray-800 flex items-center justify-center shrink-0">
                          {user.avatar ? (
                            <img src={user.avatar} alt={user.display_name || ""} className="w-full h-full object-cover" />
                          ) : (
                            <UserIcon className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm text-gray-900 dark:text-white">
                            {user.display_name}
                          </h4>
                          <p className="text-xs text-gray-400 dark:text-gray-500">
                            @{user.username}
                          </p>
                        </div>
                      </div>
                      <Plus className="w-4 h-4 text-blue-500" />
                    </button>
                  ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleCreateGroup} className="space-y-4">
              {/* Group Name & Desc */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1.5">
                    Group Name (Required)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Engineering Sync, Weekend Plans"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl text-sm border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1.5">
                    Description (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="What's this group about?"
                    value={groupDesc}
                    onChange={(e) => setGroupDesc(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl text-sm border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1.5">
                    Group Avatar URL (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="https://example.com/group-pic.jpg"
                    value={groupAvatar}
                    onChange={(e) => setGroupAvatar(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl text-sm border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Member Selector */}
              <div className="space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3">
                <label className="block text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
                  Add Members ({selectedMembers.length} selected)
                </label>

                {/* Selected members horizontal list */}
                {selectedMembers.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto py-1">
                    {selectedMembers.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center gap-1 bg-blue-50 dark:bg-blue-950/30 text-[#3A76F0] pl-2 pr-1 py-1 rounded-full text-xs font-medium border border-blue-100 dark:border-blue-900/30 shrink-0"
                      >
                        <span className="truncate max-w-[80px]">{m.display_name}</span>
                        <button
                          type="button"
                          onClick={() => toggleMember(m)}
                          className="p-0.5 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/50"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Search Bar for Group Members */}
                <div className="relative flex items-center">
                  <Search className="absolute left-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search users to add..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl text-sm border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Group Search Results */}
                <div className="space-y-1.5 overflow-y-auto max-h-[160px]">
                  {searchResults.map((user) => {
                    const isAdded = selectedMembers.some((m) => m.id === user.id);
                    return (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => toggleMember(user)}
                        className={`w-full p-2 rounded-xl flex items-center justify-between border transition-all text-left ${
                          isAdded
                            ? "bg-blue-50/20 border-blue-200 dark:bg-blue-950/10 dark:border-blue-900/55"
                            : "bg-white dark:bg-[#1A1D21] border-gray-50 dark:border-gray-800/40 hover:bg-gray-50 dark:hover:bg-gray-800/30"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 dark:border-gray-800 flex items-center justify-center shrink-0">
                            {user.avatar ? (
                              <img src={user.avatar} alt={user.display_name || ""} className="w-full h-full object-cover" />
                            ) : (
                              <UserIcon className="w-4 h-4 text-gray-400" />
                            )}
                          </div>
                          <div>
                            <h4 className="font-semibold text-xs text-gray-900 dark:text-white">
                              {user.display_name}
                            </h4>
                            <p className="text-[10px] text-gray-400 dark:text-gray-500">
                              @{user.username}
                            </p>
                          </div>
                        </div>
                        {isAdded ? (
                          <div className="p-0.5 rounded-full bg-blue-500 text-white">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        ) : (
                          <PlusCircle className="w-4.5 h-4.5 text-gray-400 hover:text-blue-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !groupName.trim() || selectedMembers.length === 0}
                className="w-full mt-4 py-3 rounded-xl bg-[#3A76F0] hover:bg-blue-600 active:bg-blue-700 text-white font-semibold transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-md"
              >
                {isLoading ? (
                  <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>Create Encrypted Group</>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

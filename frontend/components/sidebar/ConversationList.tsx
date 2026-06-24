import React from "react";
import { useChatStore } from "../../store/chatStore";
import { ConversationItem } from "./ConversationItem";
import { Shield } from "lucide-react";

interface ConversationListProps {
  filterQuery: string;
}

export const ConversationList: React.FC<ConversationListProps> = ({ filterQuery }) => {
  const conversations = useChatStore((state) => state.conversations);

  const getConvoName = (convo: any) => {
    if (convo.type === "direct") {
      const u = convo.other_user;
      return `${u?.display_name || ""} ${u?.username || ""} ${u?.phone || ""}`;
    }
    return convo.group_settings?.name || "";
  };

  const filtered = conversations
    .filter((convo) => {
      const searchStr = getConvoName(convo).toLowerCase();
      return searchStr.includes(filterQuery.toLowerCase());
    })
    .sort((a, b) => {
      const aTime = a.last_message ? new Date(a.last_message.created_at).getTime() : new Date(a.updated_at).getTime();
      const bTime = b.last_message ? new Date(b.last_message.created_at).getTime() : new Date(b.updated_at).getTime();
      return bTime - aTime;
    });

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 h-48 text-center">
        <Shield className="w-8 h-8 text-gray-300 dark:text-gray-700 mb-2" />
        <p className="text-sm text-gray-400 dark:text-gray-500 font-medium">
          {filterQuery ? "No conversations found" : "No active conversations"}
        </p>
        <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">
          {filterQuery ? "Try a different search query" : "Tap the message icon to start chatting"}
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-50 dark:divide-gray-800/10">
      {filtered.map((convo) => (
        <ConversationItem key={convo.id} conversation={convo} />
      ))}
    </div>
  );
};

import React, { useRef, useEffect } from "react";
import { Message } from "../../types/message";
import { MessageBubble } from "./MessageBubble";
import { formatChatTimestamp } from "../../utils/dateUtils";
import { parseISO, differenceInCalendarDays } from "date-fns";

interface MessageListProps {
  messages: Message[];
  onReply: (msg: Message) => void;
  onEdit: (msg: Message) => void;
  onDelete: (msgId: string) => void;
  hasMore: boolean;
  onLoadMore: () => void;
  isLoadingMore: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  onReply,
  onEdit,
  onDelete,
  hasMore,
  onLoadMore,
  isLoadingMore,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom when message list size increases
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Format and group messages with Date Separators
  const renderedElements: React.ReactNode[] = [];
  
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    const prevMsg = i > 0 ? messages[i - 1] : null;

    // Determine if date separator is needed
    let showDateSeparator = false;
    if (!prevMsg) {
      showDateSeparator = true;
    } else {
      try {
        const prevDate = parseISO(prevMsg.created_at);
        const currDate = parseISO(msg.created_at);
        if (differenceInCalendarDays(currDate, prevDate) > 0) {
          showDateSeparator = true;
        }
      } catch (e) {
        // Fallback
      }
    }

    if (showDateSeparator) {
      renderedElements.push(
        <div key={`sep-${msg.id}`} className="flex justify-center my-4 select-none">
          <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-[#15171A] px-2.5 py-1 rounded-full border border-gray-100 dark:border-gray-800/60 uppercase tracking-wider">
            {formatChatTimestamp(msg.created_at)}
          </span>
        </div>
      );
    }

    renderedElements.push(
      <MessageBubble
        key={msg.id}
        message={msg}
        onReply={onReply}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-4 py-3 flex flex-col space-y-1 chat-bg"
    >
      {/* Pagination Load More Button */}
      {hasMore && (
        <div className="flex justify-center pb-2 select-none">
          <button
            onClick={onLoadMore}
            disabled={isLoadingMore}
            className="text-xs text-[#3A76F0] hover:text-blue-600 bg-white dark:bg-[#1A1D21] border border-gray-100 dark:border-gray-800 rounded-full px-4 py-1.5 font-semibold hover:shadow-sm transition-all disabled:opacity-50"
          >
            {isLoadingMore ? "Loading historical chats..." : "Load Older Messages"}
          </button>
        </div>
      )}

      {/* Messages */}
      {renderedElements}

      <div ref={bottomRef} />
    </div>
  );
};

import React, { useState } from "react";
import { Message } from "../../types/message";
import { useAuthStore } from "../../store/authStore";
import { formatMessageTime } from "../../utils/dateUtils";
import { Check, CheckCheck, Trash2, Edit2, Reply, Smile, MoreVertical } from "lucide-react";

interface MessageBubbleProps {
  message: Message;
  onReply: (msg: Message) => void;
  onEdit: (msg: Message) => void;
  onDelete: (msgId: string) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  onReply,
  onEdit,
  onDelete,
}) => {
  const currentUser = useAuthStore((state) => state.user);
  const [showActions, setShowActions] = useState(false);

  const isMe = message.sender_id === currentUser?.id;
  const isDeleted = message.is_deleted;
  const isEdited = message.is_edited;

  // Determine message receipt status
  const getReceiptStatus = () => {
    if (!isMe) return null;
    const reads = message.receipts?.filter((r) => r.read_at);
    const delivers = message.receipts?.filter((r) => r.delivered_at);
    
    if (reads && reads.length > 0) {
      return "read";
    }
    if (delivers && delivers.length > 0) {
      return "delivered";
    }
    return "sent";
  };

  const status = getReceiptStatus();

  return (
    <div
      className={`flex w-full mb-3 group relative items-end ${
        isMe ? "justify-end" : "justify-start"
      }`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Sender Avatar for Group Chats */}
      {!isMe && message.sender && (
        <div className="w-7 h-7 rounded-lg overflow-hidden border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113] flex items-center justify-center shrink-0 mr-2 mb-0.5">
          {message.sender.avatar ? (
            <img src={message.sender.avatar} alt={message.sender.display_name || ""} className="w-full h-full object-cover" />
          ) : (
            <span className="text-[10px] font-bold text-gray-500">
              {message.sender.display_name?.charAt(0) || "U"}
            </span>
          )}
        </div>
      )}

      {/* Message Box */}
      <div className="max-w-[70%] flex flex-col">
        {/* Sender Name for Group Chats */}
        {!isMe && message.sender && (
          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-semibold mb-0.5 ml-1">
            {message.sender.display_name}
          </span>
        )}

        <div
          className={`rounded-2xl px-4 py-2.5 relative border shadow-sm ${
            isMe
              ? "bg-[#3A76F0] border-[#2D6BE8] text-white rounded-br-sm"
              : "bg-gray-100 dark:bg-[#24272C] border-gray-150/40 dark:border-gray-800/20 text-gray-900 dark:text-gray-100 rounded-bl-sm"
          }`}
        >
          {/* Reply Reference block */}
          {message.reply_to && (
            <div
              className={`text-xs pl-2.5 border-l-2 mb-2 py-1 select-none rounded-r-md ${
                isMe
                  ? "border-white/50 bg-black/10 text-white/90"
                  : "border-blue-500/70 bg-blue-500/5 text-gray-500 dark:text-gray-400"
              }`}
            >
              <p className="font-bold text-[10px] uppercase tracking-wider mb-0.5">
                {message.reply_to.sender_id === currentUser?.id ? "You" : message.reply_to.sender?.display_name || "Member"}
              </p>
              <p className="truncate line-clamp-1">{message.reply_to.content}</p>
            </div>
          )}

          {/* Message Content */}
          {isDeleted ? (
            <p className="text-sm italic opacity-60">This message was deleted</p>
          ) : (
            <div className="text-sm break-words whitespace-pre-wrap leading-relaxed">
              {message.content}
            </div>
          )}

          {/* Footer containing timestamp, edited tag, and checks */}
          <div
            className={`flex items-center gap-1 mt-1 justify-end text-[9px] ${
              isMe ? "text-white/80" : "text-gray-400 dark:text-gray-500"
            }`}
          >
            {isEdited && !isDeleted && <span>edited</span>}
            <span>{formatMessageTime(message.created_at)}</span>
            {isMe && !isDeleted && (
              <span className="flex">
                {status === "read" && <CheckCheck className="w-3.5 h-3.5 text-blue-200" />}
                {status === "delivered" && <CheckCheck className="w-3.5 h-3.5 opacity-60" />}
                {status === "sent" && <Check className="w-3.5 h-3.5 opacity-60" />}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Actions Popup on Hover */}
      {showActions && !isDeleted && (
        <div
          className={`absolute bottom-2 flex items-center bg-white dark:bg-[#1E2125] border border-gray-150 dark:border-gray-800 rounded-lg shadow-md py-0.5 px-1 gap-0.5 z-20 ${
            isMe ? "right-[102%] -mr-1" : "left-[102%] -ml-1"
          }`}
        >
          <button
            onClick={() => onReply(message)}
            title="Reply"
            className="p-1.5 rounded text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <Reply className="w-3.5 h-3.5" />
          </button>
          
          {isMe && (
            <>
              <button
                onClick={() => onEdit(message)}
                title="Edit"
                className="p-1.5 rounded text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onDelete(message.id)}
                title="Delete"
                className="p-1.5 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

import { UserPublic } from "./user";

export interface MessageReceipt {
  user_id: string;
  delivered_at: string | null;
  read_at: string | null;
}

export interface ReplyToMessage {
  id: string;
  content: string;
  sender_id: string;
  sender: UserPublic | null;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender: UserPublic | null;
  content: string;
  type: "text" | "image" | "file" | "voice" | "system";
  reply_to_id: string | null;
  reply_to: ReplyToMessage | null;
  status: "sending" | "sent" | "delivered" | "read";
  is_deleted: boolean;
  is_edited: boolean;
  created_at: string;
  edited_at: string | null;
  receipts: MessageReceipt[];
}

export interface PaginatedMessages {
  messages: Message[];
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
}

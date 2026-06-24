import { UserPublic } from "./user";
import { Message } from "./message";

export interface GroupSettings {
  name: string;
  description: string | null;
  avatar: string | null;
  admin_id: string;
}

export interface ConversationMember {
  user_id: string;
  user: UserPublic | null;
  role: "admin" | "member";
  joined_at: string;
  is_muted: boolean;
  is_archived: boolean;
  is_pinned: boolean;
  unread_count: number;
}

export interface Conversation {
  id: string;
  type: "direct" | "group";
  created_at: string;
  updated_at: string;
  members: ConversationMember[];
  group_settings: GroupSettings | null;
  last_message: Message | null;
  unread_count: number;
  other_user: UserPublic | null;
}

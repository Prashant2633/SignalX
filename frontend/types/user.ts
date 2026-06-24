export interface User {
  id: string;
  phone: string;
  username: string | null;
  display_name: string | null;
  avatar: string | null;
  bio: string | null;
  is_online: boolean;
  last_seen: string | null;
  is_profile_complete: boolean;
  created_at: string;
}

export interface UserPublic {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar: string | null;
  bio: string | null;
  is_online: boolean;
  last_seen: string | null;
}

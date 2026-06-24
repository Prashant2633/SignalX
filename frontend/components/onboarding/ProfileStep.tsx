import React, { useState } from "react";
import { User as UserIcon, Camera, ArrowRight } from "lucide-react";

interface ProfileStepProps {
  onNext: (profile: { display_name: string; username: string; bio: string; avatar: string }) => void;
  isLoading: boolean;
}

const PRESET_AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=150&h=150&q=80",
];

export const ProfileStep: React.FC<ProfileStepProps> = ({ onNext, isLoading }) => {
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState(PRESET_AVATARS[0]);
  const [customAvatar, setCustomAvatar] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!displayName.trim()) {
      setError("Display Name is required.");
      return;
    }
    if (!username.trim()) {
      setError("Username is required.");
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      setError("Username must be 3-20 characters (alphanumeric and underscores only).");
      return;
    }

    onNext({
      display_name: displayName.trim(),
      username: username.trim().toLowerCase(),
      bio: bio.trim(),
      avatar: customAvatar.trim() || avatar,
    });
  };

  return (
    <div className="w-full max-w-md p-8 rounded-3xl backdrop-blur-md bg-white/80 dark:bg-[#1A1D21]/80 border border-gray-200/50 dark:border-gray-800/40 shadow-2xl flex flex-col items-center">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight text-center">
        Set up your profile
      </h2>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center max-w-[280px] leading-relaxed">
        Profiles are encrypted. Your name, bio, and picture will be visible to your contacts.
      </p>

      <form onSubmit={handleSubmit} className="w-full mt-6 space-y-4">
        {/* Avatar Picker */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative w-18 h-18 rounded-full overflow-hidden border-2 border-blue-500 bg-gray-50 dark:bg-[#0F1113] flex items-center justify-center group shadow-sm">
            {customAvatar.trim() || avatar ? (
              <img
                src={customAvatar.trim() || avatar}
                alt="Avatar preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "";
                }}
              />
            ) : (
              <UserIcon className="w-6 h-6 text-gray-400" />
            )}
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <Camera className="w-4 h-4 text-white" />
            </div>
          </div>
          
          <div className="flex gap-1.5 justify-center">
            {PRESET_AVATARS.map((url, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setAvatar(url);
                  setCustomAvatar("");
                }}
                className={`w-6.5 h-6.5 rounded-full overflow-hidden border-2 transition-all ${
                  !customAvatar && avatar === url ? "border-[#3A76F0] scale-110" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img src={url} alt="Preset avatar" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <div className="w-full">
            <input
              type="text"
              placeholder="Or paste custom image URL"
              value={customAvatar}
              onChange={(e) => setCustomAvatar(e.target.value)}
              disabled={isLoading}
              className="w-full text-center text-[10px] py-1.5 rounded-lg border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#0F1113]/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Display Name Input */}
        <div>
          <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1.5">
            Display Name
          </label>
          <input
            type="text"
            required
            placeholder="John Doe"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#0F1113]/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-650 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-xs font-medium"
          />
        </div>

        {/* Username Input */}
        <div>
          <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1.5">
            Username (Search Key)
          </label>
          <input
            type="text"
            required
            placeholder="johndoe_99"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#0F1113]/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-650 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-xs font-medium"
          />
        </div>

        {/* Bio Input */}
        <div>
          <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1.5">
            Bio (Optional)
          </label>
          <textarea
            placeholder="Tell others about yourself..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            disabled={isLoading}
            rows={2}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-[#0F1113]/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-650 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-xs font-medium resize-none"
          />
        </div>

        {error && <p className="text-red-500 text-[11px] font-medium">{error}</p>}

        <button
          type="submit"
          disabled={isLoading || !displayName || !username}
          className="w-full py-3 px-5 rounded-xl bg-[#3A76F0] hover:bg-blue-600 active:bg-blue-700 text-white font-semibold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed group shadow-lg shadow-blue-500/20 text-sm hover:-translate-y-0.5 active:translate-y-0"
        >
          {isLoading ? (
            <div className="w-4.5 h-4.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              Finish Profile
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};

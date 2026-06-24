import React, { useState, useEffect } from "react";
import { X, User as UserIcon, Moon, Sun, Shield, Lock, Bell, Check, Edit2 } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { userService } from "../../services/conversationService";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose }) => {
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);

  const [activeTab, setActiveTab] = useState<"profile" | "appearance" | "privacy">("profile");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Initialize values
  useEffect(() => {
    if (user) {
      setDisplayName(user.display_name || "");
      setBio(user.bio || "");
      setAvatar(user.avatar || "");
    }
    
    // Check dark mode state in DOM
    const isDark = document.documentElement.classList.contains("dark");
    setIsDarkMode(isDark);
  }, [user, isOpen]);

  if (!isOpen) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccessMsg("");
    try {
      const updated = await userService.updateProfile({
        display_name: displayName.trim(),
        bio: bio.trim(),
        avatar: avatar.trim(),
      });
      updateUser(updated);
      setSuccessMsg("Profile updated successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error("Failed to update profile:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (newMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#1A1D21] w-full max-w-lg rounded-3xl border border-gray-100 dark:border-gray-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-950/10">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Settings</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Settings Tabs sidebar */}
          <div className="w-1/3 border-r border-gray-100 dark:border-gray-800 p-2 space-y-1 bg-gray-50/20 dark:bg-gray-950/5">
            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full py-2.5 px-3 rounded-xl text-left text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === "profile"
                  ? "bg-blue-50/50 dark:bg-blue-950/20 text-[#3A76F0]"
                  : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              <UserIcon className="w-4.5 h-4.5" />
              Profile
            </button>
            <button
              onClick={() => setActiveTab("appearance")}
              className={`w-full py-2.5 px-3 rounded-xl text-left text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === "appearance"
                  ? "bg-blue-50/50 dark:bg-blue-950/20 text-[#3A76F0]"
                  : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              {isDarkMode ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
              Appearance
            </button>
            <button
              onClick={() => setActiveTab("privacy")}
              className={`w-full py-2.5 px-3 rounded-xl text-left text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === "privacy"
                  ? "bg-blue-50/50 dark:bg-blue-950/20 text-[#3A76F0]"
                  : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              <Lock className="w-4.5 h-4.5" />
              Privacy
            </button>
          </div>

          {/* Settings Tab content */}
          <div className="flex-1 p-5 overflow-y-auto">
            {activeTab === "profile" && (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                {/* Avatar Display */}
                <div className="flex flex-col items-center gap-3">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden border border-gray-150 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                    {avatar ? (
                      <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                  <div className="w-full">
                    <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
                      Avatar URL
                    </label>
                    <input
                      type="text"
                      value={avatar}
                      onChange={(e) => setAvatar(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-xs border border-gray-250 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs border border-gray-250 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
                    Bio
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 rounded-xl text-xs border border-gray-250 dark:border-gray-800 bg-gray-50 dark:bg-[#0F1113] text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                  />
                </div>

                {successMsg && (
                  <p className="text-green-600 text-xs font-semibold flex items-center gap-1">
                    <Check className="w-4 h-4" /> {successMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoading || !displayName.trim()}
                  className="w-full py-2.5 rounded-xl bg-[#3A76F0] hover:bg-blue-600 active:bg-blue-700 text-white font-semibold transition-colors disabled:opacity-50 text-xs shadow-md shadow-blue-500/10"
                >
                  {isLoading ? "Saving changes..." : "Save Profile Info"}
                </button>
              </form>
            )}

            {activeTab === "appearance" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-[#0F1113] border border-gray-100 dark:border-gray-800">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-900 dark:text-white">Dark Theme</span>
                    <span className="text-[10px] text-gray-400">Reduce eye strain in dark environments</span>
                  </div>
                  <button
                    onClick={toggleDarkMode}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isDarkMode ? "bg-[#3A76F0]" : "bg-gray-250 dark:bg-gray-800"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        isDarkMode ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {activeTab === "privacy" && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#0F1113] border border-gray-100 dark:border-gray-800 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <Shield className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-gray-900 dark:text-white">End-to-End Encryption</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">
                        All communications are encrypted and signed locally before transmission. SignalX servers cannot read your messages.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

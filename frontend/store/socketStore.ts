import { create } from "zustand";
import { socketManager } from "../lib/socket";

interface SocketState {
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  initialize: () => () => void;
}

export const useSocketStore = create<SocketState>((set) => ({
  isConnected: false,
  connect: () => {
    socketManager.connect();
  },
  disconnect: () => {
    socketManager.disconnect();
  },
  initialize: () => {
    // Sync initial state
    set({ isConnected: socketManager.isConnected() });
    
    // Subscribe to connection updates
    const unsubscribe = socketManager.subscribe(() => {
      set({ isConnected: socketManager.isConnected() });
    });
    
    return unsubscribe;
  },
}));

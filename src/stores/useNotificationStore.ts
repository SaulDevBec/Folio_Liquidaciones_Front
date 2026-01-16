import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createEncryptedStorage } from "@/utils/encryption.ts";

interface NotificationState {
  showIconNotification: boolean;
  setShowIconNotification: (showIconNotification: boolean) => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set) => ({
      showIconNotification: false,
      setShowIconNotification: (showIconNotification: boolean) =>
        set((_) => ({ showIconNotification: showIconNotification })),
    }),
    {
      name: "notificationStore",
      storage: createEncryptedStorage<NotificationState>(),
    },
  ),
);

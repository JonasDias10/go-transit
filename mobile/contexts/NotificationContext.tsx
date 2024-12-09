import { NotificationSnackbar } from "@/components/NotificationSnackbar";
import React, { createContext, useState, useEffect } from "react";
import { ContextProps } from "./contextTypes";

const NOTIFICATION_TIMEOUT = 3000;

type Notification = {
  message: string;
  timeout?: number;
};

interface NotificationContextType {
  enqueueNotification: (message: string, timeout?: number) => void;
}

export const NotificationContext = createContext<NotificationContextType | null>(null);

export const NotificationProvider: React.FC<ContextProps> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [currNotification, setCurrNotification] = useState<Notification | null>(null);

  const enqueueNotification = (message: string, timeout = NOTIFICATION_TIMEOUT) => {
    setNotifications((prev) => [...prev, { message, timeout }]);
  };

  const dequeueNotification = () => {
    setNotifications((prev) => prev.slice(1));
    setCurrNotification(null);
  };

  useEffect(() => {
    const shouldShowNextNotification = notifications.length > 0 && !currNotification;

    if (shouldShowNextNotification) {
      const nextNotification = notifications[0];
      setCurrNotification(nextNotification);

      setTimeout(() => {
        if (nextNotification) dequeueNotification();
      }, nextNotification.timeout);
    }
  }, [notifications, currNotification]);

  return (
    <NotificationContext.Provider value={{ enqueueNotification }}>
      {children}
      {currNotification && <NotificationSnackbar message={currNotification.message} onDismiss={dequeueNotification} />}
    </NotificationContext.Provider>
  );
};

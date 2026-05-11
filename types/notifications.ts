export type NotificationType =
  | 'INVITATION'
  | 'SHIFT_STARTED'
  | 'SHIFT_FINISHED'
  | 'CHILD_PICKED_UP'
  | 'CHILD_DROPPED_OFF'
  | 'SHIFT_REMINDER'
  | 'SHIFT_CHANGE'
  | 'ETA_UPDATE';

export type NotificationChannelType =
  | 'PUSH'
  | 'EMAIL'
  | 'SMS'
  | 'IN_APP'
  | (string & {});

export type NotificationPriority =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH'
  | 'CRITICAL'
  | (string & {});

export type NotificationData = {
  shiftId?: string;
  shiftGroupId?: string;
  shiftGroupName?: string;
  driverUserId?: string;
  childId?: string;
  childName?: string;
  scheduledTime?: string;
  scheduleDescription?: string;
  eta?: string | number;
  route?: string;
  [key: string]: unknown;
};

export type AppNotification = {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
  channelType?: NotificationChannelType;
  type: NotificationType | (string & {});
  title?: string;
  message?: string;
  read?: boolean;
  userId?: string;
  data?: NotificationData;
  priority?: NotificationPriority;
};

export type NotificationsQueryParams = {
  channelType?: NotificationChannelType;
  read?: boolean;
  page?: number;
  limit?: number;
};

export type NotificationsPage = {
  results: AppNotification[];
  page?: number;
  limit?: number;
  totalPages?: number;
  totalResults?: number;
};

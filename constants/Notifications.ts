import type { AppNotification, NotificationType } from '@/types/notifications';

export type NotificationTypeMeta = {
  type: NotificationType;
  label: string;
  description: string;
  implemented: boolean;
};

type NotificationDisplayMeta = NotificationTypeMeta | {
  type: 'UNKNOWN';
  label: string;
  description: string;
  implemented: false;
};

export const notificationTypes: readonly NotificationTypeMeta[] = [
  {
    type: 'INVITATION',
    label: 'Invitación',
    description: 'Invitación a un grupo de turno',
    implemented: true,
  },
  {
    type: 'SHIFT_STARTED',
    label: 'Turno iniciado',
    description: 'Se inició un turno',
    implemented: true,
  },
  {
    type: 'SHIFT_FINISHED',
    label: 'Turno finalizado',
    description: 'Terminó un turno',
    implemented: true,
  },
  {
    type: 'CHILD_PICKED_UP',
    label: 'Niño recogido',
    description: 'El niño fue recogido',
    implemented: true,
  },
  {
    type: 'CHILD_DROPPED_OFF',
    label: 'Niño entregado',
    description: 'El niño fue dejado/entregado',
    implemented: true,
  },
  {
    type: 'SHIFT_REMINDER',
    label: 'Recordatorio de turno',
    description: 'Aviso previo al inicio del turno',
    implemented: true,
  },
  {
    type: 'SHIFT_CHANGE',
    label: 'Cambio de turno',
    description: 'Cambio en la información del turno',
    implemented: false,
  },
  {
    type: 'ETA_UPDATE',
    label: 'Actualización de ETA',
    description: 'Actualización de tiempo estimado',
    implemented: true,
  },
];

const unknownNotificationMeta: NotificationDisplayMeta = {
  type: 'UNKNOWN',
  label: 'Notificación',
  description: 'Nueva notificación de Witurn',
  implemented: false,
};

export function getNotificationTypeMeta(type?: string | null): NotificationDisplayMeta {
  return notificationTypes.find((item) => item.type === type) || unknownNotificationMeta;
}

export function getNotificationDisplay(notification: AppNotification) {
  const meta = getNotificationTypeMeta(notification.type);
  const title = notification.title?.trim() || meta.label;
  const message = notification.message?.trim() || meta.description;

  return {
    meta,
    title,
    message,
    showTitle: title !== meta.label,
  };
}

export function isInvitationNotification(notification: AppNotification) {
  return notification.type === 'INVITATION';
}

const SHIFT_GROUP_INVITATION_TYPES = new Set([
  'INVITATION',
  'INVITE_SHIFT_GROUP',
  'SHIFT_GROUP_INVITATION',
]);

export function isShiftGroupInvitationNotification(notification: AppNotification) {
  return (
    SHIFT_GROUP_INVITATION_TYPES.has(String(notification.type ?? '')) &&
    Boolean(notification.data?.shiftGroupId)
  );
}

export function getShiftGroupInvitationSummary(notification: AppNotification) {
  const data = notification.data ?? {};

  return {
    shiftGroupId: typeof data.shiftGroupId === 'string' ? data.shiftGroupId : '',
    shiftGroupName:
      typeof data.shiftGroupName === 'string' && data.shiftGroupName.trim()
        ? data.shiftGroupName.trim()
        : '',
    scheduleDescription:
      typeof data.scheduleDescription === 'string' && data.scheduleDescription.trim()
        ? data.scheduleDescription.trim()
        : '',
    scheduledTime:
      typeof data.scheduledTime === 'string' && data.scheduledTime.trim()
        ? data.scheduledTime.trim()
        : '',
  };
}

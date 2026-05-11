

export type ShiftStatusTone = 'neutral' | 'warning' | 'info' | 'success'

export type ShiftStatusMeta = {
  label: string
  tone: ShiftStatusTone
}

const PICKUP_STATUS_LABELS: Record<string, ShiftStatusMeta> = {
  pending: {
    label: 'Pendiente',
    tone: 'neutral',
  },
  on_route: {
    label: 'En camino',
    tone: 'info',
  },
  delivered: {
    label: 'A bordo',
    tone: 'success',
  },
}

const DROPOFF_STATUS_LABELS: Record<string, ShiftStatusMeta> = {
  pending: {
    label: 'Pendiente',
    tone: 'neutral',
  },
  on_route: {
    label: 'En camino',
    tone: 'info',
  },
  delivered: {
    label: 'Entregado',
    tone: 'success',
  },
}

export const getStatusMeta = (
  status?: string,
  actionType?: string
): ShiftStatusMeta => {
  if (!status) {
    return {
      label: 'Pendiente',
      tone: 'neutral',
    }
  }

  const source = actionType === 'pickup' ? PICKUP_STATUS_LABELS : DROPOFF_STATUS_LABELS

  return (
    source[status] || {
      label: status,
      tone: 'neutral',
    }
  )
}
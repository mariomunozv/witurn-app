export type ShiftScheduleItem = {
  hour: number
  minutes: number
  description?: string
}

export type ShiftSchedule = {
  monday: ShiftScheduleItem[]
  tuesday: ShiftScheduleItem[]
  wednesday: ShiftScheduleItem[]
  thursday: ShiftScheduleItem[]
  friday: ShiftScheduleItem[]
  saturday: ShiftScheduleItem[]
  sunday: ShiftScheduleItem[]
}

export type ShiftFamilyGroupMember = {
  userId: string
  isActive: boolean
  joinedAt: string
  invitationStatus?: string
  shiftCount?: number
}

export type ShiftChildAddressByDay = Partial<{
  monday: string
  tuesday: string
  wednesday: string
  thursday: string
  friday: string
  saturday: string
  sunday: string
}>

export type ShiftFamilyGroupChild = {
  childId: string
  address?: ShiftChildAddressByDay
  isActive: boolean
  addedAt: string
}

export type ShiftFamilyGroup = {
  familyGroupId: string
  members: ShiftFamilyGroupMember[]
  children: ShiftFamilyGroupChild[]
  isActive: boolean
  addedAt: string
}

export type ShiftGroupApi = {
  _id: string
  createdAt: string
  updatedAt: string
  name: string
  description?: string
  createdByUserId?: string
  addressId?: string
  actionType?: 'pickup' | 'dropoff'
  schedule?: ShiftSchedule
  familyGroups?: ShiftFamilyGroup[]
  pendingInvitation?: string[]
  isActive?: boolean
  startDate?: string
  endDate?: string
}

export type ShiftItem = ShiftGroupApi & {
  id: string
  title: string
  direction: 'IDA' | 'VUELTA'
  active: boolean
}
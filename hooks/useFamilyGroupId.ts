import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useMyTribe } from '@/services/tribes/tribes'
import { useAuthStore } from '@/stores/authStore'

type ResolveFamilyGroupIdParams = {
  address?: any
  tribeData?: any
  user?: any
}

const normalizeId = (value: any) => String(value ?? '').trim()

export function resolveFamilyGroupId({ address, tribeData, user }: ResolveFamilyGroupIdParams) {
  const userFamilyGroups = Array.isArray(user?.familyGroups) ? user.familyGroups : []

  const candidates = [
    address?.familyGroupId,
    address?.familyGroup?._id,
    address?.familyGroup?.id,
    address?.raw?.familyGroupId,
    user?.familyGroupId,
    user?.familyGroup?._id,
    user?.familyGroup?.id,
    ...userFamilyGroups.flatMap((familyGroup: any) => [
      familyGroup?.familyGroupId,
      familyGroup?._id,
      familyGroup?.id,
    ]),
    tribeData?.familyGroupId,
    tribeData?._id,
    tribeData?.id,
  ]

  return candidates.map(normalizeId).find(Boolean) ?? ''
}

export function useFamilyGroupId(address?: any) {
  const tribeQuery = useMyTribe()
  const { user } = useAuthStore(useShallow((state) => ({ user: state.user })))

  const familyGroupId = useMemo(
    () => resolveFamilyGroupId({ address, tribeData: tribeQuery.data, user }),
    [address, tribeQuery.data, user]
  )

  return {
    familyGroupId,
    tribeData: tribeQuery.data,
    user,
    isLoading: tribeQuery.isLoading,
    isFetching: tribeQuery.isFetching,
    refetch: tribeQuery.refetch,
  }
}

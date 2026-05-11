


import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { Shift } from './index';
import { restClient } from '../restClient';


export const markShiftChildDone = async ({ id, childId }: MarkShiftChildDoneParams): Promise<Shift> => {
  const { data } = await restClient.patch(`/shifts/${id}/child/${childId}/done`);
  return data;
};

export const useMarkShiftChildDone = (
  options?: UseMutationOptions<Shift, unknown, MarkShiftChildDoneParams, unknown>
) => {
  return useMutation<Shift, unknown, MarkShiftChildDoneParams, unknown>({
    mutationFn: (params: MarkShiftChildDoneParams) => markShiftChildDone(params),
    ...(options ?? {}),
  });
};

export interface MarkShiftChildDoneParams {
  id: string; // Shift ID
  childId: string; // Child ID
}
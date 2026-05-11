export const extractPaginatedResults = <T = any>(payload: any): T[] => {
  const directResults = payload?.results;
  if (Array.isArray(directResults)) return directResults as T[];

  const nestedResults = payload?.data?.results;
  if (Array.isArray(nestedResults)) return nestedResults as T[];

  const deeplyNestedResults = payload?.data?.data?.results;
  if (Array.isArray(deeplyNestedResults)) return deeplyNestedResults as T[];

  if (Array.isArray(payload)) return payload as T[];

  return [];
};

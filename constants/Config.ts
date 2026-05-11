export const CONFIG = {
  API_BASE_URL: 'https://api.witurn.cl',
  API_ENDPOINTS: {
    AUTH: '/auth',
    USERS: '/users',
    CHILDREN: '/children',
    FAMILY_GROUPS: '/family-groups',
    SHIFT_GROUPS: '/shift-groups',
    ADDRESSES: '/addresses',
  },
} as const;

export const getApiUrl = (endpoint: string) => `${CONFIG.API_BASE_URL}${endpoint}`; 
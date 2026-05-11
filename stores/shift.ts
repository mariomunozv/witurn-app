import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Child } from '@/app/(app)/(drawer)/(tabs)/shiftgroups/navigate/shift/mockedData';
import { getDay } from 'date-fns';

// Helper to generate simple unique ids without extra deps
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// Map API shift.children -> store Child[] using today's weekday
const weekdayMap = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'] as const;
type WeekdayKey = typeof weekdayMap[number];
const mapShiftChildren = (shift: any): Child[] => {
  const todayKey: WeekdayKey = weekdayMap[getDay(new Date())];
  const arr = Array.isArray(shift?.children) ? shift.children : [];
  return arr.map((c: any) => ({
    key: c?.childId ?? uid(),
    name: `${c?.child?.firstName ?? ''} ${c?.child?.lastName ?? ''}`.trim(),
    address: c?.address ?? '',
    photoUrl: c?.child?.photoUrl || `https://randomuser.me/api/portraits/lego/${Math.floor(Math.random() * 10)}.jpg`,
    status: 'pending',
  }));
};

const initialData: ShiftData = {
  isRunning: false,
  isPaused: false,
  shiftId: undefined,
  startedAt: undefined,
  endedAt: undefined,
  notes: undefined,
  pauses: [],
  children: [],
  navigatedToSchool: false,
  ongoingShift: undefined,
  actionType: undefined,
  schoolAddress: undefined,
  
};

export const useShiftStore = create<ShiftStore>()(
  persist(
    (set, get) => ({
      ...initialData,

      startShift: (params) => {
        const now = params?.startedAt ?? Date.now();
        set({
          isRunning: true,
          isPaused: false,
          shiftId: params?.shiftId,
          startedAt: now,
          endedAt: undefined,
          notes: params?.notes,
          pauses: [],
        });
      },

      pauseShift: () => {
        const state = get();
        if (!state.isRunning || state.isPaused) return;
        const now = Date.now();
        const newPause: Pause = {id: uid(), startedAt: now};
        set({
          isPaused: true,
          pauses: [...state.pauses, newPause],
        });
      },

      resumeShift: () => {
        const state = get();
        if (!state.isRunning || !state.isPaused) return;
        const now = Date.now();
        const last = [...state.pauses].reverse().find((p) => !p.endedAt);
        if (!last) return;
        const updated = state.pauses.map((p) =>
          p.id === last.id ? {...p, endedAt: now} : p,
        );
        set({
          isPaused: false,
          pauses: updated,
        });
      },

      endShift: (params) => {
        const state = get();
        if (!state.isRunning && !state.startedAt) return;
        const now = params?.endedAt ?? Date.now();

        // If paused, close the active pause window
        let pauses = state.pauses;
        if (state.isPaused) {
          const last = [...pauses].reverse().find((p) => !p.endedAt);
          if (last) {
            pauses = pauses.map((p) => (p.id === last.id ? {...p, endedAt: now} : p));
          }
        }

        set({
          isRunning: false,
          isPaused: false,
          endedAt: now,
          pauses,
        });
      },

      resetShift: () => set({...initialData}),

      clearStore: () => set({ ...initialData }),

      setNotes: (notes) => set({notes}),

      setShiftId: (shiftId) => set({shiftId}),

      setActionType: (type) => set({ actionType: type }),

      setNavigatedToSchool: (value: boolean) => set({ navigatedToSchool: value }),
      markNavigatedToSchool: () => set({ navigatedToSchool: true }),
      resetNavigatedToSchool: () => set({ navigatedToSchool: false }),

      getActivePause: () => get().pauses.find((p) => !p.endedAt),

      getTotalPausedMs: (nowOpt) => {
        const {pauses} = get();
        const now = nowOpt ?? Date.now();
        return pauses.reduce((acc, p) => acc + ((p.endedAt ?? now) - p.startedAt), 0);
      },

      getElapsedMs: (nowOpt) => {
        const {startedAt, endedAt} = get();
        if (!startedAt) return 0;
        const now = nowOpt ?? Date.now();
        const end = endedAt ?? now;
        const totalPaused = get().getTotalPausedMs(end);
        return Math.max(0, end - startedAt - totalPaused);
      },

      setChildren: (shift: any) => {
        const mapped = mapShiftChildren(shift);
        set({ children: mapped });
      },

      setChildrenArray: (children: Child[]) => {
        set({ children });
      },

      updateChild: (child) => {
        const state = get();
        const updatedChildren = state.children.map(c => c.key === child.key ? child : c);
        set({children: updatedChildren});
      },

      addChild: (child) => {
        const state = get();
        set({children: [...state.children, child]});
      },

      removeChild: (key) => {
        const state = get();
        set({children: state.children.filter(c => c.key !== key)});
      },

      setChildPending: (key) => {
        const state = get();
        set({
          children: state.children.map(c =>
            c.key === key ? { ...c, status: 'pending' } : c
          ),
        });
      },

      setChildOnRoute: (key) => {
        const state = get();
        set({
          children: state.children.map(c =>
            c.key === key ? { ...c, status: 'on_route' } : c
          ),
        });
      },

      setChildDelivered: (key) => {
        const state = get();
        set({
          children: state.children.map(c =>
            c.key === key ? { ...c, status: 'delivered' } : c
          ),
        });
      },

      // ---- Ongoing shift controls ----
      setOngoingShift: (shift) => {
        set({ ongoingShift: shift });
      },

      clearOngoingShift: () => {
        set({ ongoingShift: undefined });
      },

      updateOngoingShift: (patch) => {
        const state = get();
        if (!state.ongoingShift) return;
        set({ ongoingShift: { ...state.ongoingShift, ...patch } });
      },

      setOngoingChildStatus: (childId, status) => {
        const state = get();
        const cur = state.ongoingShift;
        if (!cur) return;
        const updatedChildren = (cur.children ?? []).map(ch =>
          ch.childId === childId ? { ...ch, status } : ch
        );
        set({ ongoingShift: { ...cur, children: updatedChildren } });
      },

      setOngoingShiftStatus: (status) => {
        const state = get();
        if (!state.ongoingShift) return;
        set({ ongoingShift: { ...state.ongoingShift, status } });
      },

      setSchoolAddress: (address: string) => set({ schoolAddress: address }),
    }),
    {
      name: 'shift-store',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      // Persist only the data fields; the actions are recreated on init
      partialize: (state) => ({
        isRunning: state.isRunning,
        isPaused: state.isPaused,
        shiftId: state.shiftId,
        startedAt: state.startedAt,
        endedAt: state.endedAt,
        notes: state.notes,
        pauses: state.pauses,
        children: state.children,
        navigatedToSchool: state.navigatedToSchool,
        ongoingShift: state.ongoingShift,
        actionType: state.actionType,
        schoolAddress: state.schoolAddress,
      }),
    },
  ),
);

// Optional selectors for convenience
export const selectIsRunning = (s: ShiftStore) => s.isRunning;
export const selectIsPaused = (s: ShiftStore) => s.isPaused;
export const selectDurationMs = (s: ShiftStore) => s.getElapsedMs();

export type OngoingChild = {
  childId: string;
  address?: Partial<Record<WeekdayKey, string>> | string | any;
  order?: number;
  status: 'pending' | 'on_route' | 'delivered';
  child?: {
    firstName?: string;
    lastName?: string;
    [key: string]: any;
  };
  isShiftDestination?: boolean;
  [key: string]: any;
};

export type OngoingShift = {
  shiftGroupId?: string;
  userId?: string;
  startTime?: string;
  scheduledTime?: string;
  children?: OngoingChild[];
  status?: string;
  isDeleted?: boolean;
  _id?: string;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
  actionType?: 'pickup' | 'dropoff' | string;
  shiftGroup?: any;
  user?: any;
  lastPosition?: {
    latitude?: number;
    longitude?: number;
    updatedAt?: string;
    [key: string]: any;
  };
  [key: string]: any;
};

export type Pause = {
  id: string;
  startedAt: number; // epoch ms
  endedAt?: number; // epoch ms
};

export type ShiftData = {
  isRunning: boolean;
  isPaused: boolean;
  shiftId?: string;
  startedAt?: number; // epoch ms
  endedAt?: number; // epoch ms
  notes?: string;
  pauses: Pause[];
  children: Child[];
  navigatedToSchool: boolean;
  ongoingShift?: OngoingShift;
  actionType?: string;
  schoolAddress?: string;
};

export type ShiftActions = {
  startShift: (params?: {shiftId?: string; notes?: string; startedAt?: number}) => void;
  pauseShift: () => void;
  resumeShift: () => void;
  endShift: (params?: {endedAt?: number}) => void;
  resetShift: () => void;
  clearStore: () => void;
  setNotes: (notes?: string) => void;
  setShiftId: (shiftId?: string) => void;
  setActionType: (type?: string) => void;
  setNavigatedToSchool: (value: boolean) => void;
  markNavigatedToSchool: () => void;
  resetNavigatedToSchool: () => void;
  setChildren: (shift: any) => void;
  setChildrenArray: (children: Child[]) => void;
  updateChild: (child: Child) => void;
  addChild: (child: Child) => void;
  removeChild: (key: string) => void;
  setChildPending: (key: string) => void;
  setChildOnRoute: (key: string) => void;
  setChildDelivered: (key: string) => void;
  setOngoingShift: (shift: OngoingShift) => void;
  clearOngoingShift: () => void;
  updateOngoingShift: (patch: Partial<OngoingShift>) => void;
  setOngoingChildStatus: (childId: string, status: 'pending' | 'on_route' | 'delivered') => void;
  setOngoingShiftStatus: (status: string) => void;
  setSchoolAddress: (address: string) => void;
  // Derived helpers (computed on-demand)
  getActivePause: () => Pause | undefined;
  getTotalPausedMs: (now?: number) => number;
  getElapsedMs: (now?: number) => number; // duration excluding pauses
};

export type ShiftStore = ShiftData & ShiftActions;

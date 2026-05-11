export type DayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type DayRow = {
  id: DayId;
  label: string;
  time: string;
};

export type WeeklySchedule = {
  isWeekEnabled: boolean;
  isWeekendEnabled: boolean;
  weekDays: DayRow[];
  weekendDays: DayRow[];
};

const DAY_ORDER: DayId[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

const DAY_INITIALS: Record<DayId, string> = {
  mon: 'L',
  tue: 'M',
  wed: 'X',
  thu: 'J',
  fri: 'V',
  sat: 'S',
  sun: 'D',
};

const BACKEND_DAY_MAP: Record<string, DayId> = {
  monday: 'mon',
  tuesday: 'tue',
  wednesday: 'wed',
  thursday: 'thu',
  friday: 'fri',
  saturday: 'sat',
  sunday: 'sun',
};

const pad2 = (value: number) => String(value).padStart(2, '0');

const getScheduleItemTime = (items?: any[]) => {
  const first = items?.[0];

  if (!first) return '00:00';

  const hour = Number(first?.hour);
  const minutes = Number(first?.minutes);

  if (!Number.isFinite(hour) || !Number.isFinite(minutes)) {
    return '00:00';
  }

  return `${pad2(hour)}:${pad2(minutes)}`;
};

export const createDefaultWeeklySchedule = (): WeeklySchedule => ({
  isWeekEnabled: true,
  isWeekendEnabled: false,
  weekDays: [
    { id: 'mon', label: 'Lunes', time: '15:30' },
    { id: 'tue', label: 'Martes', time: '15:30' },
    { id: 'wed', label: 'Miércoles', time: '15:30' },
    { id: 'thu', label: 'Jueves', time: '15:30' },
    { id: 'fri', label: 'Viernes', time: '13:30' },
  ],
  weekendDays: [
    { id: 'sat', label: 'Sábado', time: '00:00' },
    { id: 'sun', label: 'Domingo', time: '00:00' },
  ],
});

export const getDayInitial = (dayId: string, label: string) => {
  return DAY_INITIALS[dayId as DayId] ?? label?.trim()?.slice(0, 1)?.toUpperCase() ?? '?';
};

export const toWeeklySchedule = (rawSchedule: any): WeeklySchedule => {
  const next: WeeklySchedule = {
    isWeekEnabled:
      Boolean(rawSchedule?.monday?.length) ||
      Boolean(rawSchedule?.tuesday?.length) ||
      Boolean(rawSchedule?.wednesday?.length) ||
      Boolean(rawSchedule?.thursday?.length) ||
      Boolean(rawSchedule?.friday?.length),
    isWeekendEnabled:
      Boolean(rawSchedule?.saturday?.length) || Boolean(rawSchedule?.sunday?.length),
    weekDays: [
      { id: 'mon', label: 'Lunes', time: getScheduleItemTime(rawSchedule?.monday) },
      { id: 'tue', label: 'Martes', time: getScheduleItemTime(rawSchedule?.tuesday) },
      { id: 'wed', label: 'Miércoles', time: getScheduleItemTime(rawSchedule?.wednesday) },
      { id: 'thu', label: 'Jueves', time: getScheduleItemTime(rawSchedule?.thursday) },
      { id: 'fri', label: 'Viernes', time: getScheduleItemTime(rawSchedule?.friday) },
    ],
    weekendDays: [
      { id: 'sat', label: 'Sábado', time: getScheduleItemTime(rawSchedule?.saturday) },
      { id: 'sun', label: 'Domingo', time: getScheduleItemTime(rawSchedule?.sunday) },
    ],
  };

  if (!next.isWeekEnabled && !next.isWeekendEnabled) {
    next.isWeekEnabled = true;
  }

  return next;
};

export const getScheduleMap = (rawSchedule?: any): Partial<Record<DayId, string>> => {
  const schedule: Partial<Record<DayId, string>> = {};

  if (!rawSchedule) return schedule;

  const weeklyDays = Array.isArray(rawSchedule?.weekDays) ? rawSchedule.weekDays : [];
  const weekendDays = Array.isArray(rawSchedule?.weekendDays) ? rawSchedule.weekendDays : [];

  if (weeklyDays.length || weekendDays.length) {
    [...weeklyDays, ...weekendDays].forEach((day: any) => {
      const id = String(day?.id ?? '') as DayId;
      const time = String(day?.time ?? '').trim();

      if (!DAY_ORDER.includes(id) || !time || time === '00:00') return;

      schedule[id] = time;
    });

    return schedule;
  }

  Object.entries(BACKEND_DAY_MAP).forEach(([backendKey, shortDay]) => {
    const items = Array.isArray(rawSchedule?.[backendKey]) ? rawSchedule[backendKey] : [];
    const time = getScheduleItemTime(items);

    if (time !== '00:00') {
      schedule[shortDay] = time;
    }
  });

  return schedule;
};

export const buildCompactHorarioColumns = (rawSchedule?: any) => {
  const scheduleMap = getScheduleMap(rawSchedule);
  const groupedByTime = new Map<string, DayId[]>();

  DAY_ORDER.forEach((dayId) => {
    const time = scheduleMap[dayId];
    if (!time) return;

    const days = groupedByTime.get(time) ?? [];
    days.push(dayId);
    groupedByTime.set(time, days);
  });

  const entries = Array.from(groupedByTime.entries()).sort((a, b) => {
    const firstA = a[1][0];
    const firstB = b[1][0];
    return DAY_ORDER.indexOf(firstA) - DAY_ORDER.indexOf(firstB);
  });

  if (!entries.length) {
    return { left: 'Sin horario', right: '' };
  }

  return {
    left: entries.map(([, days]) => days.map((day) => DAY_INITIALS[day]).join(' ')).join('\n'),
    right: entries.map(([time]) => time).join('\n'),
  };
};

export const buildBackendScheduleFromRaw = (
  rawSchedule: any,
  actionType: 'pickup' | 'dropoff',
) => {
  const scheduleMap = getScheduleMap(rawSchedule);
  const description = actionType === 'pickup' ? 'Ida' : 'Vuelta';

  return Object.entries(BACKEND_DAY_MAP).reduce((acc, [backendKey, shortDay]) => {
    const time = scheduleMap[shortDay];

    if (!time) {
      acc[backendKey] = [];
      return acc;
    }

    const [hourText, minuteText] = time.split(':');
    const hour = Number(hourText);
    const minutes = Number(minuteText);

    if (!Number.isFinite(hour) || !Number.isFinite(minutes)) {
      acc[backendKey] = [];
      return acc;
    }

    acc[backendKey] = [
      {
        hour,
        minutes,
        description,
      },
    ];

    return acc;
  }, {} as Record<string, Array<{ hour: number; minutes: number; description: string }>>);
};

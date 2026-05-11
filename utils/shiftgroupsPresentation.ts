import { buildFullName as buildPersonFullName } from '@/utils/objectIds';
import { parseRouteJsonParam as parseJsonRouteParam } from '@/utils/routeParams';

type DayId = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type SimplePerson = {
  id: string;
  name: string;
};

export type AssignmentRow = {
  id: string;
  dayId: DayId;
  label: string;
  initial: string;
  time: string;
  assignee: string;
};

export type CalendarCell = {
  key: string;
  day: number;
  inCurrentMonth: boolean;
  isScheduled: boolean;
  assignee: string;
  time: string;
};

const dayOrder: DayId[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const weekDayOrder: DayId[] = ['mon', 'tue', 'wed', 'thu', 'fri'];

const dayLabelMap: Record<DayId, string> = {
  mon: 'Lunes',
  tue: 'Martes',
  wed: 'Miércoles',
  thu: 'Jueves',
  fri: 'Viernes',
  sat: 'Sábado',
  sun: 'Domingo',
};

const dayInitialMap: Record<DayId, string> = {
  mon: 'L',
  tue: 'M',
  wed: 'X',
  thu: 'J',
  fri: 'V',
  sat: 'S',
  sun: 'D',
};

const jsDayMap: Record<number, DayId> = {
  0: 'sun',
  1: 'mon',
  2: 'tue',
  3: 'wed',
  4: 'thu',
  5: 'fri',
  6: 'sat',
};

const backendDayMap: Record<string, DayId> = {
  monday: 'mon',
  tuesday: 'tue',
  wednesday: 'wed',
  thursday: 'thu',
  friday: 'fri',
  saturday: 'sat',
  sunday: 'sun',
};

export const parseRouteJsonParam = <T>(raw: unknown): T | null => {
  return parseJsonRouteParam<T>(raw);
};

export const mergeShiftPreview = (shift?: any, preview?: any) => {
  return {
    ...(shift ?? {}),
    ...(preview ?? {}),
    _id: shift?._id ?? preview?._id,
    id: shift?.id ?? preview?.id,
    name: shift?.name ?? preview?.name ?? shift?.title ?? preview?.title ?? 'Turno',
    title: shift?.title ?? preview?.title ?? shift?.name ?? preview?.name ?? 'Turno',
    actionType: shift?.actionType ?? preview?.actionType,
    direction: shift?.direction ?? preview?.direction,
    address: shift?.address ?? preview?.address,
    addressId: shift?.addressId ?? preview?.addressId,
    schedule: shift?.schedule ?? preview?.schedule,
    familyGroups: shift?.familyGroups ?? preview?.familyGroups,
    sherpas: preview?.sherpas ?? shift?.sherpas,
    nomadas: preview?.nomadas ?? shift?.nomadas,
    isActive: shift?.isActive ?? preview?.isActive,
  };
};

const buildFullName = (firstName?: string, lastName?: string) => {
  return buildPersonFullName(firstName, lastName, 'Nombre Apellido');
};

const normalizePerson = (item: any, idKeys: string[], fallbackNameKeys: string[] = []) => {
  if (!item) return null;

  const id = idKeys
    .map((key) => item?.[key])
    .find((value) => value != null && String(value).trim().length > 0);

  if (!id) return null;

  const explicitName = fallbackNameKeys
    .map((key) => item?.[key])
    .find((value) => typeof value === 'string' && value.trim().length > 0);

  const name =
    explicitName ||
    item?.name ||
    buildFullName(
      item?.firstName ?? item?.user?.firstName ?? item?.child?.firstName,
      item?.lastName ?? item?.user?.lastName ?? item?.child?.lastName,
    );

  return {
    id: String(id),
    name: String(name),
  };
};

const uniqPeople = (items: Array<SimplePerson | null | undefined>) => {
  const map = new Map<string, SimplePerson>();

  items.forEach((item) => {
    if (!item?.id) return;
    if (!map.has(item.id)) {
      map.set(item.id, item);
    }
  });

  return Array.from(map.values());
};

export const getShiftMembers = (source?: any) => {
  const previewSherpas = Array.isArray(source?.sherpas)
    ? source.sherpas.map((item: any) => normalizePerson(item, ['id', 'userId', '_id']))
    : [];
  const previewNomadas = Array.isArray(source?.nomadas)
    ? source.nomadas.map((item: any) => normalizePerson(item, ['id', 'childId', '_id']))
    : [];

  if (previewSherpas.length || previewNomadas.length) {
    return {
      sherpas: uniqPeople(previewSherpas),
      nomadas: uniqPeople(previewNomadas),
    };
  }

  const familyGroups = Array.isArray(source?.familyGroups) ? source.familyGroups : [];
  const sherpas = uniqPeople(
    familyGroups.flatMap((group: any) =>
      (Array.isArray(group?.members) ? group.members : [])
        .filter((member: any) => member?.isActive !== false)
        .map((member: any) =>
          normalizePerson(member, ['userId', 'id', '_id'], ['name']),
        ),
    ),
  );

  const nomadas = uniqPeople(
    familyGroups.flatMap((group: any) =>
      (Array.isArray(group?.children) ? group.children : [])
        .filter((child: any) => child?.isActive !== false)
        .map((child: any) =>
          normalizePerson(child, ['childId', 'id', '_id'], ['name']),
        ),
    ),
  );

  return { sherpas, nomadas };
};

export const getShiftGroupName = (source?: any) => {
  return String(source?.name ?? source?.title ?? 'Turno');
};

export const getShiftScreenTitle = () => 'Crear Turno';

export const getShiftDirectionLabel = (source?: any) => {
  const actionType = String(source?.actionType ?? '').toLowerCase();
  if (actionType === 'pickup') return 'Ida';
  if (actionType === 'dropoff') return 'Vuelta';

  const direction = String(source?.direction ?? '').toUpperCase();
  if (direction === 'IDA') return 'Ida';
  if (direction === 'VUELTA') return 'Vuelta';

  return 'Vuelta';
};

export const getShiftAddressLabel = (source?: any) => {
  const address = source?.address;

  if (typeof address?.queryBaseString === 'string' && address.queryBaseString.trim()) {
    return address.queryBaseString.trim();
  }

  if (typeof address?.name === 'string' && address.name.trim()) {
    return address.name.trim();
  }

  if (typeof source?.addressId === 'string' && source.addressId.trim()) {
    return source.addressId.trim();
  }

  return 'Dirección';
};

export const getScheduleMap = (rawSchedule?: any): Record<DayId, string> => {
  const schedule: Partial<Record<DayId, string>> = {};

  if (!rawSchedule) {
    return schedule as Record<DayId, string>;
  }

  const weeklyDays = Array.isArray(rawSchedule?.weekDays) ? rawSchedule.weekDays : [];
  const weekendDays = Array.isArray(rawSchedule?.weekendDays) ? rawSchedule.weekendDays : [];

  if (weeklyDays.length || weekendDays.length) {
    [...weeklyDays, ...weekendDays].forEach((day: any) => {
      const id = String(day?.id ?? '') as DayId;
      const time = String(day?.time ?? '').trim();
      if (dayOrder.includes(id) && time && time !== '00:00') {
        schedule[id] = time;
      }
    });

    return schedule as Record<DayId, string>;
  }

  Object.entries(backendDayMap).forEach(([backendKey, shortDay]) => {
    const items = Array.isArray(rawSchedule?.[backendKey]) ? rawSchedule[backendKey] : [];
    const first = items[0];
    const hour = Number(first?.hour);
    const minutes = Number(first?.minutes);

    if (!Number.isFinite(hour) || !Number.isFinite(minutes)) {
      return;
    }

    const time = `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

    if (time !== '00:00') {
      schedule[shortDay] = time;
    }
  });

  return schedule as Record<DayId, string>;
};

export const buildHorarioColumns = (rawSchedule?: any) => {
  const scheduleMap = getScheduleMap(rawSchedule);
  const grouped = new Map<string, DayId[]>();

  dayOrder.forEach((dayId) => {
    const time = scheduleMap[dayId];
    if (!time) return;

    const days = grouped.get(time) ?? [];
    days.push(dayId);
    grouped.set(time, days);
  });

  const entries = Array.from(grouped.entries()).sort((a, b) => {
    const firstA = a[1][0];
    const firstB = b[1][0];
    return dayOrder.indexOf(firstA) - dayOrder.indexOf(firstB);
  });

  if (!entries.length) {
    return { left: 'Sin horario', right: '' };
  }

  return {
    left: entries.map(([, days]) => days.map((day) => dayInitialMap[day]).join(' - ')).join('\n'),
    right: entries.map(([time]) => `${time} hrs`).join('\n'),
  };
};

export const buildAssignmentRows = (
  source?: any,
  mode: 'manual' | 'automatic' = 'manual',
) => {
  const scheduleMap = getScheduleMap(source?.schedule ?? source);
  const { sherpas } = getShiftMembers(source);
  const offset = mode === 'automatic' && sherpas.length > 1 ? 1 : 0;

  return weekDayOrder
    .filter((dayId) => Boolean(scheduleMap[dayId]))
    .map((dayId, index) => {
      const assignee =
        sherpas.length > 0
          ? sherpas[(index + offset) % sherpas.length].name
          : 'Nombre Apellido';

      return {
        id: `${dayId}-${scheduleMap[dayId]}`,
        dayId,
        label: dayLabelMap[dayId],
        initial: dayInitialMap[dayId],
        time: scheduleMap[dayId],
        assignee,
      };
    });
};

export const buildWorkWeekCalendar = (
  source?: any,
  referenceDate = new Date(),
  mode: 'manual' | 'automatic' = 'automatic',
) => {
  const scheduleMap = getScheduleMap(source?.schedule ?? source);
  const { sherpas } = getShiftMembers(source);
  const offset = mode === 'automatic' && sherpas.length > 1 ? 1 : 0;
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const weeks: Array<Array<CalendarCell | null>> = [];
  let assignmentIndex = 0;

  const ensureWeek = (index: number) => {
    while (!weeks[index]) {
      weeks[index] = [null, null, null, null, null];
    }
  };

  for (let day = 1; day <= daysInMonth; day += 1) {
    const current = new Date(year, month, day);
    const dayId = jsDayMap[current.getDay()];

    if (!weekDayOrder.includes(dayId)) {
      continue;
    }

    const weekIndex = Math.floor((mondayOffset + day - 1) / 7);
    const columnIndex = weekDayOrder.indexOf(dayId);
    const time = scheduleMap[dayId] ?? '';
    const assignee =
      time && sherpas.length > 0
        ? sherpas[(assignmentIndex + offset) % sherpas.length].name
        : '';

    if (time) {
      assignmentIndex += 1;
    }

    ensureWeek(weekIndex);
    weeks[weekIndex][columnIndex] = {
      key: `${year}-${month + 1}-${day}`,
      day,
      inCurrentMonth: true,
      isScheduled: Boolean(time),
      assignee,
      time,
    };
  }

  return {
    headers: weekDayOrder.map((dayId) => dayInitialMap[dayId]),
    weeks: weeks.filter((week) => week.some(Boolean)),
  };
};

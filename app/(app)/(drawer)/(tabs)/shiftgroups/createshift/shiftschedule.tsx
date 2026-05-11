import React, { useEffect, useState } from 'react'
import { SafeAreaView, View, Text, StyleSheet, Switch, ScrollView, Pressable, Modal } from 'react-native'
import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography'
import { type DayRow, type WeeklySchedule } from '@/utils/weeklySchedule'

type ShiftScheduleScreenProps = {
  schedule: WeeklySchedule
  onChange: (next: WeeklySchedule) => void
}

export default function ShiftScheduleScreen({ schedule, onChange }: ShiftScheduleScreenProps) {
  const [draft, setDraft] = useState<WeeklySchedule>(schedule)

  useEffect(() => {
    setDraft(schedule)
  }, [schedule])

  const setWeekEnabled = (v: boolean) => {
    setDraft((prev) => ({ ...prev, isWeekEnabled: v }))
  }

  const setWeekendEnabled = (v: boolean) => {
    setDraft((prev) => ({ ...prev, isWeekendEnabled: v }))
  }

  const [isTimeSheetOpen, setIsTimeSheetOpen] = useState(false)
  const [activeDayId, setActiveDayId] = useState<string | null>(null)
  const [tempHour, setTempHour] = useState<number>(15)
  const [tempMinute, setTempMinute] = useState<number>(30)

  const quickTimes = ['08:00', '13:30', '15:30', '18:00', '00:00']

  const parseTime = (t: string) => {
    const [hh, mm] = (t || '').split(':')
    const h = Number(hh)
    const m = Number(mm)
    return {
      h: Number.isFinite(h) ? Math.min(23, Math.max(0, h)) : 15,
      m: Number.isFinite(m) ? Math.min(59, Math.max(0, m)) : 30,
    }
  }

  const formatTime = (h: number, m: number) => {
    const hh = String(h).padStart(2, '0')
    const mm = String(m).padStart(2, '0')
    return `${hh}:${mm}`
  }

  const getTimeForDay = (dayId: string) => {
    const w = draft.weekDays.find((d) => d.id === dayId)
    if (w?.time) return w.time
    const we = draft.weekendDays.find((d) => d.id === dayId)
    return we?.time ?? '15:30'
  }

  const setTimeForDay = (dayId: string, time: string) => {
    setDraft((prev) => {
      const update = (arr: DayRow[]) =>
        arr.map((d) => (d.id === dayId ? { ...d, time } : d))

      const inWeek = prev.weekDays.some((d) => d.id === dayId)
      const inWeekend = prev.weekendDays.some((d) => d.id === dayId)

      if (!inWeek && !inWeekend) return prev

      return {
        ...prev,
        weekDays: update(prev.weekDays),
        weekendDays: update(prev.weekendDays),
      }
    })
  }

  const openTimeSheet = (dayId: string) => {
    const current = getTimeForDay(dayId)
    const { h, m } = parseTime(current)
    setActiveDayId(dayId)
    setTempHour(h)
    setTempMinute(m)
    setIsTimeSheetOpen(true)
  }

  const closeTimeSheet = () => {
    setIsTimeSheetOpen(false)
    setActiveDayId(null)
  }

  const onApplyTime = () => {
    if (!activeDayId) return
    setTimeForDay(activeDayId, formatTime(tempHour, tempMinute))
    closeTimeSheet()
  }

  const onPickQuickTime = (t: string) => {
    if (!activeDayId) return
    const { h, m } = parseTime(t)
    setTempHour(h)
    setTempMinute(m)
    setTimeForDay(activeDayId, t)
    closeTimeSheet()
  }

  const onPressTime = (dayId: string) => {
    openTimeSheet(dayId)
  }

  const onSave = () => {
    onChange(draft)
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Title */}
          <Text style={styles.title}>Horario del Turno</Text>

          {/* Section header */}
          <Text style={styles.sectionTitle}>Grupales</Text>
          <View style={styles.divider} />

          {/* Week toggle */}
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Semana</Text>
            <Switch
              value={draft.isWeekEnabled}
              onValueChange={setWeekEnabled}
              trackColor={{ false: '#CFCBD1', true: '#2A2230' }}
              thumbColor={'#FFFFFF'}
              ios_backgroundColor="#CFCBD1"
            />
          </View>

          {/* Week days */}
          <View style={styles.list}>
            {draft.weekDays.map((d) => {
              const disabled = !draft.isWeekEnabled
              return (
                <View key={d.id} style={styles.dayRow}>
                  <Text style={[styles.dayLabel, disabled && styles.dayLabelDisabled]}>{d.label}</Text>

                  <Pressable
                    onPress={() => !disabled && onPressTime(d.id)}
                    style={[styles.timePill, disabled && styles.timePillDisabled]}
                  >
                    <Text style={[styles.timeText, disabled && styles.timeTextDisabled]}>{d.time}</Text>
                  </Pressable>
                </View>
              )
            })}
          </View>

          {/* Weekend toggle */}
          <View style={[styles.toggleRow, { marginTop: 18 }]}>
            <Text style={styles.toggleLabel}>Fin de Semana</Text>
            <Switch
              value={draft.isWeekendEnabled}
              onValueChange={setWeekendEnabled}
              trackColor={{ false: '#CFCBD1', true: '#2A2230' }}
              thumbColor={'#FFFFFF'}
              ios_backgroundColor="#CFCBD1"
            />
          </View>

          {/* Weekend days */}
          <View style={styles.list}>
            {draft.weekendDays.map((d) => {
              const disabled = !draft.isWeekendEnabled
              return (
                <View key={d.id} style={styles.dayRow}>
                  <Text style={[styles.dayLabel, disabled && styles.dayLabelDisabled]}>{d.label}</Text>

                  <Pressable
                    onPress={() => !disabled && onPressTime(d.id)}
                    style={[styles.timePill, disabled && styles.timePillWeekendDisabled]}
                  >
                    <Text style={[styles.timeText, disabled && styles.timeTextDisabled]}>{d.time}</Text>
                  </Pressable>
                </View>
              )
            })}
          </View>

          <Pressable style={styles.saveBtn} onPress={onSave}>
            <Text style={styles.saveText}>Guardar</Text>
          </Pressable>

          <View style={{ height: 24 }} />
        </ScrollView>
      </View>
      <Modal
        visible={isTimeSheetOpen}
        transparent
        animationType="fade"
        onRequestClose={closeTimeSheet}
      >
        <Pressable style={styles.sheetBackdrop} onPress={closeTimeSheet} />

        <View style={styles.sheetWrap}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Selecciona hora</Text>
              <Text style={styles.sheetSubtitle}>{formatTime(tempHour, tempMinute)}</Text>
            </View>

            <Text style={styles.sheetSectionTitle}>Rápidas</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickRow}
            >
              {quickTimes.map((t) => (
                <Pressable
                  key={t}
                  onPress={() => onPickQuickTime(t)}
                  style={styles.quickChip}
                >
                  <Text style={styles.quickChipText}>{t}</Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={[styles.sheetSectionTitle, { marginTop: 14 }]}>Personalizada</Text>

            <View style={styles.pickerRow}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pickerList}
              >
                {Array.from({ length: 24 }).map((_, h) => {
                  const selected = h === tempHour
                  return (
                    <Pressable
                      key={`h-${h}`}
                      onPress={() => setTempHour(h)}
                      style={[styles.pickerPill, selected && styles.pickerPillSelected]}
                    >
                      <Text style={[styles.pickerText, selected && styles.pickerTextSelected]}>
                        {String(h).padStart(2, '0')}
                      </Text>
                    </Pressable>
                  )
                })}
              </ScrollView>

              <Text style={styles.colon}>:</Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pickerList}
              >
                {[0, 15, 30, 45].map((m) => {
                  const selected = m === tempMinute
                  return (
                    <Pressable
                      key={`m-${m}`}
                      onPress={() => setTempMinute(m)}
                      style={[styles.pickerPill, selected && styles.pickerPillSelected]}
                    >
                      <Text style={[styles.pickerText, selected && styles.pickerTextSelected]}>
                        {String(m).padStart(2, '0')}
                      </Text>
                    </Pressable>
                  )
                })}
              </ScrollView>
            </View>

            <View style={styles.sheetActions}>
              <Pressable style={styles.sheetBtnGhost} onPress={closeTimeSheet}>
                <Text style={styles.sheetBtnGhostText}>Cancelar</Text>
              </Pressable>

              <Pressable style={styles.sheetBtnPrimary} onPress={onApplyTime}>
                <Text style={styles.sheetBtnPrimaryText}>Aplicar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F2F0F3',
  },
  container: {
    flex: 1,
    width: '90%',
    alignSelf: 'center',
    paddingTop: 10,
  },
  scrollContent: {
    paddingTop: 8,
    paddingBottom: 18,
  },
  title: {
    fontSize: 18,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
    marginTop: 14,
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
    marginBottom: 10,
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: '#A8A3AC',
    marginBottom: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  toggleLabel: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  list: {
    width: '100%',
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  dayLabel: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  dayLabelDisabled: {
    opacity: 0.5,
  },
  timePill: {
    minWidth: 160,
    height: 40,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timePillDisabled: {
    backgroundColor: '#FFFFFF',
    opacity: 0.5,
  },
  timePillWeekendDisabled: {
    backgroundColor: '#E3E0E5',
  },
  timeText: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  timeTextDisabled: {
    color: '#6E6873',
  },
  saveBtn: {
    marginTop: 18,
    height: 52,
    borderRadius: 28,
    backgroundColor: '#2A2230',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2EA7FF',
  },
  sheetBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheetWrap: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 18,
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D7D2DA',
    alignSelf: 'center',
    marginBottom: 10,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sheetTitle: {
    fontSize: 16,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
  },
  sheetSubtitle: {
    fontSize: 16,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2EA7FF',
  },
  sheetSectionTitle: {
    fontSize: 13,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
    marginBottom: 8,
  },
  quickRow: {
    paddingBottom: 6,
  },
  quickChip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: '#F2F0F3',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0DDE3',
  },
  quickChipText: {
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerList: {
    paddingVertical: 6,
    paddingRight: 6,
  },
  pickerPill: {
    minWidth: 52,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F0F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0DDE3',
  },
  pickerPillSelected: {
    backgroundColor: '#2A2230',
    borderColor: '#2A2230',
  },
  pickerText: {
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  pickerTextSelected: {
    color: '#FFFFFF',
  },
  colon: {
    fontSize: 18,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
    marginHorizontal: 8,
  },
  sheetActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  sheetBtnGhost: {
    flex: 1,
    height: 48,
    borderRadius: 26,
    backgroundColor: '#F2F0F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0DDE3',
  },
  sheetBtnGhostText: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  sheetBtnPrimary: {
    flex: 1,
    height: 48,
    borderRadius: 26,
    backgroundColor: '#2EA7FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetBtnPrimaryText: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#FFFFFF',
  },
})

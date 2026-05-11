import React, { useMemo, useState } from 'react'
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native'
import { DrawerActions, useNavigation } from '@react-navigation/native'
import { useLocalSearchParams } from 'expo-router'

import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography'
import MenuButton from '@/components/ui/MenuButton'
import {
  buildHorarioColumns,
  getShiftAddressLabel,
  getShiftDirectionLabel,
  getShiftGroupName,
  getShiftMembers,
  getShiftScreenTitle,
  mergeShiftPreview,
  parseRouteJsonParam,
} from '@/utils/shiftgroupsPresentation'

type TabKey = 'nomadas' | 'sherpas'

type ConfirmShiftProps = {
  // optional, for later integration
  turnoName?: string
  groupName?: string
  zoneName?: string
}

export default function PendingShiftScreen(props: ConfirmShiftProps) {
  const navigation = useNavigation<any>()
  const [activeTab, setActiveTab] = useState<TabKey>('nomadas')
  const params = useLocalSearchParams<{ shift?: string; preview?: string }>()

  const shift = useMemo(() => {
    const parsedShift = parseRouteJsonParam<any>(params.shift)
    const parsedPreview = parseRouteJsonParam<any>(params.preview)
    return mergeShiftPreview(parsedShift ?? {}, parsedPreview ?? {})
  }, [params.preview, params.shift])

  const turnoTitle = props.turnoName ?? getShiftScreenTitle()
  const groupName = props.groupName ?? getShiftGroupName(shift)
  const zoneName = props.zoneName ?? getShiftDirectionLabel(shift)
  const { nomadas, sherpas } = useMemo(() => getShiftMembers(shift), [shift])
  const horario = useMemo(() => buildHorarioColumns(shift?.schedule), [shift?.schedule])
  const horarioLeft = horario.left
  const horarioRight = horario.right
  const direccion = getShiftAddressLabel(shift)

  const onOpenMenu = () => {
    navigation.dispatch(DrawerActions.openDrawer())
  }

  const leftActive = activeTab === 'nomadas'

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.statusPill}>
            <Text style={styles.statusText}>Pendiente</Text>
          </View>

          <MenuButton onPress={onOpenMenu} style={styles.headerBtn} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Titles */}
          <Text style={styles.title}>{turnoTitle}</Text>
          <Text style={styles.group}>{groupName}</Text>
          <Text style={styles.zone}>{zoneName}</Text>

          {/* Segmented tab card */}
          <View style={{...styles.segmentCard, ...(leftActive ? { backgroundColor: '#FFFFFF' } : { backgroundColor: '#BDB8C0' })}}>
            <View style={styles.segmentHeader}>
              <Pressable
                onPress={() => setActiveTab('nomadas')}
                style={[styles.segmentTabLeft, styles.segmentNomadas]}
              >
                <Text style={[styles.segmentText, leftActive ? styles.segmentTextActive : styles.segmentTextInactive]}>
                  Nómadas
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveTab('sherpas')}
                style={[styles.segmentTabRight, styles.segmentSherpas]}
              >
                <Text style={[styles.segmentText, !leftActive ? styles.segmentTextActive : styles.segmentTextInactive]}>
                  Sherpas
                </Text>
              </Pressable>
            </View>

            <View
              style={[
                styles.segmentBody,
                activeTab === 'nomadas' ? styles.segmentNomadas : styles.segmentSherpas,
              ]}
            >
              {activeTab === 'nomadas' ? (
                <View style={styles.listCol}>
                  {nomadas.map((person) => (
                    <Text key={person.id} style={styles.bullet}>
                      • {person.name}
                    </Text>
                  ))}
                </View>
              ) : (
                <View style={styles.listCol}>
                  {sherpas.map((person) => (
                    <Text key={person.id} style={styles.bullet}>
                      • {person.name}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          </View>

          {/* Summary rows */}
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Horario</Text>
            <Text style={styles.summaryValueMono}>{horarioLeft}</Text>
            <Text style={styles.summaryValueRight}>{horarioRight}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Dirección</Text>
            <Text style={styles.summaryValueFill} numberOfLines={1}>
              {direccion}
            </Text>
          </View>

          <View style={{ height: 18 }} />
        </ScrollView>
      </View>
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
    width: '82%',
    alignSelf: 'center',
    paddingTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  headerBtn: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  statusPill: {
    backgroundColor: '#D9D6DB',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  statusText: {
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
  },
  burger: {
    width: 22,
    alignItems: 'flex-end',
  },
  burgerLine: {
    height: 2,
    width: 18,
    backgroundColor: '#2A2230',
    marginVertical: 2,
    borderRadius: 2,
  },
  pressed: {
    opacity: 0.7,
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 18,
  },
  title: {
    fontSize: 18,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
    marginTop: 8,
  },
  group: {
    fontSize: 15,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
    marginTop: 8,
  },
  zone: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: '#7B7480',
    marginTop: 2,
    marginBottom: 14,
  },

  segmentCard: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 18,
  },
  segmentHeader: {
    flexDirection: 'row',
    backgroundColor: 'transparent',
  },
  segmentTabLeft: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderTopEndRadius: 20
  },
  segmentTabRight: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderTopLeftRadius: 20
  },
  segmentNomadas: {
    backgroundColor: '#BDB8C0',
    borderTopEndRadius: 20
  },
  segmentSherpas: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20
  },
  segmentText: {
    textAlign: 'center',
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,
    
  },
  segmentTextActive: {
    color: '#2A2230',
  },
  segmentTextInactive: {
    color: '#7A7480', // darker gray for readability over nomadas bg
  },
  segmentBody: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    
  },
  
  listCol: {
    width: '100%',
  },
  bullet: {
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
    paddingVertical: 6,
  },

  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
  },
  summaryLabel: {
    width: 92,
    fontSize: 14,
    fontFamily: APP_FONT_SEMIBOLD,
    color: '#2A2230',
  },
  summaryValueMono: {
    flex: 1,
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
    lineHeight: 18,
  },
  summaryValueRight: {
    width: 92,
    textAlign: 'right',
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
    lineHeight: 18,
  },
  summaryValueFill: {
    flex: 1,
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: '#2A2230',
    textAlign: 'right',
  },
})

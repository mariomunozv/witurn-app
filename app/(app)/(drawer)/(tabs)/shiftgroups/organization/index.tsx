import React, { useMemo, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography';
import MenuButton from '@/components/ui/MenuButton';
import {
  buildHorarioColumns,
  getShiftAddressLabel,
  getShiftDirectionLabel,
  getShiftGroupName,
  getShiftMembers,
  getShiftScreenTitle,
  mergeShiftPreview,
  parseRouteJsonParam,
} from '@/utils/shiftgroupsPresentation';

type TabKey = 'nomadas' | 'sherpas';

export default function ShiftOrganizationChoiceScreen() {
  const router = useRouter();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ shift?: string; preview?: string }>();
  const [activeTab, setActiveTab] = useState<TabKey>('nomadas');

  const shift = useMemo(() => {
    const parsedShift = parseRouteJsonParam<any>(params.shift);
    const parsedPreview = parseRouteJsonParam<any>(params.preview);
    return mergeShiftPreview(parsedShift, parsedPreview);
  }, [params.preview, params.shift]);

  const { sherpas, nomadas } = useMemo(() => getShiftMembers(shift), [shift]);
  const horario = useMemo(() => buildHorarioColumns(shift?.schedule), [shift?.schedule]);
  const groupName = getShiftGroupName(shift);
  const direction = getShiftDirectionLabel(shift);
  const address = getShiftAddressLabel(shift);
  const screenTitle = getShiftScreenTitle();

  const goToMode = (mode: 'manual' | 'automatic') => {
    router.push({
      pathname: `/shiftgroups/organization/${mode}` as any,
      params: {
        shift: JSON.stringify(shift),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.cancelPill}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>

          <MenuButton
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            hitSlop={20}
            style={styles.headerBtn}
          />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>{screenTitle}</Text>
          <Text style={styles.group}>{groupName}</Text>
          <Text style={styles.zone}>{direction}</Text>

          <View style={[styles.segmentCard, activeTab === 'nomadas' ? styles.segmentCardLeft : styles.segmentCardRight]}>
            <View style={styles.segmentHeader}>
              <Pressable
                onPress={() => setActiveTab('nomadas')}
                style={[styles.segmentTab, styles.segmentNomadas]}
              >
                <Text style={[styles.segmentText, activeTab === 'nomadas' ? styles.segmentTextActive : styles.segmentTextInactive]}>
                  Nómadas
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveTab('sherpas')}
                style={[styles.segmentTab, styles.segmentSherpas]}
              >
                <Text style={[styles.segmentText, activeTab === 'sherpas' ? styles.segmentTextActive : styles.segmentTextInactive]}>
                  Sherpas
                </Text>
              </Pressable>
            </View>

            <View style={[styles.segmentBody, activeTab === 'nomadas' ? styles.segmentNomadas : styles.segmentSherpas]}>
              {(activeTab === 'nomadas' ? nomadas : sherpas).map((person) => (
                <Text key={person.id} style={styles.bullet}>
                  • {person.name}
                </Text>
              ))}
            </View>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Horario</Text>
            <Text style={styles.summaryValueLeft}>{horario.left}</Text>
            <Text style={styles.summaryValueRight}>{horario.right}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Dirección</Text>
            <Text style={styles.summaryValueFill} numberOfLines={1}>
              {address}
            </Text>
          </View>

          <View style={styles.questionWrap}>
            <Text style={styles.question}>¿Cómo quieres asignar los turnos?</Text>
          </View>

          <View style={styles.choiceWrap}>
            <Pressable onPress={() => goToMode('manual')} style={styles.choicePill}>
              <Text style={styles.choiceText}>Manual</Text>
            </Pressable>

            <Pressable onPress={() => goToMode('automatic')} style={[styles.choicePill, styles.choicePillActive]}>
              <Text style={[styles.choiceText, styles.choiceTextActive]}>Automática</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F2F0F3',
  },
  page: {
    flex: 1,
    width: '82%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cancelPill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cancelText: {
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 12,
  },
  headerBtn: {
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  burger: {
    width: 22,
    alignItems: 'flex-end',
  },
  burgerLine: {
    width: 18,
    height: 2,
    marginVertical: 2,
    borderRadius: 2,
    backgroundColor: '#2A2230',
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 24,
  },
  title: {
    color: '#2A2230',
    fontFamily: APP_FONT_SEMIBOLD,
    fontSize: 18,
    marginTop: 8,
  },
  group: {
    color: '#2A2230',
    fontFamily: APP_FONT_SEMIBOLD,
    fontSize: 15,
    marginTop: 8,
  },
  zone: {
    color: '#7B7480',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 14,
    marginTop: 2,
    marginBottom: 14,
  },
  segmentCard: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 18,
    marginBottom: 18,
  },
  segmentCardLeft: {
    backgroundColor: '#FFFFFF',
  },
  segmentCardRight: {
    backgroundColor: '#BDB8C0',
  },
  segmentHeader: {
    flexDirection: 'row',
  },
  segmentTab: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  segmentNomadas: {
    backgroundColor: '#BDB8C0',
    borderTopRightRadius: 20,
  },
  segmentSherpas: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
  },
  segmentText: {
    textAlign: 'center',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 13,
  },
  segmentTextActive: {
    color: '#2A2230',
  },
  segmentTextInactive: {
    color: '#7A7480',
  },
  segmentBody: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
  },
  bullet: {
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 13,
    paddingVertical: 6,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
  },
  summaryLabel: {
    width: 92,
    color: '#2A2230',
    fontFamily: APP_FONT_SEMIBOLD,
    fontSize: 14,
  },
  summaryValueLeft: {
    flex: 1,
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 12,
    lineHeight: 18,
  },
  summaryValueRight: {
    width: 92,
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'right',
  },
  summaryValueFill: {
    flex: 1,
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 12,
    textAlign: 'right',
  },
  questionWrap: {
    marginTop: 22,
    alignItems: 'center',
  },
  question: {
    color: '#2A2230',
    fontFamily: APP_FONT_SEMIBOLD,
    fontSize: 18,
    textAlign: 'center',
  },
  choiceWrap: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 12,
  },
  choicePill: {
    flex: 1,
    height: 54,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  choicePillActive: {
    backgroundColor: '#BDB8C0',
  },
  choiceText: {
    color: '#2A2230',
    fontFamily: APP_FONT_MEDIUM,
    fontSize: 14,
  },
  choiceTextActive: {
    color: '#2A2230',
  },
});

import React, { useMemo, useRef, useState } from 'react';
import Toast from 'react-native-toast-message';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import DropdownSelect from 'react-native-input-select';
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen';

import AppHeader from '@/components/ui/AppHeader';
import { useNotifications, useReadNotification } from '@/services/notifications/index';
import { useAcceptInvitation, useDeclineInvitation } from '@/services/shift-groups/invitations';
import { useFamilyGroups } from '@/services/family/groups';
import { AppTrashIcon } from '@/components/ui/icons/BrandIcons';
import EmptyList from '@/components/ui/EmptyList';
import {
  getNotificationDisplay,
  getShiftGroupInvitationSummary,
  isShiftGroupInvitationNotification,
} from '@/constants/Notifications';
import type { AppNotification } from '@/types/notifications';

const TEXT_DARK = 'rgb(56,41,58)';
const ACCENT_BLUE = 'rgb(78, 173, 249)';
const BORDER = 'rgba(56,41,58,0.2)';
const CARD_BG = 'rgba(255,255,255,0.7)';

type ModalFeedback = {
  type: 'success' | 'error' | 'info';
  message: string;
};

export default function NotificationsScreen() {
  const { data, isFetching, refetch } = useNotifications({ read: false, limit: 50 });
  const { data: familyGroups } = useFamilyGroups();
  const acceptInvitation = useAcceptInvitation();
  const declineInvitation = useDeclineInvitation();
  const readNotification = useReadNotification();

  const modalRef = useRef<BottomSheetModal>(null);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [currentInvitation, setCurrentInvitation] = useState<AppNotification | null>(null);
  const [processingNotificationId, setProcessingNotificationId] = useState<string | null>(null);
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState<string[]>([]);
  const [modalFeedback, setModalFeedback] = useState<ModalFeedback | null>(null);

  const unreadNotifications = useMemo(
    () =>
      (Array.isArray(data) ? data.filter((item) => item.read === false) : []).filter(
        (item) => !dismissedNotificationIds.includes(item._id)
      ),
    [data, dismissedNotificationIds]
  );

  const familyGroupsOptions =
    familyGroups?.map((group: { name: string; _id: string }) => ({
      label: group.name,
      value: group._id,
    })) || [];

  const markAsRead = async (id: string) => {
    await readNotification.mutateAsync({ id });
    await refetch();
  };

  const dismissNotificationLocally = (id: string) => {
    setDismissedNotificationIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const getErrorMessage = (error: any, fallback: string) => {
    return (
      error?.response?.data?.message ??
      error?.message ??
      fallback
    );
  };

  function formatScheduledTime(scheduledTime?: string) {
    if (!scheduledTime) return '';

    const parsed = new Date(scheduledTime);

    if (Number.isNaN(parsed.getTime())) {
      return scheduledTime;
    }

    return parsed.toLocaleString('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  const currentInvitationSummary = useMemo(
    () => (currentInvitation ? getShiftGroupInvitationSummary(currentInvitation) : null),
    [currentInvitation]
  );

  const currentInvitationScheduledLabel = useMemo(
    () => formatScheduledTime(currentInvitationSummary?.scheduledTime),
    [currentInvitationSummary]
  );

  const handlePressNotification = async (item: AppNotification) => {
    if (isShiftGroupInvitationNotification(item)) {
      setCurrentInvitation(item);
      setModalFeedback(null);
      if (familyGroupsOptions.length === 1) {
        setSelectedGroupId(String(familyGroupsOptions[0]?.value ?? ''));
      } else {
        setSelectedGroupId('');
      }
      modalRef.current?.present();
      return;
    }

    try {
      await markAsRead(item._id);
      Toast.show({
        type: 'success',
        text1: 'Notificación marcada como leída',
        visibilityTime: 4000,
      });
    } catch {
      Toast.show({
        type: 'error',
        text1: 'No se pudo actualizar la notificación',
        visibilityTime: 4000,
      });
    }
  };

  const handleClearAll = async () => {
    if (!unreadNotifications.length) return;

    try {
      for (const item of unreadNotifications) {
        await readNotification.mutateAsync({ id: item._id });
      }

      await refetch();

      Toast.show({
        type: 'success',
        text1: 'Buzón limpiado',
        visibilityTime: 4000,
      });
    } catch {
      Toast.show({
        type: 'error',
        text1: 'No se pudo limpiar el buzón',
        visibilityTime: 4000,
      });
    }
  };

  const handleAccept = () => {
    const shiftGroupId = currentInvitationSummary?.shiftGroupId;

    if (!selectedGroupId || !currentInvitation || !shiftGroupId) return;

    setProcessingNotificationId(currentInvitation._id);
    setModalFeedback({
      type: 'info',
      message: 'Enviando respuesta de aceptación...',
    });
    acceptInvitation.mutate(
      {
        id: shiftGroupId,
        familyGroupId: selectedGroupId,
      },
      {
        onSuccess: async () => {
          dismissNotificationLocally(currentInvitation._id);

          try {
            await markAsRead(currentInvitation._id);
          } catch {
            await refetch();
          }

          modalRef.current?.close();
          setSelectedGroupId('');
          setCurrentInvitation(null);
          setModalFeedback(null);

          Toast.show({
            type: 'success',
            text1: 'Invitación aceptada',
            text2: 'Ya puedes ver el turno en tus grupos y turnos asociados.',
            visibilityTime: 4000,
          });
        },
        onError: (error: any) => {
          setModalFeedback({
            type: 'error',
            message: getErrorMessage(error, 'No se pudo aceptar la invitación. Inténtalo nuevamente.'),
          });
        },
        onSettled: () => {
          setProcessingNotificationId(null);
        },
      }
    );
  };

  const handleDecline = (item: AppNotification) => {
    const shiftGroupId = getShiftGroupInvitationSummary(item).shiftGroupId;

    if (!shiftGroupId) {
      Toast.show({
        type: 'error',
        text1: 'No se pudo rechazar la invitación',
        visibilityTime: 4000,
      });
      return;
    }

    setProcessingNotificationId(item._id);
    declineInvitation.mutate(
      { shiftGroupId },
      {
        onSuccess: async () => {
          dismissNotificationLocally(item._id);

          try {
            await markAsRead(item._id);
          } catch {
            await refetch();
          }

          Toast.show({
            type: 'success',
            text1: 'Invitación rechazada',
            visibilityTime: 4000,
          });
        },
        onError: (error: any) => {
          Toast.show({
            type: 'error',
            text1: 'No se pudo rechazar la invitación',
            text2: getErrorMessage(error, 'Inténtalo nuevamente.'),
            visibilityTime: 4000,
          });
        },
        onSettled: () => {
          setProcessingNotificationId(null);
        },
      }
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="Notificaciones"
        showBack
        showMenu={false}
        titleStyle={styles.title}
      />

      <FlatList
        data={unreadNotifications}
        keyExtractor={(item, index) => `notification-${item._id}-${index}`}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onRefresh={refetch}
        refreshing={isFetching}
        ListHeaderComponent={
          <View>
            <View style={styles.inboxHeader}>
              <Text style={styles.inboxTitle}>Buzón de Entrada</Text>

              <TouchableOpacity
                onPress={handleClearAll}
                disabled={!unreadNotifications.length}
                activeOpacity={0.8}
                style={!unreadNotifications.length ? styles.iconButtonDisabled : undefined}
              >
                <AppTrashIcon size={hp('3.1%')} color="rgba(56,41,58,0.45)" />
              </TouchableOpacity>
            </View>

            <View style={styles.separator} />
          </View>
        }
        ListEmptyComponent={
          <EmptyList
            title="Tu buzón está vacío."
            message="No tienes notificaciones pendientes."
            canRefresh
            onRefresh={refetch}
            style={styles.emptyContainer}
          />
        }
        ListFooterComponent={
          <View style={styles.adContainer}>
            <Text style={styles.adText}>PUBLICIDAD</Text>
          </View>
        }
        renderItem={({ item }) => {
          const isInvitation = isShiftGroupInvitationNotification(item);
          const display = getNotificationDisplay(item);
          const invitationSummary = isInvitation ? getShiftGroupInvitationSummary(item) : null;
          const scheduledLabel = formatScheduledTime(invitationSummary?.scheduledTime);
          const isProcessingItem = processingNotificationId === item._id;
          const isAcceptingCurrent =
            acceptInvitation.isPending && currentInvitation?._id === item._id;
          const isDecliningCurrent =
            declineInvitation.isPending && processingNotificationId === item._id;

          return (
            <View style={styles.notificationRow}>
              <View style={styles.notificationCopy}>
                <Text style={styles.notificationType}>{display.meta.label}</Text>

                {display.showTitle ? (
                  <Text style={styles.notificationTitle}>{display.title}</Text>
                ) : null}

                <Text style={styles.notificationText}>{display.message}</Text>

                {isInvitation ? (
                  <View style={styles.invitationMetaCard}>
                    {invitationSummary?.shiftGroupName ? (
                      <Text style={styles.invitationMetaLine}>
                        Turno: {invitationSummary.shiftGroupName}
                      </Text>
                    ) : null}

                    {invitationSummary?.scheduleDescription ? (
                      <Text style={styles.invitationMetaLine}>
                        Horario: {invitationSummary.scheduleDescription}
                      </Text>
                    ) : null}

                    {scheduledLabel ? (
                      <Text style={styles.invitationMetaLine}>
                        Próxima salida: {scheduledLabel}
                      </Text>
                    ) : null}
                  </View>
                ) : null}
              </View>

              <View style={styles.actionsColumn}>
                {isInvitation ? (
                  <>
                    <TouchableOpacity
                      onPress={() => handlePressNotification(item)}
                      activeOpacity={0.8}
                      disabled={isProcessingItem}
                      style={[styles.acceptInlineButton, isProcessingItem && styles.actionButtonDisabled]}
                    >
                      {isAcceptingCurrent ? (
                        <ActivityIndicator size="small" color={ACCENT_BLUE} />
                      ) : (
                        <Text style={styles.acceptInlineText}>Aceptar</Text>
                      )}
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleDecline(item)}
                      activeOpacity={0.8}
                      disabled={isProcessingItem}
                      style={[styles.declineButton, isProcessingItem && styles.actionButtonDisabled]}
                    >
                      {isDecliningCurrent ? (
                        <ActivityIndicator size="small" color="rgba(56,41,58,0.65)" />
                      ) : (
                        <Text style={styles.declineText}>Rechazar</Text>
                      )}
                    </TouchableOpacity>
                  </>
                ) : (
                  <TouchableOpacity
                    onPress={() => handlePressNotification(item)}
                    activeOpacity={0.8}
                    style={styles.circleButton}
                  >
                    <View style={styles.circle} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        }}
      />

      <BottomSheetModal ref={modalRef}>
        <View style={styles.sheetContent}>
          <Text style={styles.sheetTitle}>Selecciona tu grupo familiar</Text>

          {currentInvitationSummary ? (
            <View style={styles.sheetSummaryCard}>
              {currentInvitationSummary.shiftGroupName ? (
                <Text style={styles.sheetSummaryText}>
                  Turno: {currentInvitationSummary.shiftGroupName}
                </Text>
              ) : null}

              {currentInvitationSummary.scheduleDescription ? (
                <Text style={styles.sheetSummaryText}>
                  Horario: {currentInvitationSummary.scheduleDescription}
                </Text>
              ) : null}

              {currentInvitationScheduledLabel ? (
                <Text style={styles.sheetSummaryText}>
                  Próxima salida: {currentInvitationScheduledLabel}
                </Text>
              ) : null}
            </View>
          ) : null}

          {currentInvitation?.message ? (
            <Text style={styles.sheetMessage}>{currentInvitation.message}</Text>
          ) : null}

          {modalFeedback ? (
            <View
              style={[
                styles.sheetFeedbackCard,
                modalFeedback.type === 'error'
                  ? styles.sheetFeedbackError
                  : modalFeedback.type === 'success'
                  ? styles.sheetFeedbackSuccess
                  : styles.sheetFeedbackInfo,
              ]}
            >
              <Text style={styles.sheetFeedbackText}>{modalFeedback.message}</Text>
            </View>
          ) : null}

          <DropdownSelect
            label="Grupo familiar"
            placeholder="Selecciona un grupo familiar"
            options={familyGroupsOptions}
            selectedValue={selectedGroupId}
            onValueChange={(value) =>
              setSelectedGroupId(typeof value === 'string' ? value : '')
            }
            primaryColor={ACCENT_BLUE}
            disabled={acceptInvitation.isPending}
          />

          {!familyGroupsOptions.length ? (
            <Text style={styles.sheetHelperText}>
              Necesitas un grupo familiar disponible para aceptar esta invitación.
            </Text>
          ) : null}

          <TouchableOpacity
            onPress={handleAccept}
            disabled={!selectedGroupId || acceptInvitation.isPending}
            activeOpacity={0.85}
            style={[
              styles.acceptButton,
              (!selectedGroupId || acceptInvitation.isPending) && styles.acceptButtonDisabled,
            ]}
          >
            {acceptInvitation.isPending ? (
              <ActivityIndicator size="small" color={ACCENT_BLUE} />
            ) : (
              <Text style={styles.acceptButtonText}>Aceptar invitación</Text>
            )}
          </TouchableOpacity>
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F0F1',
  },
  title: {
    fontFamily: 'Roobert-SemiBold',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: wp('6%'),
    paddingBottom: hp('3%'),
  },
  inboxHeader: {
    marginTop: hp('2.2%'),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inboxTitle: {
    color: ACCENT_BLUE,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('2.5%'),
  },
  iconButtonDisabled: {
    opacity: 0.45,
  },
  separator: {
    height: 1,
    backgroundColor: BORDER,
    marginTop: hp('2%'),
    marginBottom: hp('2.4%'),
  },
  notificationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: wp('4%'),
    marginBottom: hp('3.6%'),
  },
  notificationCopy: {
    flex: 1,
  },
  notificationType: {
    color: ACCENT_BLUE,
    fontFamily: 'Roobert-SemiBold',
    fontSize: hp('1.35%'),
    marginBottom: hp('0.35%'),
  },
  notificationTitle: {
    color: TEXT_DARK,
    fontFamily: 'Roobert-SemiBold',
    fontSize: hp('1.75%'),
    lineHeight: hp('2.35%'),
    marginBottom: hp('0.25%'),
  },
  notificationText: {
    color: TEXT_DARK,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('2.15%'),
    lineHeight: hp('3%'),
  },
  invitationMetaCard: {
    marginTop: hp('1.2%'),
    padding: hp('1.5%'),
    borderRadius: hp('1.6%'),
    backgroundColor: 'rgba(255,255,255,0.8)',
    gap: hp('0.35%'),
  },
  invitationMetaLine: {
    color: 'rgba(56,41,58,0.8)',
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.6%'),
    lineHeight: hp('2.1%'),
  },
  actionsColumn: {
    alignItems: 'center',
    minWidth: wp('12%'),
  },
  acceptInlineButton: {
    minWidth: wp('18%'),
    paddingHorizontal: wp('3.2%'),
    paddingVertical: hp('0.9%'),
    borderRadius: 999,
    backgroundColor: TEXT_DARK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptInlineText: {
    color: ACCENT_BLUE,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.55%'),
  },
  circleButton: {
    width: wp('9%'),
    height: wp('9%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: wp('7.4%'),
    height: wp('7.4%'),
    borderRadius: wp('3.7%'),
    borderWidth: 2,
    borderColor: TEXT_DARK,
    backgroundColor: 'transparent',
  },
  declineButton: {
    marginTop: hp('0.8%'),
    minWidth: wp('18%'),
    paddingHorizontal: wp('3.2%'),
    paddingVertical: hp('0.85%'),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(56,41,58,0.2)',
    alignItems: 'center',
  },
  declineText: {
    color: 'rgba(56,41,58,0.55)',
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.45%'),
  },
  actionButtonDisabled: {
    opacity: 0.55,
  },
  emptyContainer: {
    paddingTop: hp('2%'),
    paddingBottom: hp('3%'),
  },
  emptyText: {
    color: ACCENT_BLUE,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('2%'),
  },
  adContainer: {
    marginTop: hp('2%'),
    width: '100%',
    height: hp('20%'),
    borderRadius: hp('1.5%'),
    backgroundColor: CARD_BG,
    justifyContent: 'center',
    alignItems: 'center',
  },
  adText: {
    color: 'rgba(56,41,58,0.18)',
    fontFamily: 'Roobert-Medium',
    fontSize: hp('2.1%'),
    letterSpacing: 1,
  },
  sheetContent: {
    gap: 12,
    padding: 16,
  },
  sheetTitle: {
    color: TEXT_DARK,
    fontFamily: 'Roobert-SemiBold',
    fontSize: hp('2.2%'),
  },
  sheetMessage: {
    color: 'rgba(56,41,58,0.68)',
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.65%'),
    lineHeight: hp('2.25%'),
  },
  sheetFeedbackCard: {
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  sheetFeedbackInfo: {
    backgroundColor: 'rgba(78,173,249,0.12)',
  },
  sheetFeedbackSuccess: {
    backgroundColor: 'rgba(34,197,94,0.12)',
  },
  sheetFeedbackError: {
    backgroundColor: 'rgba(56,41,58,0.10)',
  },
  sheetFeedbackText: {
    color: TEXT_DARK,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.6%'),
    lineHeight: hp('2.15%'),
  },
  sheetSummaryCard: {
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.8)',
    padding: 12,
    gap: 4,
  },
  sheetSummaryText: {
    color: TEXT_DARK,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.7%'),
    lineHeight: hp('2.2%'),
  },
  sheetHelperText: {
    color: 'rgba(56,41,58,0.68)',
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.55%'),
    lineHeight: hp('2.1%'),
  },
  acceptButton: {
    marginTop: 8,
    backgroundColor: TEXT_DARK,
    paddingVertical: 12,
    borderRadius: 999,
    alignItems: 'center',
  },
  acceptButtonDisabled: {
    opacity: 0.5,
  },
  acceptButtonText: {
    color: ACCENT_BLUE,
    fontFamily: 'Roobert-Medium',
    fontSize: hp('1.9%'),
  },
});

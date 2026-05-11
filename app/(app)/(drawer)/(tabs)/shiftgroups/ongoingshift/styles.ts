import { StyleSheet } from 'react-native'
import { heightPercentageToDP as hp, widthPercentageToDP as wp } from 'react-native-responsive-screen'
import { APP_FONT_MEDIUM, APP_FONT_SEMIBOLD } from '@/constants/Typography'
import { HEADER_ACTION_BUTTON_SIZE } from '@/constants/HeaderButtons'

const ongoingShiftColors = {
  BG_COLOR: 'rgb(241, 240, 241)',
  SURFACE: 'rgba(255,255,255,0.96)',
  TEXT_DARK: 'rgb(42,34,51)',
  TEXT_MUTED: 'rgba(56,41,58,0.6)',
  BORDER: 'rgba(56,41,58,0.08)',
  DIVIDER: 'rgba(56,41,58,0.12)',
  CTA: 'rgba(154,149,159,0.98)',
  CTA_TEXT: '#FFFFFF',
}

export const ongoingShiftStyles = StyleSheet.create({
  actionsBlock: {
    marginTop: hp('1.6%'),
    gap: hp('1%'),
  },

  safe: {
    flex: 1,
    backgroundColor: ongoingShiftColors.BG_COLOR,
  },

  page: {
    flex: 1,
    backgroundColor: ongoingShiftColors.BG_COLOR,
  },

  mapScreen: {
    flex: 1,
  },

  fullMap: {
    ...StyleSheet.absoluteFillObject,
  },

  header: {
    position: 'absolute',
    top: hp('1%'),
    left: wp('4%'),
    right: wp('4%'),
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerIconBtn: {
    width: HEADER_ACTION_BUTTON_SIZE,
    height: HEADER_ACTION_BUTTON_SIZE,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.72)',
  },

  headerCenter: {
    flex: 1,
    marginHorizontal: wp('3%'),
  },

  headerTitle: {
    fontSize: 15,
    fontFamily: APP_FONT_SEMIBOLD,
    color: ongoingShiftColors.TEXT_DARK,
  },

  headerAddress: {
    fontSize: 11,
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.TEXT_MUTED,
  },

  backIcon: {
    fontSize: 34,
    lineHeight: 34,
    color: ongoingShiftColors.TEXT_DARK,
    marginLeft: -wp('1.5%'),
  },

  burger: {
    width: 24,
    height: 18,
    justifyContent: 'space-between',
  },

  burgerLine: {
    height: 2.5,
    backgroundColor: ongoingShiftColors.TEXT_DARK,
    borderRadius: 999,
  },

  calendarOuter: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: ongoingShiftColors.TEXT_DARK,
    borderRadius: 6,
    overflow: 'hidden',
  },

  calendarTopBar: {
    height: 5,
    backgroundColor: ongoingShiftColors.TEXT_DARK,
    opacity: 0.12,
  },

  calendarGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 3,
    gap: 3,
  },

  calendarDot: {
    width: 3,
    height: 3,
    borderRadius: 999,
    backgroundColor: ongoingShiftColors.TEXT_DARK,
    opacity: 0.55,
  },

  floatingRouteWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: hp('2%'),
    paddingHorizontal: wp('5%'),
    zIndex: 20,
  },

  routeDeckWrap: {
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: ongoingShiftColors.BORDER,
    paddingTop: hp('1.4%'),
    paddingBottom: hp('1.4%'),
  },

  sheetAnimatedWrap: {
    width: '100%',
  },

  dragHandleArea: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: hp('0.6%'),
    paddingBottom: hp('0.8%'),
  },

  routeDeckHeader: {
    alignItems: 'center',
    marginBottom: hp('0.5%'),
  },

  routeDeckHandle: {
    width: wp('12%'),
    height: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(56,41,58,0.15)',
  },

  routeCarouselContent: {
    paddingHorizontal: wp('4%'),
  },

  routeCard: {
    width: wp('84%'),
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.84)',
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('2%'),
    borderWidth: 1,
    borderColor: 'rgba(56,41,58,0.05)',
    minHeight: hp('24%'),
    overflow: 'hidden',
  },

  routeCardActive: {
  },

  routeCardGlow: {
    position: 'absolute',
    top: -hp('4%'),
    right: -wp('18%'),
    width: wp('42%'),
    height: wp('42%'),
    borderRadius: 999,
    backgroundColor: 'rgba(154,149,159,0.08)',
  },

  routeCardTopLeft: {
    flex: 1,
    minWidth: 0,
  },

  routeCardEyebrow: {
    fontSize: 11,
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.TEXT_MUTED,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },

  routeCardProgressPill: {
    minWidth: wp('12%'),
    height: hp('4%'),
    paddingHorizontal: wp('3%'),
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56,41,58,0.07)',
  },


  routeCardHeroContent: {
    flex: 1,
    minWidth: 0,
  },

  routeCardInfoChip: {
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('0.6%'),
    borderRadius: 999,
    backgroundColor: 'rgba(56,41,58,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  routeCardInfoChipText: {
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.TEXT_MUTED,
  },

  routeCardFooterBlock: {
    flex: 1,
    minWidth: 0,
  },

  routeCardFooterBlockRight: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-end',
  },

  routeCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  routeCardShiftTitle: {
    fontSize: 18,
    fontFamily: APP_FONT_SEMIBOLD,
    color: ongoingShiftColors.TEXT_DARK,
  },

  routeCardProgressText: {
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.TEXT_MUTED,
  },

  routeCardHeroRow: {
    marginTop: hp('1.2%'),
  },

  routeCardOrder: {
    fontSize: 22,
    fontFamily: APP_FONT_SEMIBOLD,
    color: ongoingShiftColors.TEXT_DARK,
  },

  routeCardAddress: {
    marginTop: hp('0.4%'),
    fontSize: 13,
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.TEXT_MUTED,
  },

  routeCardMetaChipsRow: {
    marginTop: hp('1.2%'),
    flexDirection: 'row',
    gap: wp('2%'),
  },

  routeCardStatusChip: {
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('0.6%'),
    borderRadius: 999,
    backgroundColor: 'rgba(56,41,58,0.08)',
  },

  routeCardStatusChipText: {
    fontSize: 12,
    fontFamily: APP_FONT_MEDIUM,
  },

  routeCardDivider: {
    marginTop: hp('1.4%'),
    height: 1,
    backgroundColor: ongoingShiftColors.DIVIDER,
  },

  routeCardFooter: {
    marginTop: hp('1.2%'),
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  routeCardFooterLabel: {
    fontSize: 11,
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.TEXT_MUTED,
  },

  routeCardFooterValue: {
    fontSize: 14,
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.TEXT_DARK,
  },

  actionsRowFloating: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: wp('2.8%'),
  },

  sosButton: {
    flex: 1,
    height: hp('5.8%'),
    borderRadius: 999,
    backgroundColor: 'rgba(56,41,58,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sosText: {
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.TEXT_DARK,
  },

  navigateButtonFull: {
    width: '100%',
    height: hp('5.6%'),
    borderRadius: 999,
    backgroundColor: 'rgba(56,41,58,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  navigateText: {
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.TEXT_DARK,
  },

  mainActionButton: {
    flex: 1,
    height: hp('5.8%'),
    borderRadius: 999,
    backgroundColor: ongoingShiftColors.CTA,
    alignItems: 'center',
    justifyContent: 'center',
  },

  mainActionText: {
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.CTA_TEXT,
  },

  secondaryActionButton: {
    flex: 1,
    height: hp('5.8%'),
    borderRadius: 999,
    backgroundColor: 'rgba(56,41,58,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(56,41,58,0.08)',
  },

  secondaryActionText: {
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.TEXT_DARK,
  },

  emptyRouteCard: {
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.84)',
    paddingVertical: hp('2%'),
    paddingHorizontal: wp('5%'),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: ongoingShiftColors.BORDER,
  },

  cardHandle: {
    alignSelf: 'center',
    width: wp('12%'),
    height: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(56,41,58,0.15)',
    marginBottom: hp('1.2%'),
  },

  emptyRouteTitle: {
    fontSize: 18,
    fontFamily: APP_FONT_SEMIBOLD,
    color: ongoingShiftColors.TEXT_DARK,
    marginBottom: hp('0.5%'),
  },

  emptyRouteText: {
    fontFamily: APP_FONT_MEDIUM,
    color: ongoingShiftColors.TEXT_MUTED,
  },

})

export default ongoingShiftStyles

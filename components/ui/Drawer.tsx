import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { DrawerContentComponentProps } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import * as Updates from 'expo-updates';
import { useAuthStore } from '@/stores/authStore';
import { useNotifications } from '@/services/notifications/index';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useRouter } from 'expo-router';
import { logoutSession } from '@/services/auth/session';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_OTA_VERSION } from '@/constants/AppUpdate';

const BG_COLOR = 'rgb(241, 240, 241)';
const PRIMARY_DARK = 'rgb(56, 41, 58)';
const ACCENT_BLUE = 'rgb(78, 173, 249)';
const updateIdShort = Updates.updateId ? Updates.updateId.slice(0, 8) : 'local';
const visibleUpdateLabel = `${APP_OTA_VERSION} · ${updateIdShort}`;

interface AppDrawerProps extends DrawerContentComponentProps {}

const AppDrawer: React.FC<AppDrawerProps> = ({ navigation }) => {
  const router = useRouter();
  const { data } = useNotifications({ read: false, limit: 99 });
  const user = useAuthStore((state) => state.user);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const insets = useSafeAreaInsets();

  const notificationsCount = Array.isArray(data) ? data.length : 0;

  const firstName = user?.firstName || '';
  const lastName = user?.lastName || '';

  const fullName = `${firstName} ${lastName}`.trim();

  const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  const items = [
    { label: 'Mi Cuenta', routeName: 'myaccount' },
    {
      label: 'Notificaciones',
      routeName: 'notifications',
      hasBadge: notificationsCount > 0,
      badgeValue: `+${notificationsCount}`,
    },
    { label: 'Mi Tribu', path: '/account/mytribu' },
    { label: 'Mis Direcciones', path: '/account/myaddresses' },
    { label: 'Mi Disponibilidad', path: '/account/myavailability' },
    { label: '¿Cómo Funciona?', routeName: 'howitworks' },
    { label: 'Ayuda', routeName: 'help' },
    { label: 'Seguridad', routeName: 'security' },
    { label: 'Invita a un amigo', routeName: 'invite' },
  ];

  const handleNavigate = (item: { path?: string; routeName?: string }) => {
    if (item.path) {
      router.push(item.path as any);
    } else if (item.routeName) {
      navigation.navigate(item.routeName as never);
    }
    navigation.closeDrawer();
  };

  const handleLogoutPress = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logoutSession();
    } catch {
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + hp(2),
          paddingBottom: Math.max(insets.bottom, hp(2)),
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.userName} numberOfLines={1}>
          {fullName}
        </Text>
        <TouchableOpacity onPress={() => navigation.closeDrawer()} style={styles.closeButton}>
          <Ionicons name="close" size={26} color={PRIMARY_DARK} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {items.map(item => (
          <TouchableOpacity
            key={item.label}
            style={styles.menuItem}
            activeOpacity={0.8}
            onPress={() => handleNavigate(item)}
          >
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemText} numberOfLines={2}>
                {item.label}
              </Text>
            </View>
            {item.hasBadge && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.badgeValue}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.9}
          onPress={handleLogoutPress}
          disabled={isLoggingOut}
        >
          <Text style={styles.logoutButtonText}>
            {isLoggingOut ? 'Cerrando...' : 'Cerrar Sesión'}
          </Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>Términos y Condiciones v.1</Text>
        <Text style={styles.updateText}>{visibleUpdateLabel}</Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG_COLOR,
    paddingHorizontal: wp(6),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(4),
  },
  avatarContainer: {
    width: wp(18),
    height: wp(18),
    borderRadius: wp(9),
    backgroundColor: PRIMARY_DARK,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: hp(3.2),
    fontFamily: 'Roobert-Medium',
  },
  userName: {
    flex: 1,
    marginLeft: wp(4),
    fontSize: hp(2.4),
    fontFamily: 'Roobert-Medium',
    color: PRIMARY_DARK,
  },
  closeButton: {
    marginLeft: wp(3),
    padding: wp(1.2),
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: hp(4),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    paddingVertical: hp(1.2),
    minHeight: hp(6),
    borderRadius: 999,
    backgroundColor: '#ffffff',
    marginBottom: hp(1.6),
  },
  menuItemContent: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemText: {
    fontFamily: 'Roobert-Medium',
    fontSize: hp(2),
    color: PRIMARY_DARK,
    textAlign: 'center',
  },
  badge: {
    width: wp(6.2),
    height: wp(6.2),
    borderRadius: wp(3.1),
    backgroundColor: PRIMARY_DARK,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: ACCENT_BLUE,
    fontSize: hp(2),
    fontFamily: 'Roobert-SemiBold',
  },
  logoutButton: {
    marginTop: hp(3),
    alignSelf: 'center',
    paddingHorizontal: wp(12),
    paddingVertical: hp(2),
    borderRadius: 999,
    backgroundColor: PRIMARY_DARK,
  },
  logoutButtonText: {
    fontFamily: 'Roobert-Medium',
    fontSize: hp(2),
    color: ACCENT_BLUE,
  },
  footerText: {
    marginTop: hp(3),
    textAlign: 'center',
    fontSize: hp(1.6),
    fontFamily: 'Roobert-Medium',
    color: 'rgba(0,0,0,0.35)',
  },
  updateText: {
    marginTop: hp(0.8),
    textAlign: 'center',
    fontSize: hp(1.25),
    fontFamily: 'Roobert-Medium',
    color: 'rgba(56, 41, 58, 0.42)',
  },
});

export default AppDrawer;

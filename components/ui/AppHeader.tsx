import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useSegments } from 'expo-router';
import { Colors } from '@/constants/Colors';
import MenuButton from '@/components/ui/MenuButton';

export type AppHeaderVariant =
  | 'home' // Hola Federico, grande
  | 'screen'; // Mi Tribu, Agregar / Editar, etc.

const AppHeader: React.FC<AppHeaderProps> = ({
  variant = 'screen',
  headerHome = false,
  title,
  subtitle,
  showBack = false,
  backToDrawer = false,
  showMenu = true,
  backgroundColor,
  textColor,
  showBottomDivider = false,
  rightActions,
  containerStyle,
  titleStyle,
  onPressBack,
  onPressMenu,
  menuColor = 'rgb(56, 41, 58)'
}) => {
  const navigation = useNavigation();

  const segments = useSegments();
  const activeTab =
    segments.find((segment) => segment === 'shiftgroups' || segment === 'w' || segment === 'account') ??
    segments[segments.length - 1];
  const isShiftGroups = activeTab === 'shiftgroups';
  const isHome = headerHome || variant === 'home';

  // Header base palette
  const HEADER_LIGHT_BG = '#F1F0F1';
  const SHIFT_BLUE_BG = Colors.light.shiftcolor ?? '#1DA1F2';

  // Defaults (can be overridden by props)
  let resolvedBg = HEADER_LIGHT_BG;
  let resolvedColor = '#38293A';

  // Special stack: Turnos
  if (isShiftGroups) {
    resolvedBg = SHIFT_BLUE_BG;
    resolvedColor = '#000000';
  } else if (!isHome && backgroundColor == null && textColor == null) {
    resolvedBg = HEADER_LIGHT_BG;
    resolvedColor = '#38293A';
  }

  // Respect explicit overrides from props
  if (backgroundColor) resolvedBg = backgroundColor;
  if (textColor) resolvedColor = textColor;

  const bg = resolvedBg;
  const color = resolvedColor;

  const handleBack = () => {
    if (onPressBack) return onPressBack();

    // Si queremos que este back abra el drawer:
    if (backToDrawer && navigation && (navigation as any).openDrawer) {
      return (navigation as any).openDrawer();
    }

    // Back normal
    if (navigation && (navigation as any).goBack) {
      (navigation as any).goBack();
    }
  };

  const handleMenu = () => {
    if (onPressMenu) return onPressMenu();
    // @ts-ignore - expo-router navigation tiene openDrawer si hay drawer
    if (navigation && (navigation as any).openDrawer) {
      (navigation as any).openDrawer();
    }
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: bg }]}> 
      <View style={[styles.container, containerStyle]}>
        {/* Primera fila: back + acciones básicas (para pantallas normales) */}
        {!isHome && (
          <View style={styles.topRow}>
            <View style={styles.leftGroup}>
              {showBack && (
                <TouchableOpacity
                  onPress={handleBack}
                  activeOpacity={0.7}
                  style={styles.backButton}
                >
                  <Ionicons name="chevron-back" size={26} color={color} />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.rightGroup}>
              {rightActions}

              {showMenu && (
                <MenuButton
                  onPress={handleMenu}
                  style={styles.menuButton}
                  color={menuColor ?? color}
                />
              )}
            </View>
          </View>
        )}

        {/* Contenido principal del header */}
        {isHome ? (
          // Layout especial de home: texto grande a la izquierda, menú arriba a la derecha y acciones debajo
          <View style={styles.homeLayout}>
            <View style={styles.homeLeft}>
              {title ? (
                // Para el home puedes pasar algo como "Hola\nFederico" ya formateado
                <Text allowFontScaling={false} style={[styles.homeTitle, { color }, titleStyle]}>{title}</Text>
              ) : null}
              {subtitle ? (
                <Text allowFontScaling={false} style={[styles.subtitle, { color }]}>{subtitle}</Text>
              ) : null}
            </View>

            <View style={styles.homeRight}>
              {showMenu && (
                <MenuButton
                  onPress={handleMenu}
                  style={styles.menuButton}
                  color={menuColor ?? color}
                />
              )}

              {rightActions ? (
                <View style={styles.homeRightActions}>{rightActions}</View>
              ) : null}
            </View>
          </View>
        ) : (
          // Variante de pantalla normal: título debajo en grande
          <>
            {(title || subtitle) ? (
              <View >
                {title ? (
                  <Text
                    allowFontScaling={false}
                    numberOfLines={2}
                    style={[styles.screenTitle, { color }, titleStyle]}
                  >
                    {title}
                  </Text>
                ) : null}

                {subtitle ? (
                  <Text allowFontScaling={false} style={[styles.screenSubtitle, { color }]}>{subtitle}</Text>
                ) : null}
              </View>
            ) : null}
          </>
        )}

        {showBottomDivider && (
          <View style={[styles.bottomDivider, { borderBottomColor: `${color}33` }]} />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    width: '100%',
  },
  container: {
    width: '100%',
    paddingHorizontal: 24,
    paddingTop: 6,
    paddingBottom: 12,
  },
  homeLayout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  homeLeft: {
    flex: 1,
    minWidth: 0,
    paddingTop: 6,
    paddingRight: 12,
  },
  homeRight: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    marginLeft: 12,
    paddingTop: 4,
  },
  homeRightActions: {
    marginTop: 18,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  backButton: {
    paddingVertical: 8,
    paddingRight: 12,
  },
  menuButton: {
    marginRight: 4,
  },
  homeTitle: {
    fontFamily: 'Roobert-Medium',
    fontSize: 34,
    lineHeight: 34,
    letterSpacing: -0.6,
    flexShrink: 1,
  },
  subtitle: {
    fontFamily: 'Roobert-Medium',
    fontSize: 15,
    marginTop: 10,
  },
  screenTitleWrapper: {
    marginTop: 2,
  },
  screenTitle: {
    fontFamily: 'Roobert-Medium',
    fontSize: 26,
    flexShrink: 1,
  },
  screenSubtitle: {
    fontFamily: 'Roobert-Medium',
    fontSize: 16,
  },
  bottomDivider: {
    marginTop: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});

export default AppHeader; 

export interface AppHeaderProps {
  variant?: AppHeaderVariant;

  /** Layout especial de home (Hola Nombre + acciones grandes). Tiene prioridad sobre variant */
  headerHome?: boolean;

  /** Título principal: "Mi Tribu", "Agregar / Editar Nómada", etc. */
  title?: string;
  /** Subtítulo opcional: "¡Bienvenido a Witurn!", etc. (solo se usa cuando quieras) */
  subtitle?: string;

  /** Muestra botón de back a la izquierda */
  showBack?: boolean;
  /** Si es true, el botón back abre el drawer en vez de hacer goBack() */
  backToDrawer?: boolean;
  /** Muestra el botón de menú (drawer) a la derecha */
  showMenu?: boolean;

  /** Forzar color de fondo (ej: '#F1F0F1' o '#2E2137'). Si no viene, usa el de la variante. */
  backgroundColor?: string;
  /** Color base de texto/íconos */
  textColor?: string;

  /** Color del ícono de menú (drawer). Si no viene, usa un default seguro. */
  menuColor?: string;

  /** Dibuja una línea delimitadora en la parte inferior del header */
  showBottomDivider?: boolean;

  /** Slots de acciones a la derecha (ej: botones + y alerta en la home) */
  rightActions?: React.ReactNode;

  /** Padding horizontal extra o estilos externos */
  containerStyle?: ViewStyle;
  titleStyle?: TextStyle;

  /** Handlers opcionales para sobreescribir la navegación por defecto */
  onPressBack?: () => void;
  onPressMenu?: () => void;
}

import React, { useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useForgotPassword } from '@/services/authService';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
// @ts-ignore - SVG module is resolved at runtime by the bundler
import BrandLogo from '../../assets/logo/purple/cmyk.svg';

const ENABLE_FORGOT_PASSWORD_REQUEST =
  process.env.EXPO_PUBLIC_ENABLE_FORGOT_PASSWORD === 'true';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const forgotPassword = useForgotPassword();
  const [email, setEmail] = useState('');

  const handleSubmit = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!normalizedEmail) {
      Alert.alert('Recuperar contraseña', 'Ingresa tu correo electrónico.');
      return;
    }

    if (!emailRegex.test(normalizedEmail)) {
      Alert.alert('Recuperar contraseña', 'Ingresa un correo electrónico válido.');
      return;
    }

    if (!ENABLE_FORGOT_PASSWORD_REQUEST) {
      Alert.alert(
        'Recuperar contraseña',
        `La pantalla ya quedó conectada al flujo. Cuando confirmemos el endpoint, enviaremos las instrucciones a ${normalizedEmail}.`
      );
      return;
    }

    if (forgotPassword.isPending) return;

    try {
      const response = await forgotPassword.mutateAsync({ email: normalizedEmail });

      if (!response?.success) {
        if (response?.status === 404) {
          Alert.alert(
            'Recuperar contraseña',
            'El endpoint de recuperación todavía no está disponible en backend.'
          );
          return;
        }

        Alert.alert(
          'Recuperar contraseña',
          response?.message || 'No se pudo procesar tu solicitud.'
        );
        return;
      }

      Alert.alert(
        'Recuperar contraseña',
        `Si ${normalizedEmail} existe en Witurn, enviaremos instrucciones para restablecer tu contraseña.`
      );
    } catch (error: any) {
      Alert.alert(
        'Recuperar contraseña',
        error?.message || 'No se pudo procesar tu solicitud.'
      );
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.root}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandImage}>
            <BrandLogo width={wp('33%')} height={hp('8%')} />
          </View>

          <Text style={styles.title}>Recuperar Contraseña</Text>
          <Text style={styles.subtitle}>
            Ingresa tu correo y te enviaremos las instrucciones.
          </Text>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#9A9A9A"
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleSubmit}
            activeOpacity={0.8}
            disabled={forgotPassword.isPending}
          >
            <Text style={styles.primaryBtnText}>
              {forgotPassword.isPending ? 'Enviando...' : 'Enviar instrucciones'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.back()} activeOpacity={0.9}>
            <Text style={styles.secondaryBtnText}>Volver</Text>
          </TouchableOpacity>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F2EFEF',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('7%'),
    paddingVertical: hp('3%'),
    paddingBottom: hp('4%'),
    backgroundColor: '#F2EFEF',
  },
  brandImage: {
    marginBottom: hp('4%'),
  },
  title: {
    color: '#2D2332',
    fontSize: hp('3.2%'),
    fontFamily: 'Roobert-Medium',
    textAlign: 'center',
    marginBottom: hp('1.2%'),
  },
  subtitle: {
    color: '#6B7280',
    fontSize: hp('1.8%'),
    textAlign: 'center',
    marginBottom: hp('3%'),
    paddingHorizontal: wp('4%'),
  },
  inputWrapper: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: hp('3.2%'),
    paddingHorizontal: wp('4%'),
    height: hp('6.5%'),
    justifyContent: 'center',
    marginBottom: hp('2%'),
  },
  input: {
    color: '#2D2332',
    height: '100%',
    textAlign: 'center',
    fontFamily: 'Roobert-Medium',
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: '#2D2332',
    height: hp('6.5%'),
    borderRadius: hp('3.2%'),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp('1%'),
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontFamily: 'Roobert-Medium',
    fontSize: hp('2%'),
  },
  secondaryBtn: {
    width: '100%',
    backgroundColor: '#78ACF8',
    height: hp('6.5%'),
    borderRadius: hp('3.2%'),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp('1.5%'),
  },
  secondaryBtnText: {
    color: '#2D2332',
    fontFamily: 'Roobert-Medium',
    fontSize: hp('2%'),
  },
});

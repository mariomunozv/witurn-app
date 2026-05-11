import React from 'react'
import { 
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  View,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  AuthFlowError,
  signInWithEmailSession,
  signInWithGoogleSession,
} from '@/services/auth/session';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
// @ts-ignore
import BrandLogo from '../../assets/logo/purple/cmyk.svg';

const getAlertMessage = (value: any) => {
  if (typeof value === 'string') return value;
  if (value?.message && typeof value.message === 'string') return value.message;
  if (value?.error && typeof value.error === 'string') return value.error;

  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return 'Ocurrió un error inesperado';
  }
};

const getAuthAlertContent = (
  error: unknown,
  fallbackTitle: string
): { title: string; message: string } => {
  if (error instanceof AuthFlowError) {
    const sourceLabel = error.source === 'google' ? 'Google nativo' : 'API';
    const statusLabel = typeof error.status === 'number' ? `\nHTTP: ${error.status}` : '';
    const message = `${error.message}\n\nOrigen: ${sourceLabel}\nPaso: ${error.step}${statusLabel}`;

    if (error.source === 'google') {
      return {
        title: 'Google Sign-In',
        message,
      };
    }

    if (error.step.includes('/users/me')) {
      return {
        title: 'Perfil de usuario',
        message,
      };
    }

    return {
      title: 'API de autenticación',
      message,
    };
  }

  return {
    title: fallbackTitle,
    message: getAlertMessage(error),
  };
};

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isEmailSubmitting, setIsEmailSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const handleLogin = async () => {
    if (isEmailSubmitting) return;

    setIsEmailSubmitting(true);

    try {
      await signInWithEmailSession({ email, password });
      setErrorMessage(null);
    } catch (error: any) {
      const alertContent = getAuthAlertContent(error, 'Error de inicio de sesión');

      Alert.alert(
        alertContent.title,
        alertContent.message,
        [{ text: 'Aceptar' }],
        { cancelable: true }
      );

      setErrorMessage(alertContent.message);
    } finally {
      setIsEmailSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (isGoogleSubmitting) return;

    setIsGoogleSubmitting(true);

    try {
      await signInWithGoogleSession();
      setErrorMessage(null);
    } catch (error: any) {
      const alertContent = getAuthAlertContent(error, 'Google Sign-In');

      Alert.alert(
        alertContent.title,
        alertContent.message,
        [{ text: 'Aceptar' }],
        { cancelable: true }
      );

      setErrorMessage(alertContent.message);
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: '#F2EFEF' }}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandImage}>
            <BrandLogo width={wp('33%')} height={hp('8%')} />
          </View>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#9A9A9A"
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#9A9A9A"
              autoCapitalize='none'
              secureTextEntry
              onChangeText={setPassword}
            />
          </View>

          {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={handleLogin}
            activeOpacity={0.8}
            disabled={isEmailSubmitting || isGoogleSubmitting}
          >
            <Text style={styles.primaryBtnText}>
              {isEmailSubmitting ? 'Ingresando...' : 'Iniciar Sesión'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password' as any)}>
            <Text style={styles.forgotText}>Recuperar Contraseña</Text>
          </TouchableOpacity>

          <View style={styles.separatorContainer}>
            <View style={styles.separatorLine} />
            <Text style={styles.separatorText}>O conéctate con</Text>
            <View style={styles.separatorLine} />
          </View>

          <TouchableOpacity
            style={styles.googleBtn}
            onPress={handleGoogleLogin}
            activeOpacity={0.9}
            disabled={isGoogleSubmitting || isEmailSubmitting}
          >
            <Text style={styles.googleBtnText}>
              {isGoogleSubmitting ? 'Conectando...' : 'Google'}
            </Text>
          </TouchableOpacity>

          <View style={{ height: hp('1%') }} />

          <Text style={styles.questionText}>¿Aún no tienes cuenta?</Text>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => router.push('/(auth)/signup')}
            activeOpacity={0.9}
          >
            <Text style={styles.secondaryBtnText}>Nuevo Usuario</Text>
          </TouchableOpacity>

          <Text style={styles.guestText}>Ingresar como Invitado</Text>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('7%'),
    paddingVertical: hp('0.5%'),
    paddingBottom: hp('4%'),
    backgroundColor: '#F2EFEF',
  },
  brand: {
    color: '#2D2330',
    fontSize: hp('4.2%'),
    fontFamily: 'Roobert-Medium',
    marginBottom: hp('4%'),
    textAlign: 'center',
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
  errorText: {
    color: 'red',
    marginBottom: 8,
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
    marginTop: hp('1.5%'),
  },
  primaryBtnText: {
    color: '#22A7F0',
    fontSize: hp('2%'),
    fontFamily: 'Roobert-Medium',
    textAlign: 'center',
  },
  forgotText: {
    color: '#B6B0B6',
    textAlign: 'center',
    marginTop: hp('1.3%'),
    fontFamily: 'Roobert-Medium',
  },
  separatorContainer: {
    width: '100%',
    marginTop: hp('3%'),
    marginBottom: hp('1.5%'),
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp('2%'),
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0DDE1',
  },
  separatorText: {
    color: '#7B717B',
    marginHorizontal: wp('3%'),
    fontFamily: 'Roobert-Medium',
  },
  googleBtn: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    height: hp('6.5%'),
    borderRadius: hp('3.2%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleBtnText: {
    color: '#2D2330',
    fontSize: hp('2%'),
    fontFamily: 'Roobert-Medium',
    textAlign: 'center',
  },
  questionText: {
    textAlign: 'center',
    color: '#2D2330',
    marginTop: hp('2.2%'),
    marginBottom: hp('1%'),
    fontFamily: 'Roobert-Medium',
  },
  secondaryBtn: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    height: hp('6.5%'),
    borderRadius: hp('3.2%'),
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: '#2D2330',
    fontSize: hp('2%'),
    fontFamily: 'Roobert-Medium',
    textAlign: 'center',
  },
  brandImage: {
    width: wp('33%'),
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp('4%'),
  },
  guestText: {
    color: '#D1CDD1',
    textAlign: 'center',
    marginTop: hp('2%'),
    fontFamily: 'Roobert-Medium',
  },
});

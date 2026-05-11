import { useSignup } from '@/services/authService';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  TextInput,
  StyleSheet,
  Text,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  View,
  TouchableOpacity,
  Switch, // If Switch is not implemented, replace with a toggle component or custom implementation
} from 'react-native';
import Toast from 'react-native-toast-message';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
// @ts-ignore - SVG module is resolved at runtime by the bundler
import BrandLogo from '../../assets/logo/purple/cmyk.svg';

const SignUpForm = () => {
  const signup = useSignup();
  const router = useRouter();
  const [nombre, setNombre] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [email, setEmail] = useState('');
  const [confirmarEmail, setConfirmarEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (signup.isPending) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!nombre.trim()) {
      Toast.show({
        type: 'error',
        text1: 'El nombre es obligatorio',
        visibilityTime: 5000,
      });
      setError('El nombre es obligatorio');
      return;
    }
    if (!apellidos.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Los apellidos son obligatorios',
        visibilityTime: 5000,
      });
      setError('Los apellidos son obligatorios');
      return;
    }
    if (!emailRegex.test(email)) {
      Toast.show({
        type: 'error',
        text1: 'El correo electrónico debe ser válido',
        visibilityTime: 5000,
      });
      setError('El correo electrónico debe ser válido');
      return;
    }
    if (email !== confirmarEmail) {
      Toast.show({
        type: 'error',
        text1: 'Los correos electrónicos no coinciden',
        visibilityTime: 5000,
      });
      setError('Los correos electrónicos no coinciden');
      return;
    }
    if (password !== confirmarPassword) {
      Toast.show({
        type: 'error',
        text1: 'Las contraseñas no coinciden',
        visibilityTime: 5000,
      });
      setError('Las contraseñas no coinciden');
      return;
    }
    if (!termsAccepted) {
      Toast.show({
        type: 'error',
        text1: 'Debe aceptar los términos y condiciones',
        visibilityTime: 5000,
      });
      setError('Debe aceptar los términos y condiciones');
      return;
    }
    setError('');

    try {
      const response = await signup.mutateAsync({
        username: email.toLowerCase(),
        password,
        firstName: nombre.trim(),
        lastName: apellidos.trim(),
        phone: '',
        identificationNumber: '',
      });

      if (!response?.success) {
        throw new Error(response?.message || 'Error al registrar usuario');
      }

      Toast.show({
        type: 'success',
        text1: 'Usuario registrado correctamente',
        visibilityTime: 5000,
      });

      router.replace('/(auth)/login');
    } catch (error: any) {
      const message =
        typeof error?.message === 'string' && error.message.length > 0
          ? error.message
          : 'Error al registrar usuario';

      Toast.show({
        type: 'error',
        text1: message,
        visibilityTime: 5000,
      });

      setError(message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.innerContainer}>
            <View style={styles.brandImage}>
              <BrandLogo width={wp('33%')} height={hp('8%')} />
            </View>

            <TextInput
              style={styles.input}
              placeholder="Nombre"
              placeholderTextColor="#6B7280"
              value={nombre}
              onChangeText={setNombre}
            />

            <TextInput
              style={styles.input}
              placeholder="Apellidos"
              placeholderTextColor="#6B7280"
              value={apellidos}
              onChangeText={setApellidos}
            />

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#6B7280"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(text) => setEmail(text.toLowerCase())}
            />

            <TextInput
              style={styles.input}
              placeholder="Confirmar Email"
              placeholderTextColor="#6B7280"
              keyboardType="email-address"
              autoCapitalize="none"
              value={confirmarEmail}
              onChangeText={(text) => setConfirmarEmail(text.toLowerCase())}
            />

            <TextInput
              style={styles.input}
              placeholder="Contraseña"
              placeholderTextColor="#6B7280"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <TextInput
              style={styles.input}
              placeholder="Confirmar Contraseña"
              placeholderTextColor="#6B7280"
              secureTextEntry
              value={confirmarPassword}
              onChangeText={setConfirmarPassword}
            />

            <View style={styles.termsContainer}>
              <Switch
                value={termsAccepted}
                onValueChange={setTermsAccepted}
                thumbColor={termsAccepted ? '#FFFFFF' : '#FFFFFF'}
                trackColor={{ false: '#DAD7DB', true: '#2D2332' }}
                ios_backgroundColor="#DAD7DB"
              />
              <Text style={styles.termsText}>Acepto Términos y Condiciones</Text>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <TouchableOpacity
              style={styles.button}
              onPress={handleRegister}
              disabled={signup.isPending}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>
                {signup.isPending ? 'Creando...' : 'Crear Cuenta'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.backButton]}
              onPress={() => router.replace('/(auth)/login')}
            >
              <Text style={[styles.buttonText, styles.backButtonText]}>Volver</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2EFEF',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp('7%'),
    paddingVertical: hp('3%'),
    paddingBottom: hp('4%'),
  },
  innerContainer: {
    width: '100%',
    paddingTop: hp('7%'),
    paddingBottom: hp('5%'),
  },
  title: {
    color: '#2D2332',
    fontSize: hp('4.2%'),
    fontFamily: 'Roobert-Medium',
    textAlign: 'center',
    marginBottom: hp('4%'),
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: hp('3.2%'),
    paddingHorizontal: wp('4%'),
    height: hp('6.5%'),
    paddingVertical: 0,
    fontSize: hp('2%'),
    marginBottom: hp('2%'),
    color: '#2D2332',
    textAlign: 'center',
    fontFamily: 'Roobert-Medium',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: hp('1%'),
    marginBottom: hp('2%'),
    gap: wp('3%'),
  },
  termsText: {
    color: '#2D2332',
    fontSize: hp('1.8%'),
    fontFamily: 'Roobert-Medium',
  },
  button: {
    backgroundColor: '#2D2332',
    height: hp('6.5%'),
    borderRadius: hp('3.2%'),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp('1.5%'),
    marginBottom: hp('1%'),
  },
  buttonText: {
    color: '#22A7F0',
    fontSize: hp('2%'),
    textAlign: 'center',
    fontFamily: 'Roobert-Medium',
  },
  backButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 0,
  },
  backButtonText: {
    color: '#2D2332',
    fontFamily: 'Roobert-Medium',
  },
  error: {
    color: 'red',
    marginBottom: hp('1.5%'),
    textAlign: 'center',
    fontFamily: 'Roobert-Medium',
  },
  brandImage: {
    width: wp('33%'),
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp('4%'),
  },
});

export default SignUpForm;

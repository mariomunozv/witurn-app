import { useAddMember } from '@/services/shift-groups/members'
import React, { useMemo, useState } from 'react'
import { View, Text, StyleSheet, TextInput, Pressable } from 'react-native'
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen'

type Props = {
  onCancel?: () => void
  refetchTribe?: () => void
  onSave?: (payload: { nombre: string; apellido: string; email: string; telefono: string }) => void
}

export default function AddSherpaScreen({ onCancel, onSave }: Props) {
  const addSherpa = useAddMember()
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [email, setEmail] = useState('')
  const [telefono, setTelefono] = useState('')

  const canSave = useMemo(() => {
    // Validación mínima: al menos nombre y apellido
    return nombre.trim().length > 0 && apellido.trim().length > 0
  }, [nombre, apellido])

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Agregar / Editar Sherpa</Text>

      <View style={styles.form}>
        <PillInput value={nombre} onChangeText={setNombre} placeholder="Nombre" />
        <PillInput value={apellido} onChangeText={setApellido} placeholder="Apellido" />
        <PillInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {/* <PillInput
          value={telefono}
          onChangeText={setTelefono}
          placeholder="Teléfono Móvil"
          keyboardType="phone-pad"
        /> */}
      </View>

      <View style={styles.footer}>
        <Pressable
          onPress={onCancel}
          style={({ pressed }) => [styles.btn, styles.btnCancel, pressed && styles.pressed]}
        >
          <Text style={styles.btnCancelText}>Cancelar</Text>
        </Pressable>

        <Pressable
          onPress={() => onSave?.({ nombre, apellido, email, telefono })}
          disabled={!canSave}
          style={({ pressed }) => [
            styles.btn,
            styles.btnSave,
            !canSave && styles.btnSaveDisabled,
            pressed && canSave && styles.pressed
          ]}
        >
          <Text style={[styles.btnSaveText, !canSave && styles.btnSaveTextDisabled]}>Guardar</Text>
        </Pressable>
      </View>

      {/* Publicidad (placeholder) */}
      <View style={styles.adWrap}>
        <Text style={styles.adText}>PUBLICIDAD</Text>
      </View>
    </View>
  )
}

function PillInput({
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize
}: {
  value: string
  onChangeText: (t: string) => void
  placeholder: string
  keyboardType?: any
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'
}) {
  return (
    <View style={styles.pill}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={'rgba(56,41,58,0.55)'}
        style={styles.input}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F0F3',
    paddingHorizontal: wp('7%'),
    paddingTop: hp('2.2%')
  },
  title: {
    color: '#38293A',
    fontSize: hp('2.6%'),
    fontWeight: '700',
    marginTop: hp('0.8%'),
    marginBottom: hp('2.2%')
  },
  form: {
    rowGap: hp('1.8%')
  },
  pill: {
    width: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.75)',
    paddingVertical: hp('1.6%'),
    paddingHorizontal: wp('6%')
  },
  input: {
    color: '#38293A',
    fontSize: hp('2%'),
    fontWeight: '600',
    padding: 0
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
    paddingBottom: hp('3%')
  },
  btn: {
    width: '47%',
    borderRadius: 999,
    paddingVertical: hp('1.9%'),
    alignItems: 'center',
    justifyContent: 'center'
  },
  btnCancel: {
    backgroundColor: 'rgba(180,176,184,0.55)'
  },
  btnCancelText: {
    color: '#38293A',
    fontSize: hp('2%'),
    fontWeight: '700'
  },
  btnSave: {
    backgroundColor: '#2F2235'
  },
  btnSaveDisabled: {
    opacity: 0.5
  },
  btnSaveText: {
    color: '#00AFFF',
    fontSize: hp('2%'),
    fontWeight: '800'
  },
  btnSaveTextDisabled: {
    color: 'rgba(0,175,255,0.6)'
  },
  pressed: {
    opacity: 0.85
  },
  adWrap: {
    height: hp('12%'),
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.65)',
    marginBottom: hp('2%'),
    marginTop: hp('4%'),
    alignItems: 'center',
    justifyContent: 'center'
  },
  adText: {
    color: 'rgba(56,41,58,0.18)',
    fontWeight: '800',
    letterSpacing: 1
  }
})

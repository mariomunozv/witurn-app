import { useCreateChildToTribe, useEditChildToTribe } from '@/services/family/childrens'
import React, { useMemo, useState } from 'react'
import { router } from 'expo-router'
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
} from 'react-native'
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen'
import { useAddresses } from '@/services/addresses/addresses'
import { showAppToast } from '@/components/ui/AppToast'


export default function AddEditNomadaScreen({ nomada, initialValues, refetchTribe, tribeId, setIsAddNomadaOpen }: Props) {
  const createNomada = useCreateChildToTribe()
  const editNomada = useEditChildToTribe()
  const { data: addresses } = useAddresses() as { data?: AddressItem[] }
  const derivedInitials = useMemo(() => {
    if (nomada) {
      return {
        nombre: (nomada?.firstName ?? '').toString(),
        apellido: (nomada?.lastName ?? '').toString(),
        rut: (nomada?.documentNumber ?? '').toString(),
        // horario: (nomada?.horario ?? '').toString(),
        direcciones: (nomada?.defaultAddressId ?? '').toString(),
      }
    }
    return initialValues ?? {}
  }, [nomada, initialValues])

  const addressOptions = useMemo<AddressOption[]>(() => {
    if (!Array.isArray(addresses)) return []

    return addresses.map((address) => ({
      value: address._id,
      label: address.name?.trim() || address.queryBaseString?.trim() || 'Dirección sin nombre',
    }))
  }, [addresses])

  const [nombre, setNombre] = useState(derivedInitials.nombre ?? '')
  const [apellido, setApellido] = useState(derivedInitials.apellido ?? '')
  const [rut, setRut] = useState(derivedInitials.rut ?? '')
  // const [horario, setHorario] = useState(derivedInitials.horario ?? '')
  const [direcciones, setDirecciones] = useState(derivedInitials.direcciones ?? '')
  const [isAddressModalVisible, setIsAddressModalVisible] = useState(false)

  const selectedAddressLabel = useMemo(() => {
    return addressOptions.find((address) => address.value === direcciones)?.label ?? 'Selecciona una dirección'
  }, [addressOptions, direcciones])

  React.useEffect(() => {
    setNombre(derivedInitials.nombre ?? '')
    setApellido(derivedInitials.apellido ?? '')
    setRut(derivedInitials.rut ?? '')
    // setHorario(derivedInitials.horario ?? '')
    setDirecciones(derivedInitials.direcciones ?? '')
  }, [derivedInitials])

  React.useEffect(() => {
    if (direcciones) return
    
    const defaultAddress = Array.isArray(addresses)
      ? addresses.find((address) => address.default)
      : undefined

    if (defaultAddress?._id) {
      setDirecciones(defaultAddress._id)
    }
  }, [addresses, direcciones])

  const canSave = useMemo(() => {
    return nombre.trim().length > 0 && apellido.trim().length > 0 && direcciones.trim().length > 0
  }, [nombre, apellido, direcciones])

  const handleCancel = () => {
    setIsAddNomadaOpen?.(false)
  }

  const handleSave = () => {
    if (!canSave) return

    // Try to infer the familyGroupId from what we have available in this screen.
    // If you later pass it explicitly via props/route, replace this logic.
    const familyGroupId = tribeId
    const isEdit = !!nomada && (!!nomada._id || !!nomada.childId)

    if (!familyGroupId) {
      showAppToast({
        type: 'error',
        title: 'Falta información',
        message: 'No se encontró el ID del grupo familiar.',
      })
      return
    }

    const requestPayload = {
      familyGroupId,
      payload: {
        ...(isEdit ? { childId: nomada?._id ?? nomada?.childId } : {}),
        photoUrl: '',
        birthDate: new Date().toISOString(),
        firstName: nombre.trim(),
        lastName: apellido.trim(),
        schoolYear: '',
        phone: '',
        documentNumber: rut.trim(),
        addressIds: direcciones ? [direcciones] : [],
        defaultAddressId: direcciones,
      },
    }
    //return
    const mutation = isEdit ? editNomada : createNomada

    mutation.mutate(requestPayload, {
      onSuccess: () => {
        showAppToast({
          type: 'success',
          title: isEdit ? 'Nómada actualizado' : 'Nómada creado',
          message: isEdit ? 'El nómada fue actualizado correctamente.' : 'El nómada fue creado correctamente.',
        })
        refetchTribe?.()
        setIsAddNomadaOpen?.(false)
      },
      onError: () => {
        showAppToast({
          type: 'error',
          title: isEdit ? 'No se pudo actualizar' : 'No se pudo crear',
          message: 'Intenta nuevamente en unos segundos.',
        })
      },
    })
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Agregar / Editar Nómada</Text>

        <View style={styles.fieldWrap}>
          <TextInput
            value={nombre}
            onChangeText={setNombre}
            placeholder="Nombre"
            placeholderTextColor="#6C6A6B"
            style={styles.input}
            autoCapitalize="words"
            returnKeyType="next"
          />
        </View>

        <View style={styles.fieldWrap}>
          <TextInput
            value={apellido}
            onChangeText={setApellido}
            placeholder="Apellido"
            placeholderTextColor="#6C6A6B"
            style={styles.input}
            autoCapitalize="words"
            returnKeyType="next"
          />
        </View>

        
        <View style={styles.fieldWrap}>
          <TextInput
            value={rut}
            onChangeText={setRut}
            placeholder="RUT"
            placeholderTextColor="#6C6A6B"
            style={styles.input}
            autoCapitalize="characters"
            returnKeyType="next"
          />
        </View>
       

        {/*
        <View style={styles.fieldWrap}>
          <TextInput
            value={horario}
            onChangeText={setHorario}
            placeholder="Horario"
            placeholderTextColor="#6C6A6B"
            style={styles.input}
            returnKeyType="next"
          />
        </View>
        */}

        <View style={styles.fieldWrap}>
          <Pressable
            style={styles.selectorButton}
            onPress={() => setIsAddressModalVisible(true)}
          >
            <View style={styles.selectorTextWrap}>
              <Text style={styles.selectorLabel}>Dirección</Text>
              <Text
                style={[
                  styles.selectorText,
                  !direcciones && styles.selectorPlaceholder,
                ]}
                numberOfLines={1}
              >
                {selectedAddressLabel}
              </Text>
            </View>
            <Text style={styles.selectorChevron}>⌄</Text>
          </Pressable>
        </View>

        <Modal
          visible={isAddressModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setIsAddressModalVisible(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setIsAddressModalVisible(false)}
          >
            <Pressable style={styles.modalCard} onPress={() => {}}>
              <Text style={styles.modalTitle}>Selecciona una dirección</Text>

              <ScrollView showsVerticalScrollIndicator={false}>
                {addressOptions.map((address) => {
                  const isSelected = address.value === direcciones

                  return (
                    <Pressable
                      key={address.value}
                      style={[
                        styles.modalOption,
                        isSelected && styles.modalOptionSelected,
                      ]}
                      onPress={() => {
                        setDirecciones(address.value)
                        setIsAddressModalVisible(false)
                      }}
                    >
                      <Text
                        style={[
                          styles.modalOptionText,
                          isSelected && styles.modalOptionTextSelected,
                        ]}
                      >
                        {address.label}
                      </Text>
                    </Pressable>
                  )
                })}
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>

        <View style={styles.actionsRow}>
          <Pressable onPress={handleCancel} style={[styles.btn, styles.btnCancel]}>
            <Text style={styles.btnCancelText}>Cancelar</Text>
          </Pressable>

          <Pressable
            onPress={handleSave}
            style={[styles.btn, styles.btnPrimary, !canSave && styles.btnPrimaryDisabled]}
            disabled={!canSave}
          >
            <Text style={styles.btnPrimaryText}>Guardar</Text>
          </Pressable>
        </View>

        {/* Publicidad placeholder */}
        <View style={styles.adWrap}>
          <Text style={styles.adText}>PUBLICIDAD</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F3F4'
  },
  content: {
    paddingHorizontal: wp('7%'),
    paddingTop: hp('2%'),
    paddingBottom: hp('3%')
  },
  title: {
    fontSize: hp('2.2%'),
    lineHeight: hp('2.6%'),
    fontWeight: '700',
    color: '#38293A',
    marginBottom: hp('4%')
  },
  fieldWrap: {
    marginBottom: hp('1.6%')
  },
  input: {
    height: hp('6.2%'),
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp('6%'),
    fontSize: hp('1.7%'),
    color: '#38293A'
  },
  selectorButton: {
    minHeight: hp('6.8%'),
    height: hp('6.2%'),
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: wp('6%'),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorTextWrap: {
    flex: 1,
    marginRight: wp('3%'),
  },
  selectorLabel: {
    fontSize: hp('1.25%'),
    color: '#8E858C',
    marginBottom: hp('0.2%'),
  },
  selectorText: {
    fontSize: hp('1.75%'),
    color: '#38293A',
  },
  selectorPlaceholder: {
    color: '#6C6A6B',
  },
  selectorChevron: {
    fontSize: hp('2.2%'),
    color: '#38293A',
    marginTop: hp('-0.3%'),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    paddingHorizontal: wp('6%'),
  },
  modalCard: {
    maxHeight: hp('48%'),
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    paddingVertical: hp('2%'),
    paddingHorizontal: wp('4%'),
  },
  modalTitle: {
    fontSize: hp('2%'),
    fontWeight: '700',
    color: '#38293A',
    marginBottom: hp('1.4%'),
  },
  modalOption: {
    minHeight: hp('5.6%'),
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: wp('4%'),
    marginBottom: hp('1%'),
    backgroundColor: '#F5F3F4',
  },
  modalOptionSelected: {
    backgroundColor: '#E7E1E8',
  },
  modalOptionText: {
    fontSize: hp('1.7%'),
    color: '#38293A',
  },
  modalOptionTextSelected: {
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: hp('4%')
  },
  btn: {
    height: hp('5.8%'),
    width: wp('38%'),
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center'
  },
  btnCancel: {
    backgroundColor: '#CFCBCD'
  },
  btnCancelText: {
    color: '#38293A',
    fontSize: hp('1.7%'),
    fontWeight: '600'
  },
  btnPrimary: {
    backgroundColor: '#38293A'
  },
  btnPrimaryDisabled: {
    opacity: 0.6
  },
  btnPrimaryText: {
    color: '#00AFFF',
    fontSize: hp('1.7%'),
    fontWeight: '700'
  },
  adWrap: {
    marginTop: hp('4%'),
    height: hp('12%'),
    borderRadius: 10,
    backgroundColor: '#F3F1E8',
    alignItems: 'center',
    justifyContent: 'center'
  },
  adText: {
    color: '#D2CEC4',
    fontWeight: '700',
    letterSpacing: 1
  }
})


type Props = {
  /**
   * Optional: when provided, the screen behaves like "Edit".
   * If omitted, it behaves like "Add".
   */
  nomada?: any | null
  initialValues?: {
    nombre?: string
    apellido?: string
    rut?: string
    horario?: string
    direcciones?: string
  }
  refetchTribe?: () => void,
  tribeId?: string,
  setIsAddNomadaOpen?: (value: boolean) => void
}

type AddressItem = {
  _id: string
  name?: string
  queryBaseString?: string
  default?: boolean
}

type AddressOption = {
  label: string
  value: string
}

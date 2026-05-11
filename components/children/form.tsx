import React from 'react'
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import { useState } from 'react';

export type ChildData = {
  nombre: string;
  edad: string; // como viene de un TextInput, usamos string
  curso: string;
  foto: string;
};

type Props = {
  initialValues?: Partial<ChildData>;
  onSubmit: (data: ChildData) => void;
  submitText?: string;
};

export default function ChildForm({ initialValues = {}, onSubmit, submitText = 'Guardar' }: Props) {
  const [nombre, setNombre] = useState(initialValues.nombre || '');
  const [edad, setEdad] = useState(initialValues.edad || '');
  const [curso, setCurso] = useState(initialValues.curso || '');
  const [foto, setFoto] = useState(initialValues.foto || '');

  const handleSubmit = () => {
    onSubmit({ nombre, edad, curso, foto });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Nombre</Text>
      <TextInput value={nombre} onChangeText={setNombre} style={styles.input} />

      <Text style={styles.label}>Edad</Text>
      <TextInput value={edad} onChangeText={setEdad} keyboardType="numeric" style={styles.input} />

      <Text style={styles.label}>Curso</Text>
      <TextInput value={curso} onChangeText={setCurso} style={styles.input} />

      <Text style={styles.label}>URL Foto</Text>
      <TextInput value={foto} onChangeText={setFoto} style={styles.input} />

      <Button title={submitText} onPress={handleSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  label: { color: '#fff',fontWeight: 'bold', fontSize: 16 },
  input: {
    color: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 6,
  },
});

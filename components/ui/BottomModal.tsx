import React, { useMemo, useRef, useImperativeHandle, forwardRef } from 'react';
import { Text, TouchableOpacity, StyleSheet, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';

export interface BottomModalRef {
  present: () => void;
  close: () => void;
}

interface BottomModalProps {
  title: string;
  children: React.ReactNode;
}

const BottomModal = forwardRef<BottomModalRef, BottomModalProps>(({ title, children }, ref) => {
  const modalRef = useRef<BottomSheetModal>(null);
  const tabBarHeight = useBottomTabBarHeight();
  const snapPoints = useMemo(() => ['60%','90%'], []);

  useImperativeHandle(ref, () => ({
    present: () => {
      modalRef.current?.present();
    },
    close: () => {
      modalRef.current?.close();
    },
  }));

  return (
      <BottomSheetModal
        ref={modalRef}
        snapPoints={snapPoints}
        index={1}
        bottomInset={tabBarHeight}
        enablePanDownToClose
        backgroundStyle={{ backgroundColor: '#F1F0F1' }}
        backdropComponent={(props) => <BottomSheetBackdrop {...props} />}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
      >
        <BottomSheetView style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={() => modalRef.current?.close()} style={styles.closeButton}>
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
          </View>
          {children}
        </BottomSheetView>
      </BottomSheetModal>
  );
});

export default BottomModal;

const styles = StyleSheet.create({
  content: {
    padding: 20,
    backgroundColor: '#F1F0F1',
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  title: {
    paddingBottom: 4,
    fontWeight: 'bold',
    fontSize: 20,
    textAlign: 'center',
    color: 'rgb(56, 41, 58)',
  },
  closeButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e53935',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 20,
  },
  body: {
    flex: 0.9,
    backgroundColor: '#F1F0F1',
    borderRadius: 10,
    padding: 10,
    margin: 4,
  },
});

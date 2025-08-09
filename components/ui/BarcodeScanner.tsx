import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { CameraView } from 'expo-camera';
import { X, Scan } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

interface BarcodeScannerProps {
  visible: boolean;
  onClose: () => void;
  onBarcodeScanned: (barcode: string) => void;
  title?: string;
}

export function BarcodeScanner({
  visible,
  onClose,
  onBarcodeScanned,
  title = 'ဘားကုဒ် စကင်န် လုပ်ရန်',
}: BarcodeScannerProps) {
  const handleBarCodeScanned = ({ data }: { data: string }) => {
    onBarcodeScanned(data);
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.scannerContainer}>
          <CameraView
            style={styles.scanner}
            facing="back"
            onBarcodeScanned={handleBarCodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: [
                'qr',
                'pdf417',
                'aztec',
                'ean13',
                'ean8',
                'upc_e',
                'datamatrix',
                'code128',
                'code39',
                'code93',
                'codabar',
                'itf14',
                'upc_a',
              ],
            }}
          />

          <View style={styles.overlay}>
            <View style={styles.scanArea}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />

              {/* Scanning line animation */}
              <View style={styles.scanLine} />

              {/* Center focus point */}
              <View style={styles.centerFocus}>
                <View style={styles.focusPoint} />
              </View>
            </View>

            {/* Overlay text */}
            <View style={styles.overlayText}>
              <Text style={styles.scanningText}>စကင်န် လုပ်နေသည်...</Text>
            </View>
          </View>
        </View>

        <View style={styles.instructions}>
          <View style={styles.instructionIcon}>
            <Scan size={24} color="#FFFFFF" />
          </View>
          <View style={styles.instructionContent}>
            <Text style={styles.instructionText}>
              ဘားကုဒ်ကို စကင်န်ဧရိယာ အတွင်းတွင် ထားပါ
            </Text>
            <Text style={styles.instructionSubtext}>
              ဘားကုဒ် ရှာတွေ့သောအခါ အလိုအလျောက် ပိတ်သွားမည်
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 8,
  },
  scannerContainer: {
    flex: 1,
    position: 'relative',
  },
  scanner: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanArea: {
    width: width * 0.7,
    height: width * 0.7,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#DC2626',
    borderWidth: 3,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scanLine: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#DC2626',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  centerFocus: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -12 }, { translateY: -12 }],
  },
  focusPoint: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(220, 38, 38, 0.3)',
    borderWidth: 2,
    borderColor: '#DC2626',
  },
  overlayText: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  scanningText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  instructions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    gap: 16,
  },
  instructionIcon: {
    width: 48,
    height: 48,
    backgroundColor: 'rgba(220, 38, 38, 0.2)',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#DC2626',
  },
  instructionContent: {
    flex: 1,
    gap: 4,
  },
  instructionText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  instructionSubtext: {
    fontSize: 14,
    color: '#D1D5DB',
    lineHeight: 20,
  },
});

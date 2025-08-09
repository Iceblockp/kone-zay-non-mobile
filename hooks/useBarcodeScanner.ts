import { useState } from 'react';
import { Alert } from 'react-native';
import { useCameraPermissions } from 'expo-camera';

export function useBarcodeScanner() {
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(false);

  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      const result = await requestPermission();
      return result.granted;
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      Alert.alert('အမှား', 'ကင်မရာ ခွင့်ပြုချက် တောင်းခံရာတွင် အမှားရှိသည်');
      return false;
    }
  };

  const startScanning = async (): Promise<boolean> => {
    if (!permission) {
      const granted = await requestCameraPermission();
      if (!granted) return false;
    } else if (!permission.granted) {
      Alert.alert(
        'ခွင့်ပြုချက် လိုအပ်သည်',
        'ဘားကုဒ် စကင်န် လုပ်ရန် ကင်မရာ ခွင့်ပြုချက် လိုအပ်သည်',
        [
          { text: 'မလုပ်တော့', style: 'cancel' },
          { text: 'ခွင့်ပြုချက် တောင်းခံ', onPress: requestCameraPermission },
        ]
      );
      return false;
    }

    setIsScanning(true);
    return true;
  };

  const stopScanning = () => {
    setIsScanning(false);
  };

  return {
    hasPermission: permission?.granted || false,
    isScanning,
    startScanning,
    stopScanning,
    requestPermission: requestCameraPermission,
  };
}

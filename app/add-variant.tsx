import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import {
  ArrowLeft,
  Package,
  Ruler,
  Hash,
  User,
  FileText,
  Plus,
  Scan,
} from 'lucide-react-native';
import { useBaseProduct, useCreateVariant } from '@/hooks/useApi';
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { CategoryBadge } from '@/components/ui/CategoryBadge';
import { BarcodeScanner } from '@/components/ui/BarcodeScanner';
import AsyncStorage from '@react-native-async-storage/async-storage';

const commonUnits = [
  'ကီလိုဂရမ်',
  'ပေါင်',
  'ကျပ်သား',
  'လီတာ',
  'ပုလင်း',
  'ထုပ်',
  'အိတ်',
  'ဗူး',
  'ခွက်',
  'လုံး',
  'ချောင်း',
  'ပြား',
  'အုပ်',
  'စုံ',
  'ခု',
];

export default function AddVariantScreen() {
  const { baseProductId } = useLocalSearchParams<{ baseProductId: string }>();
  const [formData, setFormData] = useState({
    variantName: '',
    unit: '',
    sizeValue: '',
    barcode: '',
    createdBy: '',
  });
  const [showUnitPicker, setShowUnitPicker] = useState(false);

  const { data: baseProduct, isLoading } = useBaseProduct(baseProductId!);
  const createVariantMutation = useCreateVariant();
  const { isScanning, startScanning, stopScanning } = useBarcodeScanner();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const savedUserName = await AsyncStorage.getItem('userName');
      if (savedUserName) {
        setFormData((prev) => ({ ...prev, createdBy: savedUserName }));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleBarcodeScanned = useCallback((barcode: string) => {
    setFormData((prev) => ({ ...prev, barcode }));
  }, []);

  const handleScanBarcode = useCallback(async () => {
    const success = await startScanning();
    if (!success) {
      // Permission denied or error occurred
      return;
    }
  }, [startScanning]);

  const handleSubmit = async () => {
    // Validation
    if (!formData.variantName || !formData.unit || !formData.createdBy) {
      Alert.alert('အမှား', 'ကျေးဇူးပြု၍ လိုအပ်သော အကွက်များကို ဖြည့်ပါ');
      return;
    }

    const sizeValue = formData.sizeValue
      ? parseFloat(formData.sizeValue)
      : undefined;
    if (formData.sizeValue && (isNaN(sizeValue!) || sizeValue! <= 0)) {
      Alert.alert('အမှား', 'ကျေးဇူးပြု၍ မှန်ကန်သော အရွယ်အစား ရိုက်ထည့်ပါ');
      return;
    }

    try {
      // Save user name to storage
      await AsyncStorage.setItem('userName', formData.createdBy.trim());

      // Create variant
      const newVariant = await createVariantMutation.mutateAsync({
        baseProductId: baseProductId!,
        variantName: formData.variantName.trim(),
        unit: formData.unit,
        sizeValue: sizeValue,
        barcode: formData.barcode.trim() || undefined,
        createdBy: formData.createdBy.trim(),
      });

      Alert.alert('အောင်မြင်သည်', 'အမျိုးအစား ဖန်တီးပြီးပါပြီ', [
        {
          text: 'ကောင်းပြီ',
          onPress: () => router.push(`/variant/${newVariant.id}`),
        },
      ]);
    } catch (error) {
      console.error('Error creating variant:', error);
      Alert.alert(
        'အမှား',
        'အမျိုးအစား ဖန်တီးရာတွင် အမှားရှိနေပါသည်။ ထပ်မံကြိုးစားကြည့်ပါ။'
      );
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="lg" />
          <Text style={styles.loadingText}>ကုန်ပစ္စည်း ရယူနေပါသည်...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!baseProduct) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>ကုန်ပစ္စည်း မတွေ့ပါ</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>ပြန်သွားရန်</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>အမျိုးအစား အသစ်ထည့်ရန်</Text>
          <Text style={styles.headerSubtitle}>{baseProduct.name} အတွက်</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Base Product Info */}
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{baseProduct.name}</Text>
          <CategoryBadge category={baseProduct.category} />
          <Text style={styles.productCreator}>
            ဖန်တီးသူ: {baseProduct.createdBy}
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>အမျိုးအစား အချက်အလက်</Text>
          <Text style={styles.formSubtitle}>
            ကုန်ပစ္စည်း၏ တိကျသော အမျိုးအစားကို ဖော်ပြပါ
          </Text>

          {/* Variant Name Input */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Package size={20} color="#DC2626" />
              <Text style={styles.labelText}>အမျိုးအစား အမည် *</Text>
            </View>
            <TextInput
              style={styles.textInput}
              value={formData.variantName}
              onChangeText={(text) =>
                setFormData({ ...formData, variantName: text })
              }
              placeholder="ဥပမာ - ပေါက်ဆန် ၁ ကီလို၊ ကြက်သား ရင်ပတ်"
              placeholderTextColor="#9CA3AF"
            />
            <Text style={styles.helpText}>
              အမျိုးအစား၏ တိကျသော အမည်ကို ရိုက်ထည့်ပါ
            </Text>
          </View>

          {/* Unit Selection */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Ruler size={20} color="#059669" />
              <Text style={styles.labelText}>ယူနစ် *</Text>
            </View>
            <TouchableOpacity
              style={[
                styles.unitButton,
                formData.unit && { borderColor: '#059669' },
              ]}
              onPress={() => setShowUnitPicker(!showUnitPicker)}
            >
              <Text
                style={[
                  styles.unitButtonText,
                  formData.unit && { color: '#059669' },
                ]}
              >
                {formData.unit || 'ယူနစ် ရွေးချယ်ပါ'}
              </Text>
              <Ruler size={16} color={formData.unit ? '#059669' : '#9CA3AF'} />
            </TouchableOpacity>

            {showUnitPicker && (
              <View style={styles.unitPicker}>
                <ScrollView style={styles.unitList} nestedScrollEnabled>
                  {commonUnits.map((unit) => (
                    <TouchableOpacity
                      key={unit}
                      style={[
                        styles.unitItem,
                        formData.unit === unit && styles.unitItemSelected,
                      ]}
                      onPress={() => {
                        setFormData({ ...formData, unit });
                        setShowUnitPicker(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.unitItemText,
                          formData.unit === unit && styles.unitItemTextSelected,
                        ]}
                      >
                        {unit}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
            <Text style={styles.helpText}>
              ကုန်ပစ္စည်း၏ တိုင်းတာမှု ယူနစ်ကို ရွေးချယ်ပါ
            </Text>
          </View>

          {/* Size Value Input */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Hash size={20} color="#2563EB" />
              <Text style={styles.labelText}>အရွယ်အစား (ရွေးချယ်ခွင့်ရှိ)</Text>
            </View>
            <TextInput
              style={styles.textInput}
              value={formData.sizeValue}
              onChangeText={(text) =>
                setFormData({ ...formData, sizeValue: text })
              }
              placeholder="ဥပမာ - 1, 2.5, 500"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
            />
            <Text style={styles.helpText}>
              အရွယ်အစား ကိန်းဂဏန်း (ဥပမာ - 1 ကီလို၊ 500 ဂရမ်)
            </Text>
          </View>

          {/* Barcode Input */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <Hash size={20} color="#7C3AED" />
              <Text style={styles.labelText}>ဘားကုဒ် (ရွေးချယ်ခွင့်ရှိ)</Text>
            </View>
            <View style={styles.barcodeInputContainer}>
              <TextInput
                style={styles.barcodeInput}
                value={formData.barcode}
                onChangeText={(text) =>
                  setFormData({ ...formData, barcode: text })
                }
                placeholder="ဥပမာ - 1234567890123"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
              />
              <TouchableOpacity
                style={styles.scanButton}
                onPress={handleScanBarcode}
              >
                <Scan size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.helpText}>
              ကုန်ပစ္စည်း၏ ဘားကုဒ် နံပါတ် (ရှိပါက) - စကင်န် ခလုတ်ဖြင့် လွယ်ကူစွာ
              ထည့်နိုင်သည်
            </Text>
          </View>

          {/* Creator Name Input */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <User size={20} color="#F59E0B" />
              <Text style={styles.labelText}>သင့်အမည် *</Text>
            </View>
            <TextInput
              style={styles.textInput}
              value={formData.createdBy}
              onChangeText={(text) =>
                setFormData({ ...formData, createdBy: text })
              }
              placeholder="သင့်အမည် ရိုက်ထည့်ပါ"
              placeholderTextColor="#9CA3AF"
            />
            <Text style={styles.helpText}>
              အမျိုးအစား ဖန်တီးသူအဖြစ် သင့်အမည်ကို မှတ်တမ်းတင်ပါမည်
            </Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={createVariantMutation.isPending}
          >
            {createVariantMutation.isPending ? (
              <LoadingSpinner size="sm" color="#FFFFFF" />
            ) : (
              <Plus size={20} color="#FFFFFF" />
            )}
            <Text style={styles.submitButtonText}>
              {createVariantMutation.isPending
                ? 'ဖန်တီးနေသည်...'
                : 'အမျိုးအစား ဖန်တီးရန်'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            အမျိုးအစား ဖန်တီးပြီးနောက် စျေးနှုန်း သတင်းများ ထည့်သွင်းနိုင်ပါသည်
          </Text>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Barcode Scanner Modal */}
      <BarcodeScanner
        visible={isScanning}
        onClose={stopScanning}
        onBarcodeScanned={handleBarcodeScanned}
        title="ဘားကုဒ် စကင်န် လုပ်ရန်"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  backButton: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC2626',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backBtn: {
    padding: 8,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FEF2F2',
  },
  scrollView: {
    flex: 1,
  },
  productInfo: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginBottom: 8,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  productName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
  },
  productCreator: {
    fontSize: 14,
    color: '#6B7280',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  formSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  labelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  textInput: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  barcodeInputContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  barcodeInput: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  scanButton: {
    width: 48,
    height: 48,
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  unitButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
  },
  unitButtonText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  unitPicker: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    maxHeight: 200,
  },
  unitList: {
    maxHeight: 200,
  },
  unitItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  unitItemSelected: {
    backgroundColor: '#F3F4F6',
  },
  unitItemText: {
    fontSize: 14,
    color: '#374151',
  },
  unitItemTextSelected: {
    fontWeight: '600',
    color: '#111827',
  },
  helpText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 6,
    lineHeight: 16,
  },
  submitButton: {
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footerText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 16,
  },
  bottomPadding: {
    height: 20,
  },
});

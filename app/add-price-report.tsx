import React, { useState, useEffect } from 'react';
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
import { ArrowLeft, DollarSign, MapPin, User, FileText } from 'lucide-react-native';
import { useVariant, useCreatePriceReport } from '@/hooks/useApi';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AddPriceReportScreen() {
  const { variantId } = useLocalSearchParams<{ variantId: string }>();
  const [formData, setFormData] = useState({
    price: '',
    location: '',
    reportedBy: '',
    note: '',
  });

  const { data: variant, isLoading } = useVariant(variantId!);
  const createPriceReportMutation = useCreatePriceReport();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const savedUserName = await AsyncStorage.getItem('userName');
      if (savedUserName) {
        setFormData(prev => ({ ...prev, reportedBy: savedUserName }));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.price || !formData.location || !formData.reportedBy) {
      Alert.alert('အမှား', 'ကျေးဇူးပြု၍ လိုအပ်သော အကွက်များကို ဖြည့်ပါ');
      return;
    }

    const price = parseFloat(formData.price);
    if (isNaN(price) || price <= 0) {
      Alert.alert('အမှား', 'ကျေးဇူးပြု၍ မှန်ကန်သော စျေးနှုန်း ရိုက်ထည့်ပါ');
      return;
    }

    try {
      // Save user name to storage
      await AsyncStorage.setItem('userName', formData.reportedBy.trim());

      // Create price report
      await createPriceReportMutation.mutateAsync({
        variantId: variantId!,
        price,
        location: formData.location.trim(),
        reportedBy: formData.reportedBy.trim(),
        reportedAt: new Date().toISOString(),
        note: formData.note.trim() || undefined,
      });

      Alert.alert(
        'အောင်မြင်သည်', 
        'စျေးနှုန်း သတင်းပို့ပြီးပါပြီ',
        [
          {
            text: 'ကောင်းပြီ',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.error('Error creating price report:', error);
      Alert.alert(
        'အမှား',
        'စျေးနှုန်း သတင်းပို့ရာတွင် အမှားရှိနေပါသည်။ ထပ်မံကြိုးစားကြည့်ပါ။'
      );
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner size="lg" />
          <Text style={styles.loadingText}>အမျိုးအစား ရယူနေပါသည်...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!variant) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>အမျိုးအစား မတွေ့ပါ</Text>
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
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>စျေးနှုန်း သတင်းပို့ရန်</Text>
          <Text style={styles.headerSubtitle}>
            {variant.variantName} ({variant.unit}
            {variant.sizeValue ? ` ${variant.sizeValue}` : ''})
          </Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>စျေးနှုန်း အချက်အလက်</Text>
          <Text style={styles.formSubtitle}>
            လက်ရှိ စျေးနှုန်း ဒေတာဖြင့် သင့်ရပ်ရွာကို ကူညီပါ
          </Text>

          {/* Price Input */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <DollarSign size={20} color="#DC2626" />
              <Text style={styles.labelText}>စျေးနှုန်း (ကျပ်) *</Text>
            </View>
            <View style={styles.priceInputContainer}>
              <TextInput
                style={styles.priceInput}
                value={formData.price}
                onChangeText={(text) => setFormData({ ...formData, price: text })}
                placeholder="ဥပမာ - 1500"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
              <Text style={styles.currencyText}>ကျပ်</Text>
            </View>
            <Text style={styles.helpText}>
              ဤကုန်ပစ္စည်းအတွက် သင်ပေးခဲ့သော သို့မဟုတ် တွေ့ရှိခဲ့သော စျေးနှုန်းကို ရိုက်ထည့်ပါ
            </Text>
          </View>

          {/* Location Input */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <MapPin size={20} color="#059669" />
              <Text style={styles.labelText}>နေရာ *</Text>
            </View>
            <TextInput
              style={styles.textInput}
              value={formData.location}
              onChangeText={(text) => setFormData({ ...formData, location: text })}
              placeholder="ဥပမာ - ရန်ကုန် ဗဟိုဈေး၊ မန္တလေး မြို့လယ်"
              placeholderTextColor="#9CA3AF"
            />
            <Text style={styles.helpText}>
              ဈေး၊ ဆိုင်၊ သို့မဟုတ် ဧရိယာ အကြောင်း တိကျစွာ ဖော်ပြပါ
            </Text>
          </View>

          {/* Reporter Name Input */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <User size={20} color="#2563EB" />
              <Text style={styles.labelText}>သင့်အမည် *</Text>
            </View>
            <TextInput
              style={styles.textInput}
              value={formData.reportedBy}
              onChangeText={(text) => setFormData({ ...formData, reportedBy: text })}
              placeholder="သင့်အမည် ရိုက်ထည့်ပါ"
              placeholderTextColor="#9CA3AF"
            />
            <Text style={styles.helpText}>
              သင့်အမည်သည် လူထုတွင် ယုံကြည်မှု တည်ဆောက်ရာတွင် ကူညီပါသည်
            </Text>
          </View>

          {/* Note Input */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabel}>
              <FileText size={20} color="#7C3AED" />
              <Text style={styles.labelText}>နောက်ထပ် မှတ်ချက်များ (ရွေးချယ်ခွင့်ရှိ)</Text>
            </View>
            <TextInput
              style={styles.textArea}
              value={formData.note}
              onChangeText={(text) => setFormData({ ...formData, note: text })}
              placeholder="ဥပမာ - လက်ကားစျေး၊ လမ်းဘေး ရောင်းသူမှ၊ အရည်အသွေး မှတ်ချက်များ"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
            <Text style={styles.helpText}>
              အခြား ဝယ်သူများကို ကူညီနိုင်သော အပိုအချက်အလက်များ မျှဝေပါ
            </Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={createPriceReportMutation.isPending}
          >
            {createPriceReportMutation.isPending ? (
              <LoadingSpinner size="sm" color="#FFFFFF" />
            ) : (
              <DollarSign size={20} color="#FFFFFF" />
            )}
            <Text style={styles.submitButtonText}>
              {createPriceReportMutation.isPending ? 'သတင်းပို့နေသည်...' : 'စျေးနှုန်း သတင်းပို့ရန်'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            သင့်ရပ်ရွာကို ပိုမိုကောင်းမွန်သော ဆုံးဖြတ်ချက်များ ချမှတ်ရာတွင် 
            ကူညီပေးသည့်အတွက် ကျေးဇူးတင်ပါသည်!
          </Text>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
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
  formContainer: {
    backgroundColor: '#FFFFFF',
    margin: 16,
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
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  priceInput: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#111827',
  },
  currencyText: {
    paddingRight: 16,
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600',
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
  textArea: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#FFFFFF',
    minHeight: 80,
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
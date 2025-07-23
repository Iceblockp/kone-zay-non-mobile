import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { User, Settings, Bell, Info, LogOut, CreditCard as Edit3, Save, X } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen() {
  const [userName, setUserName] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [tempUserName, setTempUserName] = useState('');

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const savedUserName = await AsyncStorage.getItem('userName');
      if (savedUserName) {
        setUserName(savedUserName);
        setTempUserName(savedUserName);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const saveUserName = async () => {
    try {
      if (tempUserName.trim()) {
        await AsyncStorage.setItem('userName', tempUserName.trim());
        setUserName(tempUserName.trim());
        setIsEditing(false);
        Alert.alert('အောင်မြင်သည်', 'အမည် သိမ်းဆည်းပြီးပါပြီ');
      } else {
        Alert.alert('အမှား', 'အမည် ရိုက်ထည့်ပါ');
      }
    } catch (error) {
      console.error('Error saving user name:', error);
      Alert.alert('အမှား', 'အမည် သိမ်းဆည်းရာတွင် အမှားရှိနေပါသည်');
    }
  };

  const cancelEdit = () => {
    setTempUserName(userName);
    setIsEditing(false);
  };

  const clearUserData = () => {
    Alert.alert(
      'အတည်ပြုရန်',
      'သင့်အမည်ကို ဖျက်လိုသည်မှာ သေချာပါသလား?',
      [
        { text: 'မလုပ်တော့', style: 'cancel' },
        {
          text: 'ဖျက်မည်',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('userName');
              setUserName('');
              setTempUserName('');
              Alert.alert('အောင်မြင်သည်', 'အမည် ဖျက်ပြီးပါပြီ');
            } catch (error) {
              console.error('Error clearing user data:', error);
            }
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      icon: Settings,
      title: 'ဆက်တင်များ',
      subtitle: 'အက်ပ် ဆက်တင်များ ပြောင်းလဲရန်',
      onPress: () => Alert.alert('Coming Soon', 'ဤလုပ်ဆောင်ချက် မကြာမီ ရရှိနိုင်မည်'),
    },
    {
      icon: Bell,
      title: 'အကြောင်းကြားစာများ',
      subtitle: 'စျေးနှုန်း အပ်ဒိတ် အကြောင်းကြားခြင်း',
      onPress: () => Alert.alert('Coming Soon', 'ဤလုပ်ဆောင်ချက် မကြာမီ ရရှိနိုင်မည်'),
    },
    {
      icon: Info,
      title: 'အက်ပ် အကြောင်း',
      subtitle: 'ဗားရှင်း နှင့် အခြား အချက်အလက်များ',
      onPress: () => Alert.alert(
        'စျေးနှုန်း ခြေရာခံ အက်ပ်',
        'ဗားရှင်း 1.0.0\n\nလူထု စျေးနှုန်း အချက်အလက်များ မျှဝေရန် ရည်ရွယ်ထားသော အက်ပ်ပါ။'
      ),
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>ပရိုဖိုင်</Text>
          <Text style={styles.headerSubtitle}>
            သင့်အချက်အလက်များ နှင့် ဆက်တင်များ
          </Text>
        </View>

        {/* User Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <User size={40} color="#DC2626" />
          </View>
          
          <View style={styles.userInfo}>
            {isEditing ? (
              <View style={styles.editContainer}>
                <TextInput
                  style={styles.editInput}
                  value={tempUserName}
                  onChangeText={setTempUserName}
                  placeholder="သင့်အမည် ရိုက်ထည့်ပါ"
                  autoFocus
                />
                <View style={styles.editButtons}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={saveUserName}
                  >
                    <Save size={16} color="#059669" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={cancelEdit}
                  >
                    <X size={16} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.displayContainer}>
                <Text style={styles.userName}>
                  {userName || 'အမည် မသတ်မှတ်ရသေး'}
                </Text>
                <TouchableOpacity
                  style={styles.editIconButton}
                  onPress={() => setIsEditing(true)}
                >
                  <Edit3 size={16} color="#6B7280" />
                </TouchableOpacity>
              </View>
            )}
            
            <Text style={styles.userRole}>လူထု စျေးနှုန်း သတင်းပို့သူ</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={item.onPress}
            >
              <View style={styles.menuIcon}>
                <item.icon size={24} color="#6B7280" />
              </View>
              <View style={styles.menuContent}>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/add-product')}
          >
            <Text style={styles.actionButtonText}>
              ကုန်ပစ္စည်း အသစ် ထည့်ရန်
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.dangerButton]}
            onPress={clearUserData}
          >
            <LogOut size={16} color="#DC2626" />
            <Text style={[styles.actionButtonText, styles.dangerButtonText]}>
              အမည် ဖျက်ရန်
            </Text>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>
            စျေးနှုန်း ခြေရာခံ အက်ပ် v1.0.0
          </Text>
          <Text style={styles.appInfoSubtext}>
            လူထု စျေးနှုန်း အချက်အလက် မျှဝေခြင်း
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
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
  },
  editContainer: {
    gap: 12,
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  editButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: '#F9FAFB',
  },
  displayContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
  },
  editIconButton: {
    padding: 4,
  },
  userRole: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  menuContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 16,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  actionsContainer: {
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  actionButton: {
    backgroundColor: '#DC2626',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  dangerButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DC2626',
  },
  dangerButtonText: {
    color: '#DC2626',
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 4,
  },
  appInfoText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  appInfoSubtext: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  bottomPadding: {
    height: 20,
  },
});
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, {
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withTiming
} from 'react-native-reanimated';
import { useLanguage } from '../context/LanguageContext';

const { width, height } = Dimensions.get('window');

const setTheme = {
  primary: '#166534', // Deep Green
  primaryLight: '#dcfce7',
  accent: '#16a34a', // Vibrant Green
  text: '#1e293b',
  textLight: '#64748b',
  bg: '#f8fafc',
  error: '#ef4444',
};

// Dynamically get the host IP from Expo Constants
// This works for both emulators and physical devices
const debuggerHost = Constants.expoConfig?.hostUri;
const localhost = debuggerHost ? debuggerHost.split(':').shift() : 'localhost';

const API_URL = `http://${localhost}:8000/api/auth`;

console.log('Using API_URL:', API_URL);

export default function LoginScreen() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(true); // Toggle between Login and Register
  
  // Form State
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  
  // Registration specific fields
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Password Visibility State
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const focusAnim = useSharedValue(0);

  useEffect(() => {
    // Start animation on mount
    focusAnim.value = withTiming(1, { duration: 800 });
  }, []);

  useEffect(() => {
    // Narrate the current page state when it changes
    const textToSpeak = isLogin 
        ? (t('loginTitle') + ". " + t('loginSubtitle'))
        : (t('registerTitle') + ". " + t('registerSubtitle'));
    
    Speech.stop();
    Speech.speak(textToSpeak, { language: language });
  }, [isLogin, language]);

  const handleAuth = async () => {
      if (!phoneNumber || !password) {
          Alert.alert("Error", "Please fill in all required fields");
          return;
      }

      if (!isLogin) {
          if (password !== confirmPassword) {
              Alert.alert("Error", "Passwords do not match");
              return;
          }
          // Register Flow
          try {
              setLoading(true);
              console.log('Registering at:', `${API_URL}/register/`);
              const response = await fetch(`${API_URL}/register/`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                      phone_number: phoneNumber,
                      password: password,
                  })
              });
              
              const data = await response.json();
              console.log('Registration Response:', data);
              if (response.ok) {
                  Alert.alert(
                      "Registration Successful", 
                      `Account for ${phoneNumber} has been created. You can now login.`
                  );
                  setIsLogin(true); // Switch to login
              } else {
                  const errorMsg = data.phone_number ? data.phone_number[0] : JSON.stringify(data);
                  Alert.alert("Registration Failed", errorMsg);
              }
          } catch (error) {
              Alert.alert("Error", "Network request failed");
              console.error(error);
          } finally {
              setLoading(false);
          }
      } else {
          // Login Flow
          try {
              setLoading(true);
              console.log('Logging in at:', `${API_URL}/login/`);
              const response = await fetch(`${API_URL}/login/`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                      phone_number: phoneNumber,
                      password: password
                  })
              });
              
              const data = await response.json();
              console.log('Login Response:', data);
              if (response.ok) {
                  // Save tokens and user info
                  await AsyncStorage.setItem('userToken', data.access);
                  await AsyncStorage.setItem('userData', JSON.stringify(data.user));
                  
                  console.log('Login Success data:', data);
                  console.log('User Role detected:', data.user.role);
                  
                  // Redirect to role selection if no role or role is 'pending'
                  const role = data.user.role;
                  if (!role || role === 'pending') {
                      console.log('Redirecting to: /location-permission');
                      router.replace('/location-permission');
                  } else {
                      console.log('Redirecting to: /(tabs)');
                      router.replace('/(tabs)'); 
                  }
              } else {
                  Alert.alert("Login Failed", data.non_field_errors ? data.non_field_errors[0] : "Invalid credentials");
              }
          } catch (error) {
              Alert.alert("Error", "Network request failed");
              console.error(error);
          } finally {
              setLoading(false);
          }
      }
  };

  const animatedHeaderStyle = useAnimatedStyle(() => {
    return {
      paddingTop: interpolate(focusAnim.value, [0, 1], [40, 60]),
      opacity: interpolate(focusAnim.value, [0, 1], [0, 1]),
    };
  });

  return (
    <View style={styles.container}>
        {/* Background Layer */}
        <View style={styles.bgContainer} pointerEvents="none">
            <LinearGradient
                colors={['#166534', '#15803d', '#14532d']}
                style={styles.mainBg}
            />
            {/* Awesome Lighting Effects */}
            <View style={styles.lighting1} />
            <View style={styles.lighting2} />
        </View>

        <ScrollView 
            contentContainerStyle={styles.scrollContent}
            bounces={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
        >
            <Animated.View style={[styles.header, animatedHeaderStyle]}>
                <View style={styles.iconCircleWrapper}>
                    <View style={styles.iconCircle}>
                        <MaterialCommunityIcons name="spa" size={80} color={setTheme.primary} />
                    </View>
                </View>
                
                <View style={styles.brandingText}>
                    <Text style={styles.appName}>AgriConnect</Text>
                    <Text style={styles.welcomeText}>
                        {isLogin ? t('welcomeBack') : t('createAccount')}
                    </Text>
                </View>
            </Animated.View>

            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.handle} />
                    <Text style={styles.cardTitle}>
                        {isLogin ? t('loginTitle') : t('registerTitle')}
                    </Text>
                    <Text style={styles.cardSubtitle}>
                        {isLogin ? t('loginSubtitle') : t('registerSubtitle')}
                    </Text>
                </View>

                <View style={styles.formContainer}>
                    {/* Mobile Number Input */}
                    <View style={styles.inputContainer}>
                        <Ionicons name="call" size={24} color={setTheme.primary} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder={t('mobileNumber')}
                            value={phoneNumber}
                            onChangeText={setPhoneNumber}
                            keyboardType="phone-pad"
                            placeholderTextColor={setTheme.textLight}
                        />
                    </View>

                    {/* Password Input */}
                    <View style={styles.inputContainer}>
                        <Ionicons name="lock-closed" size={24} color={setTheme.primary} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder={t('password')}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!showPassword}
                            placeholderTextColor={setTheme.textLight}
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                            <Ionicons name={showPassword ? "eye" : "eye-off"} size={24} color={setTheme.textLight} />
                        </TouchableOpacity>
                    </View>

                    {/* Confirm Password (Register Only) */}
                    {!isLogin && (
                        <View style={styles.inputContainer}>
                            <Ionicons name="lock-closed" size={24} color={setTheme.primary} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder={t('confirmPassword')}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showConfirmPassword}
                                placeholderTextColor={setTheme.textLight}
                            />
                            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeIcon}>
                                <Ionicons name={showConfirmPassword ? "eye" : "eye-off"} size={24} color={setTheme.textLight} />
                            </TouchableOpacity>
                        </View>
                    )}

                    <TouchableOpacity 
                        onPress={handleAuth} 
                        activeOpacity={0.8}
                        disabled={loading}
                        style={styles.authBtn}
                    >
                        {loading ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Text style={styles.authBtnText}>
                                {isLogin ? t('loginBtn') : t('registerBtn')}
                            </Text>
                        )}
                        <Ionicons name="arrow-forward-circle" size={28} color="#fff" style={{ marginLeft: 10 }} />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity 
                    onPress={() => setIsLogin(!isLogin)}
                    style={styles.toggleContainer}
                >
                    <Text style={styles.toggleText}>
                        {isLogin ? t('newUser') : t('existingUser')}
                        <Text style={styles.toggleTextBold}>
                            {" "}{isLogin ? t('createAccount') : t('loginHere')}
                        </Text>
                    </Text>
                </TouchableOpacity>

                {/* Footer Terms */}
                <Text style={styles.footerText}>
                    {t('terms')}
                </Text>
            </View>
        </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#166534',
  },
  bgContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    zIndex: -1,
  },
  mainBg: {
    flex: 1,
  },
  lighting1: {
      position: 'absolute',
      width: width * 1.5,
      height: width * 1.5,
      borderRadius: width,
      backgroundColor: 'rgba(34, 197, 94, 0.15)',
      top: -width * 0.5,
      left: -width * 0.25,
  },
  lighting2: {
      position: 'absolute',
      width: width,
      height: width,
      borderRadius: width / 2,
      backgroundColor: 'rgba(21, 128, 61, 0.2)',
      bottom: height * 0.2,
      right: -width * 0.3,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    marginBottom: 20,
    flex: 1,
  },
  iconCircleWrapper: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 15 },
      shadowOpacity: 0.2,
      shadowRadius: 20,
      elevation: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 20,
  },
  iconCircle: {
      width: 110,
      height: 110,
      borderRadius: 55,
      backgroundColor: '#fff',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 4,
      borderColor: 'rgba(255,255,255,0.4)',
  },
  brandingText: {
      alignItems: 'center',
  },
  appName: {
      fontSize: 32,
      fontWeight: '900',
      color: '#fff',
      letterSpacing: 1,
      textShadowColor: 'rgba(0,0,0,0.2)',
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 3,
  },
  welcomeText: {
      fontSize: 18,
      color: 'rgba(255,255,255,0.9)',
      fontWeight: '600',
      marginTop: 5,
  },
  card: {
      backgroundColor: '#fff',
      borderTopLeftRadius: 35,
      borderTopRightRadius: 35,
      paddingHorizontal: 25,
      paddingTop: 30,
      paddingBottom: 50,
      minHeight: height * 0.6,
      elevation: 30,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -10 },
      shadowOpacity: 0.2,
      shadowRadius: 25,
  },
  cardHeader: {
      alignItems: 'center',
      marginBottom: 25,
  },
  handle: {
      width: 50,
      height: 6,
      backgroundColor: '#cbd5e1',
      borderRadius: 3,
      marginBottom: 20,
  },
  cardTitle: {
      fontSize: 26,
      fontWeight: '800',
      color: setTheme.text,
      textAlign: 'center',
      marginBottom: 5,
  },
  cardSubtitle: {
      fontSize: 16,
      color: setTheme.textLight,
      textAlign: 'center',
  },
  formContainer: {
      marginBottom: 20,
  },
  row: {
      flexDirection: 'row',
  },
  inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#f8fafc',
      borderRadius: 16,
      paddingHorizontal: 15,
      marginBottom: 18,
      height: 60, // Taller inputs
      borderWidth: 1.5,
      borderColor: '#e2e8f0',
  },
  inputIcon: {
      marginRight: 12,
  },
  input: {
      flex: 1,
      height: '100%',
      color: setTheme.text,
      fontSize: 18, // Larger font
      fontWeight: '500',
  },
  eyeIcon: {
      padding: 10,
  },
  authBtn: {
      backgroundColor: setTheme.primary,
      paddingVertical: 18,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 15,
      shadowColor: setTheme.primary,
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.35,
      shadowRadius: 10,
      elevation: 8,
      flexDirection: 'row',
  },
  authBtnText: {
      color: '#fff',
      fontSize: 20,
      fontWeight: '800',
      letterSpacing: 0.5,
  },
  toggleContainer: {
      alignItems: 'center',
      marginBottom: 20,
      padding: 15,
      backgroundColor: '#f1f5f9',
      borderRadius: 12,
  },
  toggleText: {
      color: setTheme.textLight,
      fontSize: 15,
      fontWeight: '500',
  },
  toggleTextBold: {
      color: setTheme.primary,
      fontWeight: '800',
      fontSize: 16,
  },
  footerText: {
      textAlign: 'center',
      color: '#94a3b8',
      fontSize: 13,
      fontWeight: '600',
      marginTop: 10,
  },
});

import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
// TODO: Uncomment these after creating development build
// import auth from '@react-native-firebase/auth';
// import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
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
};

// PLACEHOLDER: Replace with your actual Web Client ID from Firebase Console
const GOOGLE_WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com'; 

export default function LoginScreen() {
  const router = useRouter();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [userInfo, setUserInfo] = useState(null);

  const focusAnim = useSharedValue(0);

  useEffect(() => {
    // TODO: Uncomment after creating development build
    // GoogleSignin.configure({
    //   webClientId: GOOGLE_WEB_CLIENT_ID, 
    // });
    
    // Start animation on mount
    focusAnim.value = withTiming(1, { duration: 800 });
  }, []);

  async function onGoogleButtonPress() {
    // TODO: This will work after creating a development build
    Alert.alert(
      "Development Build Required",
      "Google Sign-In requires a custom development build. Please follow these steps:\n\n" +
      "1. Download google-services.json from Firebase Console\n" +
      "2. Place it in the project root\n" +
      "3. Run: npx expo run:android\n\n" +
      "For now, this is a placeholder."
    );
    
    /* UNCOMMENT AFTER DEVELOPMENT BUILD IS READY:
    try {
        setLoading(true);
        // 1. Get the users ID token
        await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        const signInResult = await GoogleSignin.signIn();

        if (signInResult.type === 'cancelled') {
            return;
        }

        const idToken = signInResult.data?.idToken;
        if (!idToken) {
            throw new Error('Google Sign-In failed: No ID Token found');
        }

        // 2. Create a Google credential with the token
        const googleCredential = auth.GoogleAuthProvider.credential(idToken);

        // 3. Sign-in the user with the credential
        const userCredential = await auth().signInWithCredential(googleCredential);
        
        // 4. Get the ID Token to send to Django
        const firebaseIdToken = await userCredential.user.getIdToken();
        console.log("Firebase ID Token:", firebaseIdToken);

        // 5. Send to Django Backend
        // Use 10.0.2.2 for Android Emulator, or your machine's IP address for physical device
        const backendUrl = Platform.select({
            android: 'http://10.0.2.2:8000/api/auth/google-signin',
            ios: 'http://localhost:8000/api/auth/google-signin', // default
            default: 'http://localhost:8000/api/auth/google-signin'
        });

        const response = await fetch(backendUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_token: firebaseIdToken })
        });

        const data = await response.json();
        console.log("Backend Response:", data);

        if (response.ok) {
            setUserInfo(data.user);
            Alert.alert("Success", `Welcome ${data.user.name || 'User'}!`);
            // Save tokens here (AsyncStorage) and navigate
            // router.replace('/(tabs)/home'); 
        } else {
            Alert.alert("Authentication Failed", data.message || "Something went wrong");
        }

    } catch (error) {
        console.error(error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
        Alert.alert("Google Sign-In Error", errorMessage);
    } finally {
        setLoading(false);
    }
    */
  }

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
        >
            <Animated.View style={[styles.header, animatedHeaderStyle]}>
                <View style={styles.iconCircleWrapper}>
                    <View style={styles.iconCircle}>
                        <MaterialCommunityIcons name="spa" size={80} color={setTheme.primary} />
                    </View>
                </View>
                
                <View style={styles.brandingText}>
                    <Text style={styles.appName}>AgriConnect</Text>
                    <Text style={styles.welcomeText}>{t('welcome') || 'Welcome Back'}</Text>
                </View>
            </Animated.View>

            {/* Login Card */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.handle} />
                    <Text style={styles.cardTitle}>{t('loginTitle') || 'Get Started'}</Text>
                    <Text style={styles.cardSubtitle}>Sign in to continue to your account</Text>
                </View>

                <View style={styles.actionContainer}>
                    <TouchableOpacity 
                        onPress={onGoogleButtonPress} 
                        activeOpacity={0.8}
                        disabled={loading}
                    >
                        <LinearGradient
                            colors={['#ffffff', '#f1f5f9']}
                            style={styles.googleBtn}
                        >
                            {loading ? (
                                <ActivityIndicator size="small" color={setTheme.primary} />
                            ) : (
                                <>
                                    <Ionicons name="logo-google" size={24} color="#EA4335" />
                                    <Text style={styles.googleBtnText}>Sign in with Google</Text>
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                {/* Footer Terms */}
                <Text style={styles.footerText}>
                    By signing in, you agree to our Terms of Service and Privacy Policy.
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
    marginBottom: 40,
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
      width: 130,
      height: 130,
      borderRadius: 65,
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
  },
  welcomeText: {
      fontSize: 18,
      color: 'rgba(255,255,255,0.85)',
      fontWeight: '500',
      marginTop: 2,
  },
  card: {
      backgroundColor: '#fff',
      borderTopLeftRadius: 40,
      borderTopRightRadius: 40,
      paddingHorizontal: 32,
      paddingTop: 20,
      paddingBottom: 50,
      minHeight: height * 0.4,
      elevation: 25,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -10 },
      shadowOpacity: 0.15,
      shadowRadius: 20,
  },
  cardHeader: {
      alignItems: 'center',
      marginBottom: 30,
  },
  handle: {
      width: 45,
      height: 5,
      backgroundColor: '#e2e8f0',
      borderRadius: 3,
      marginBottom: 25,
  },
  cardTitle: {
      fontSize: 24,
      fontWeight: '800',
      color: setTheme.text,
      textAlign: 'center',
  },
  cardSubtitle: {
      fontSize: 15,
      color: setTheme.textLight,
      marginTop: 8,
      textAlign: 'center',
  },
  actionContainer: {
      marginBottom: 20,
  },
  googleBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 18,
      borderRadius: 15,
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      gap: 12,
      borderWidth: 1,
      borderColor: '#e2e8f0',
  },
  googleBtnText: {
      color: '#333',
      fontSize: 18,
      fontWeight: '600',
  },
  footerText: {
      textAlign: 'center',
      color: setTheme.textLight,
      fontSize: 13,
      lineHeight: 18,
      paddingHorizontal: 20,
  },
});

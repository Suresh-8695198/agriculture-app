import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Dimensions, Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withSpring,
    withTiming
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

// Modern Organic Palette
const THEME = {
  bg: '#f8fafc', // Cool Gray 50
  blob: '#16a34a', // Green 600
  blobGradient: ['#22c55e', '#14532d'], // Vivid Green -> Deep Forest
  text: '#ffffff',
  pattern: '#cbd5e1', // Slate 300
  progressTrack: 'rgba(255,255,255,0.3)',
  progressFill: '#fbbf24', // Amber 400 (Gold)
};

const BG_ICONS = [
  'tractor', 'sprout', 'corn', 'barn', 
  'weather-sunny', 'flower-tulip', 'water', 'leaf',
  'fruit-cherries', 'cow', 'bee', 'shovel',
  'food-apple', 'barley', 'silo', 'weather-rainy'
];

export default function SplashScreen() {
  const router = useRouter();
  const [loadingText, setLoadingText] = useState('Initializing...');

  // Animations
  const blobScale = useSharedValue(0);
  const blobRotate = useSharedValue(0);
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(20);
  const progressWidth = useSharedValue(0);
  const patternOpacity = useSharedValue(0);

  useEffect(() => {
    // 1. Entrance Sequence
    patternOpacity.value = withTiming(1, { duration: 1000 });
    
    blobScale.value = withDelay(200, withSpring(1, { 
        damping: 10, mass: 1, stiffness: 80 
    }));
    
    // Organic Breathing & Rotation
    blobRotate.value = withDelay(500, withRepeat(withSequence(
        withTiming(3, { duration: 2500, easing: Easing.inOut(Easing.quad) }),
        withTiming(-3, { duration: 2500, easing: Easing.inOut(Easing.quad) })
    ), -1, true));

    contentOpacity.value = withDelay(600, withTiming(1, { duration: 600 }));
    contentTranslateY.value = withDelay(600, withSpring(0));

    // 2. Load Progress Simulation
    progressWidth.value = withDelay(800, withTiming(width * 0.6, { duration: 3500, easing: Easing.inOut(Easing.cubic) }));

    // 3. Text Cycle
    const t1 = setTimeout(() => setLoadingText('Connecting to Farms...'), 1500);
    const t2 = setTimeout(() => setLoadingText('Preparing Interface...'), 2800);
    const t3 = setTimeout(() => setLoadingText('Welcome!'), 4000);

    // 4. Navigate
    const navTimer = setTimeout(() => {
      checkAuthAndNavigate();
    }, 4500);

    return () => {
        clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(navTimer);
    };
  }, []);

  const checkAuthAndNavigate = async () => {
    // Force start from the beginning for testing purposes
    router.replace('/language-selection');
    
    /* 
    // Auto-login logic (Disabled for now)
    try {
        const token = await AsyncStorage.getItem('userToken');
        const userData = await AsyncStorage.getItem('userData');
        if (token && userData) {
            const user = JSON.parse(userData);
            if (!user.role || user.role === 'pending') {
                router.replace('/role-selection');
            } else {
                router.replace('/(tabs)');
            }
        } else {
            router.replace('/language-selection');
        }
    } catch (e) {
        router.replace('/language-selection');
    }
    */
  };

  // Styles
  const blobStyle = useAnimatedStyle(() => ({
    transform: [
        { scale: blobScale.value },
        { rotate: `${blobRotate.value}deg` }
    ],
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  const patternStyle = useAnimatedStyle(() => ({
    opacity: patternOpacity.value,
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: progressWidth.value,
  }));

  return (
    <View style={styles.container}>
      {/* 1. Background Pattern */}
      <Animated.View style={[styles.patternContainer, patternStyle]}>
         <View style={styles.patternGrid}>
            {Array.from({ length: 70 }).map((_, i) => (
                <View key={i} style={styles.iconWrapper}>
                    <MaterialCommunityIcons 
                        name={BG_ICONS[i % BG_ICONS.length] as any} 
                        size={40} 
                        color={THEME.pattern} 
                        style={{ transform: [{ rotate: `${(i * 35) % 360}deg` }] }}
                    />
                </View>
            ))}
         </View>
         {/* Gradient Overlay for Fade Effect */}
         <LinearGradient 
            colors={['transparent', 'rgba(248,250,252,0.8)', '#f8fafc']} 
            style={styles.bottomGradient} 
         />
      </Animated.View>

      {/* 2. Center Piece */}
      <View style={styles.centerContainer}>
        {/* Organic Blob Background */}
        <Animated.View style={[styles.organicBlob, blobStyle]}>
             <LinearGradient 
                colors={['#16a34a', '#14532d']} 
                style={styles.blobGradient}
             />
        </Animated.View>

        {/* Content */}
        <Animated.View style={[styles.logoContent, contentStyle]}>
            <View style={styles.logoCircle}>
                <Image 
                    source={require('../assets/images/logo.png')} 
                    style={styles.logo} 
                    resizeMode="contain" 
                />
            </View>
            <Text style={styles.brandName}>AgriConnect</Text>
            <Text style={styles.tagLine}>Farming Simplified</Text>

            {/* NEW: Progress Bar Section */}
            <View style={styles.progressContainer}>
                <View style={styles.progressBarTrack}>
                    <Animated.View style={[styles.progressBarFill, progressStyle]} />
                </View>
                <Text style={styles.loadingText}>{loadingText}</Text>
            </View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  patternContainer: {
     position: 'absolute',
     width: width,
     height: height,
     zIndex: 0,
  },
  patternGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-around',
      opacity: 0.4,
      paddingTop: 50,
  },
  iconWrapper: {
      width: width / 5,
      height: width / 5,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 20,
  },
  bottomGradient: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: height * 0.4,
  },
  centerContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10,
      width: width,
      height: height * 0.6, // Taller container
  },
  organicBlob: {
      position: 'absolute',
      width: 340,
      height: 380, // Taller blob to fit progress
      // Unique Seed/Leaf Inspired Shape
      borderTopLeftRadius: 180,
      borderTopRightRadius: 120, // Tapered top right
      borderBottomLeftRadius: 180, 
      borderBottomRightRadius: 60, // Pointed tip like a leaf
      overflow: 'hidden', // Contain gradient
      shadowColor: '#16a34a',
      shadowOffset: { width: 0, height: 15 },
      shadowOpacity: 0.3,
      shadowRadius: 30,
      elevation: 20,
  },
  blobGradient: {
      width: '100%',
      height: '100%',
  },
  logoContent: {
      alignItems: 'center',
      zIndex: 20,
  },
  logoCircle: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: '#ffffff', // Solid white
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
  },
  logo: {
      width: 90,
      height: 90,
      // tintColor removed to show original colors
  },
  brandName: {
      fontSize: 36,
      fontWeight: '900',
      color: THEME.text,
      fontFamily: 'serif',
      letterSpacing: 0.5,
      marginBottom: 4,
      textShadowColor: 'rgba(0,0,0,0.1)',
      textShadowOffset: { width: 0, height: 2 },
      textShadowRadius: 4,
  },
  tagLine: {
      fontSize: 13,
      color: 'rgba(255,255,255,0.9)',
      textTransform: 'uppercase',
      letterSpacing: 3,
      fontWeight: '600',
      marginBottom: 40,
  },
  progressContainer: {
      width: width * 0.6,
      alignItems: 'center',
  },
  progressBarTrack: {
      width: '100%',
      height: 6,
      backgroundColor: THEME.progressTrack,
      borderRadius: 3,
      overflow: 'hidden',
      marginBottom: 10,
  },
  progressBarFill: {
      height: '100%',
      backgroundColor: THEME.progressFill,
      borderRadius: 3,
  },
  loadingText: {
      fontSize: 12,
      color: 'rgba(255,255,255,0.8)',
      fontWeight: '500',
      letterSpacing: 0.5,
  },
});

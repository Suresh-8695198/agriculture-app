import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import React, { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useLanguage } from '../context/LanguageContext';

const { width } = Dimensions.get('window');

const setTheme = {
  primary: '#166534', // Deep Green
  primaryLight: '#dcfce7', // Pale Green
  accent: '#ca8a04', // Dark Gold
  text: '#1e293b', // Slate 800
  textLight: '#94a3b8', // Slate 400
  cardBg: '#ffffff',
  bg: '#f8fafc', // Slate 50
};

export default function LanguageSelectionScreen() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const [selectedLang, setSelectedLang] = useState<string | null>(null);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);

  useEffect(() => {
    // Sync local state with global state on mount
    if (language) setSelectedLang(language);
  }, [language]);

  const handleLanguageSelect = (lang: string) => {
    setSelectedLang(lang);
    setLanguage(lang as any); // Update global app language immediately

    if (isVoiceEnabled) {
        // Voice Narration
        let speechText = "English Selected";
        let speechLang = "en";

        switch(lang) {
            case 'ta': speechText = "தமிழ் தேர்ந்தெடுக்கப்பட்டது"; speechLang = "ta"; break;
            case 'hi': speechText = "हिंदी चयनित"; speechLang = "hi"; break;
            case 'te': speechText = "తెలుగు ఎంపిక చేయబడింది"; speechLang = "te"; break;
        }

        Speech.stop();
        Speech.speak(speechText, { language: speechLang });
    }
  };

  const handleContinue = () => {
    if (selectedLang) {
       router.push('/login');
    }
  };

  const toggleVoice = () => {
      setIsVoiceEnabled(!isVoiceEnabled);
      if (isVoiceEnabled) Speech.stop();
  };

  return (
    <View style={styles.container}>
      {/* Abstract Modern Header */}
      {/* Header */}
      <View style={styles.header}>
        {/* Left Side: Icon + Text */}
        <View style={styles.headerContent}>
            <View style={styles.headerIconWrapper}>
                <MaterialCommunityIcons name="translate" size={28} color={setTheme.primary} />
            </View>
            <View style={styles.headerTextWrapper}>
                <Text style={styles.headerTitle}>{t('chooseTxt')}</Text>
                <Text style={styles.headerSubtitle}>{t('subtitle')}</Text>
            </View>
        </View>
        
        {/* Right Side: Toggle */}
        <TouchableOpacity onPress={toggleVoice} style={[styles.voiceToggle, isVoiceEnabled ? styles.voiceEnabled : styles.voiceDisabled]}>
            <Ionicons name={isVoiceEnabled ? "volume-high" : "volume-mute"} size={22} color={isVoiceEnabled ? '#fff' : setTheme.textLight} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
             <LanguageCard 
                code="en"
                label="English" 
                nativeLabel="English"
                icon="leaf-maple" 
                selected={selectedLang === 'en'}
                onPress={() => handleLanguageSelect('en')}
                delay={100}
             />
             <LanguageCard 
                code="ta"
                label="Tamil" 
                nativeLabel="தமிழ்" 
                icon="flower-pollen" 
                selected={selectedLang === 'ta'}
                onPress={() => handleLanguageSelect('ta')}
                delay={200}
             />
             <LanguageCard 
                code="hi"
                label="Hindi" 
                nativeLabel="हिन्दी"
                icon="flower-tulip" 
                selected={selectedLang === 'hi'}
                onPress={() => handleLanguageSelect('hi')} 
                delay={300}
             />
             <LanguageCard 
                code="te"
                label="Telugu" 
                nativeLabel="తెలుగు"
                icon="sprout"
                selected={selectedLang === 'te'}
                onPress={() => handleLanguageSelect('te')} 
                delay={400}
             />
        </View>
      </ScrollView>

      {/* Floating Modern Button (Reverted to Green) */}
      {selectedLang && (
          <Animated.View entering={FadeInDown.springify()} style={styles.footerContainer}>
            <TouchableOpacity onPress={handleContinue} activeOpacity={0.8} style={styles.fullWidthBtn}>
                <LinearGradient
                    colors={['#16a34a', '#15803d']} // Vibrant Green Gradient
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.continueButton}
                >
                    <Text style={styles.continueText}>{t('confirm')}</Text>
                    <View style={styles.btnIconBg}>
                        <Ionicons name="arrow-forward" size={20} color="#16a34a" />
                    </View>
                </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
      )}
    </View>
  );
}

const LanguageCard = ({ label, nativeLabel, icon, selected, onPress, delay }: any) => {
    // Animation for Scale
    const scaleStyle = useAnimatedStyle(() => ({
        transform: [{ scale: withSpring(selected ? 1.02 : 1) }],
    }));

    // Animation for Border/Glow
    return (
        <Animated.View entering={FadeInDown.delay(delay).springify()} style={[styles.cardWrapper, scaleStyle]}>
            <TouchableOpacity 
                style={[styles.card, selected ? styles.cardSelected : styles.cardUnselected]} 
                onPress={onPress}
                activeOpacity={0.9}
            >
                {/* Watermark Icon */}
                <MaterialCommunityIcons name={icon} size={80} color={selected ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.03)'} style={styles.watermark} />

                {/* Left Indicator */}
                <View style={[styles.indicator, selected ? styles.indicatorSelected : styles.indicatorUnselected]}>
                    <MaterialCommunityIcons name={selected ? "check-bold" : "circle-outline"} size={20} color={selected ? setTheme.primary : setTheme.textLight} />
                </View>

                {/* Text Content */}
                <View style={styles.cardContent}>
                    <Text style={[styles.nativeLabel, selected ? styles.textSelected : styles.textUnselected]}>{nativeLabel}</Text>
                    <Text style={[styles.englishLabel, selected ? styles.textSelectedDim : styles.textUnselectedDim]}>{label}</Text>
                </View>

                {/* Audio Icon */}
                 <View style={[styles.audioBtn, selected && styles.audioBtnSelected]}>
                    <Ionicons name="volume-medium" size={18} color={selected ? '#fff' : setTheme.textLight} />
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: setTheme.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
    width: '100%',
  },
  headerContent: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 10,
  },
  headerIconWrapper: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: setTheme.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
  },
  headerTextWrapper: {
      flex: 1, // Crucial for wrapping
  },
  headerTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: setTheme.text,
  },
  headerSubtitle: {
      fontSize: 13,
      color: setTheme.textLight,
      marginTop: 2,
  },
  voiceToggle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
  },
  voiceEnabled: {
      backgroundColor: setTheme.primary,
      borderColor: setTheme.primary,
      shadowColor: setTheme.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
  },
  voiceDisabled: {
      backgroundColor: '#f1f5f9',
      borderColor: '#e2e8f0',
  },
  scrollContent: {
      paddingHorizontal: 24,
      paddingBottom: 120, // Space for footer
      paddingTop: 10,
  },
  grid: {
      gap: 12,
  },
  cardWrapper: {
      width: '100%',
  },
  card: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 18,
      paddingHorizontal: 20,
      borderRadius: 18,
      borderWidth: 1,
      overflow: 'hidden',
      height: 90, // Responsive fixed height
      width: '100%', // Full width
  },
  cardUnselected: {
      backgroundColor: setTheme.cardBg,
      borderColor: '#e2e8f0', 
      shadowColor: '#64748b',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 10,
      elevation: 2,
  },
  cardSelected: {
      backgroundColor: setTheme.primary,
      borderColor: setTheme.primary,
      shadowColor: setTheme.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 12,
      elevation: 8,
  },
  watermark: {
      position: 'absolute',
      right: -10,
      bottom: -10,
      transform: [{ rotate: '-15deg' }],
  },
  indicator: {
      width: 30,
      height: 30,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 16,
  },
  indicatorUnselected: {
      backgroundColor: '#f1f5f9',
  },
  indicatorSelected: {
      backgroundColor: '#ffffff',
  },
  cardContent: {
      flex: 1,
      justifyContent: 'center',
  },
  nativeLabel: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 3,
  },
  englishLabel: {
      fontSize: 12,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
  },
  textUnselected: {
      color: setTheme.text,
  },
  textUnselectedDim: {
      color: setTheme.textLight,
  },
  textSelected: {
      color: '#ffffff',
  },
  textSelectedDim: {
      color: 'rgba(255,255,255,0.7)',
  },
  audioBtn: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: '#f8fafc',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10,
  },
  audioBtnSelected: {
      backgroundColor: 'rgba(255,255,255,0.2)',
  },
  footerContainer: {
      position: 'absolute',
      bottom: 30,
      left: 0,
      right: 0,
      paddingHorizontal: 24,
      alignItems: 'center',
  },
  fullWidthBtn: {
      width: '100%',
      maxWidth: 400, // Max width for tablet/desktop
  },
  continueButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 16,
      borderRadius: 30,
      shadowColor: '#16a34a',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 15,
      elevation: 10,
      gap: 12,
      width: '100%',
  },
  continueText: {
      color: '#fff',
      fontSize: 17,
      fontWeight: '700',
      letterSpacing: 0.5,
  },
  btnIconBg: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: '#fff',
      alignItems: 'center',
      justifyContent: 'center',
  },
});

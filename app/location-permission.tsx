import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Animated, {
    FadeInDown,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming
} from 'react-native-reanimated';
import { useLanguage } from '../context/LanguageContext';

const { width, height } = Dimensions.get('window');

const THEME = {
    primary: '#166534',
    primaryDark: '#14532d',
    yellow: '#facc15',
    yellowDark: '#ca8a04',
    white: '#ffffff',
    text: '#1e293b',
    textLight: '#64748b',
    accent: '#22c55e',
};

export default function LocationPermissionScreen() {
    const router = useRouter();
    const { t, language } = useLanguage();
    const [loading, setLoading] = useState(false);
    
    const pulseValue = useSharedValue(1);

    useEffect(() => {
        pulseValue.value = withRepeat(
            withSequence(
                withTiming(1.2, { duration: 1500 }),
                withTiming(1, { duration: 1500 })
            ),
            -1,
            true
        );

        // Voice Narration
        Speech.stop();
        Speech.speak(`${t('locationTitle')}. ${t('locationSubtitle')}`, { 
            language: language === 'en' ? 'en' : language,
            pitch: 1.0,
            rate: 0.9 
        });
    }, []);

    const animatedPulse = useAnimatedStyle(() => {
        return {
            transform: [{ scale: pulseValue.value }],
            opacity: 0.8 - (pulseValue.value - 1) * 4,
        };
    });

    const requestPermission = async () => {
        try {
            setLoading(true);
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                router.replace('/role-selection');
            } else {
                Alert.alert(
                    "Permission Required",
                    "We need location access to provide localized agricultural data. You can skip for now features might be limited.",
                    [
                        { text: "Try Again", onPress: () => requestPermission() },
                        { text: "Skip", onPress: () => router.replace('/role-selection'), style: 'cancel' }
                    ]
                );
            }
        } catch (error) {
            console.error(error);
            router.replace('/role-selection');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            <LinearGradient
                colors={[THEME.primary, THEME.primaryDark]}
                style={styles.background}
            />

            <View style={styles.content}>
                <Animated.View 
                    entering={FadeInUp.delay(200).duration(800)}
                    style={styles.illustrationContainer}
                >
                    <Animated.View style={[styles.pulseCircle, animatedPulse]} />
                    <View style={styles.mapCircle}>
                        <MaterialCommunityIcons name="map-marker-radius" size={width * 0.15} color={THEME.white} />
                    </View>
                </Animated.View>

                <Animated.View 
                    entering={FadeInDown.delay(400).duration(800)}
                    style={styles.textContainer}
                >
                    <Text style={styles.title}>{t('locationTitle')}</Text>
                    <Text style={styles.subtitle}>{t('locationSubtitle')}</Text>
                </Animated.View>
            </View>

            <View style={styles.footer}>
                <Animated.View entering={FadeInDown.delay(600).duration(800)}>
                    <TouchableOpacity
                        onPress={requestPermission}
                        disabled={loading}
                        activeOpacity={0.8}
                        style={styles.primaryBtnWrapper}
                    >
                        <LinearGradient
                            colors={[THEME.yellow, THEME.yellowDark]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.primaryBtn}
                        >
                            {loading ? (
                                <ActivityIndicator color={THEME.primary} />
                            ) : (
                                <>
                                    <Text style={styles.primaryBtnText}>{t('allowLocation')}</Text>
                                    <View style={styles.btnIconBg}>
                                        <Ionicons name="location" size={18} color={THEME.yellowDark} />
                                    </View>
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(800).duration(800)}>
                    <TouchableOpacity
                        onPress={() => router.replace('/role-selection')}
                        style={styles.skipBtn}
                    >
                        <Text style={styles.skipBtnText}>{t('skipLocation')}</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#166534',
    },
    background: {
        ...StyleSheet.absoluteFillObject,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 30,
    },
    illustrationContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 50,
    },
    mapCircle: {
        width: width * 0.35,
        height: width * 0.35,
        borderRadius: width * 0.175,
        backgroundColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
        zIndex: 2,
    },
    pulseCircle: {
        position: 'absolute',
        width: width * 0.5,
        height: width * 0.5,
        borderRadius: width * 0.25,
        backgroundColor: 'rgba(255,255,255,0.3)',
        zIndex: 1,
    },
    textContainer: {
        alignItems: 'center',
    },
    title: {
        fontSize: width * 0.08,
        fontWeight: '900',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 15,
    },
    subtitle: {
        fontSize: width * 0.045,
        color: '#dcfce7',
        textAlign: 'center',
        lineHeight: 24,
        opacity: 0.9,
    },
    footer: {
        paddingHorizontal: 30,
        paddingBottom: height * 0.06,
    },
    primaryBtnWrapper: {
        width: '100%',
        marginBottom: 15,
    },
    primaryBtn: {
        flexDirection: 'row',
        paddingVertical: 18,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
    primaryBtnText: {
        fontSize: 18,
        fontWeight: '900',
        color: '#14532d',
    },
    btnIconBg: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.9)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    skipBtn: {
        paddingVertical: 12,
        alignItems: 'center',
    },
    skipBtnText: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 16,
        fontWeight: '600',
    },
});

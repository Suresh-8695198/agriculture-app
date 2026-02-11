import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    ScrollView,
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
    withSpring,
    withTiming
} from 'react-native-reanimated';
import { useLanguage } from '../context/LanguageContext';

const { width, height } = Dimensions.get('window');

// Dynamically get the host IP from Expo Constants
const debuggerHost = Constants.expoConfig?.hostUri;
const localhost = debuggerHost ? debuggerHost.split(':').shift() : 'localhost';
const API_URL = `http://${localhost}:8000/api/auth`;

const THEME = {
    primary: '#166534',
    primaryDark: '#14532d',
    yellow: '#facc15',
    yellowDark: '#ca8a04',
    white: '#ffffff',
    text: '#1e293b',
    textLight: '#64748b',
    farmer: '#16a34a',
    supplier: '#ca8a04',
    consumer: '#2563eb',
};

export default function RoleSelectionScreen() {
    const router = useRouter();
    const { t, language } = useLanguage();
    const [loading, setLoading] = useState(false);
    const [selectedRole, setSelectedRole] = useState<string | null>(null);

    const roles = [
        {
            id: 'farmer',
            title: t('farmer'),
            subtitle: t('farmerSub'),
            icon: 'account-cowboy-hat',
            color: THEME.farmer,
            bg: '#f0fdf4'
        },
        {
            id: 'supplier',
            title: t('supplier'),
            subtitle: t('supplierSub'),
            icon: 'storefront',
            color: THEME.supplier,
            bg: '#fefce8'
        },
        {
            id: 'consumer',
            title: t('consumer'),
            subtitle: t('consumerSub'),
            icon: 'cart-variant',
            color: THEME.consumer,
            bg: '#eff6ff'
        }
    ];

    const handleSelectRole = (roleId: string, title: string, subtitle: string) => {
        setSelectedRole(roleId);
        
        // Voice Narration
        Speech.stop();
        Speech.speak(`${title}. ${subtitle}`, { 
            language: language === 'en' ? 'en' : language,
            pitch: 1.0,
            rate: 0.9 
        });
    };

    const handleRoleUpdate = async () => {
        if (!selectedRole) {
            Alert.alert("Required", "Please select your role to continue.");
            return;
        }

        try {
            setLoading(true);
            const token = await AsyncStorage.getItem('userToken');
            
            const response = await fetch(`${API_URL}/update-role/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ role: selectedRole })
            });

            const data = await response.json();

            if (response.ok) {
                const userData = await AsyncStorage.getItem('userData');
                if (userData) {
                    const parsed = JSON.parse(userData);
                    parsed.role = selectedRole;
                    await AsyncStorage.setItem('userData', JSON.stringify(parsed));
                }

                router.replace('/(tabs)');
            } else {
                Alert.alert("Update Failed", data.error || "Could not update role.");
            }
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Network connection failed.");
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

            <ScrollView 
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
            >
                <Animated.View 
                    entering={FadeInUp.delay(200).duration(800)}
                    style={styles.header}
                >
                    <View style={styles.logoBadge}>
                        <MaterialCommunityIcons name="account-group" size={width * 0.08} color="#fff" />
                    </View>
                    <Text style={styles.title} adjustsFontSizeToFit numberOfLines={2}>
                        {t('roleTitle')}
                    </Text>
                    <Text style={styles.subtitle}>
                        {t('roleSubtitle')}
                    </Text>
                </Animated.View>

                <View style={styles.rolesContainer}>
                    {roles.map((role, index) => (
                        <RoleCard 
                            key={role.id}
                            role={role}
                            index={index}
                            isSelected={selectedRole === role.id}
                            onPress={() => handleSelectRole(role.id, role.title, role.subtitle)}
                        />
                    ))}
                </View>
                
                {/* Spacer to push content above the floating-style button if scroll needed */}
                <View style={{ height: 120 }} />
            </ScrollView>

            <Animated.View 
                entering={FadeInDown.delay(800).duration(600)}
                style={styles.footer}
            >
                <TouchableOpacity
                    onPress={handleRoleUpdate}
                    disabled={loading || !selectedRole}
                    activeOpacity={0.8}
                    style={styles.buttonWrapper}
                >
                    <LinearGradient
                        colors={selectedRole ? [THEME.yellow, THEME.yellowDark] : ['#94a3b8', '#64748b']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.continueBtn}
                    >
                        {loading ? (
                            <ActivityIndicator color={THEME.primary} />
                        ) : (
                            <View style={styles.btnContent}>
                                <Text style={[
                                    styles.continueText,
                                    { color: selectedRole ? THEME.primaryDark : '#fff' }
                                ]}>
                                    {t('getStarted')}
                                </Text>
                                {selectedRole && (
                                    <View style={styles.btnIconBg}>
                                        <Ionicons name="arrow-forward" size={18} color={THEME.yellowDark} />
                                    </View>
                                )}
                            </View>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </Animated.View>
        </View>
    );
}

const RoleCard = ({ role, index, isSelected, onPress }: any) => {
    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: withSpring(isSelected ? 1.02 : 1) }],
            borderWidth: isSelected ? 3 : 2,
            borderColor: isSelected ? withTiming(role.color) : withTiming('transparent'),
            backgroundColor: isSelected ? withTiming(role.bg) : withTiming('#ffffff'),
        };
    });

    return (
        <Animated.View 
            entering={FadeInDown.delay(400 + index * 100).duration(600)}
            style={styles.cardWrapper}
        >
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={onPress}
            >
                <Animated.View style={[styles.roleCard, animatedStyle]}>
                    <View style={[styles.iconContainer, { backgroundColor: isSelected ? '#fff' : role.bg }]}>
                        <MaterialCommunityIcons name={role.icon} size={width * 0.095} color={role.color} />
                    </View>
                    <View style={styles.roleInfo}>
                        <Text style={[
                            styles.roleTitle, 
                            { color: isSelected ? role.color : THEME.text }
                        ]} adjustsFontSizeToFit numberOfLines={1}>
                            {role.title}
                        </Text>
                        <Text style={styles.roleSubtitle} numberOfLines={2}>
                            {role.subtitle}
                        </Text>
                    </View>
                    <View style={styles.checkIconWrapper}>
                        {isSelected ? (
                            <Animated.View entering={FadeInDown}>
                                <Ionicons name="checkmark-circle" size={26} color={role.color} />
                            </Animated.View>
                        ) : (
                            <View style={[styles.unselectedCircle, { borderColor: '#e2e8f0' }]} />
                        )}
                    </View>
                </Animated.View>
            </TouchableOpacity>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#166534',
    },
    background: {
        ...StyleSheet.absoluteFillObject,
    },
    scrollContainer: {
        flexGrow: 1,
        paddingHorizontal: width * 0.06,
        paddingTop: height * 0.08,
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        marginBottom: height * 0.04,
    },
    logoBadge: {
        width: width * 0.18,
        height: width * 0.18,
        borderRadius: width * 0.09,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: width * 0.08,
        fontWeight: '900',
        color: '#fff',
        textAlign: 'center',
        letterSpacing: -0.5,
        width: '100%',
    },
    subtitle: {
        fontSize: width * 0.04,
        color: '#dcfce7',
        textAlign: 'center',
        marginTop: 10,
        opacity: 0.9,
        lineHeight: width * 0.055,
        paddingHorizontal: 10,
    },
    rolesContainer: {
        gap: 12,
    },
    cardWrapper: {
        width: '100%',
    },
    roleCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: width * 0.045,
        borderRadius: 22,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        minHeight: 115, // Ensure enough height for Tamil text
    },
    iconContainer: {
        width: width * 0.14,
        height: width * 0.14,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    roleInfo: {
        flex: 1,
        marginHorizontal: 12,
    },
    roleTitle: {
        fontSize: width * 0.052,
        fontWeight: '900',
    },
    roleSubtitle: {
        fontSize: width * 0.032,
        color: '#64748b',
        marginTop: 4,
        lineHeight: width * 0.045,
    },
    checkIconWrapper: {
        width: 26,
        justifyContent: 'center',
        alignItems: 'center',
    },
    unselectedCircle: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: width * 0.06,
        paddingBottom: height * 0.04,
        backgroundColor: 'transparent',
    },
    buttonWrapper: {
        width: '100%',
    },
    continueBtn: {
        paddingVertical: 18,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 8,
    },
    btnContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    continueText: {
        fontSize: width * 0.045,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    btnIconBg: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: 'rgba(255,255,255,0.8)',
        alignItems: 'center',
        justifyContent: 'center',
    },
});

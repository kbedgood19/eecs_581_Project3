
// File: app/screens/ForgotPasswordScreen.js
// Purpose: Allow users to request a password reset through Supabase.

import * as Linking from 'expo-linking';
import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    Alert,
    ScrollView,
    ActivityIndicator
} from 'react-native';

import { supabase } from '../database/supabase';
import { useAppTheme } from '../styles/theme';
import CustomButton from '../components/CustomButton';

export default function ForgotPasswordScreen({ navigation }) {
    const { theme } = useAppTheme();
    const styles = createStyles(theme);
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleResetPassword = async () => {
        if (!email.trim()) {
            Alert.alert('Missing Information', 'Please enter your email address.');
            return;
        }

        setLoading(true);

        try {
            console.log('Password reset redirect:', Linking.createURL('reset-password'));
            const { error } = await supabase.auth.resetPasswordForEmail(
                email.trim(),
                {
                    redirectTo: Linking.createURL('reset-password')
                }
            );

            if (error) {
                Alert.alert('Error', error.message);
                return;
            }

            Alert.alert(
                'Check Your Email',
                'If an account exists for this email, a password reset link has been sent.',
                [
                    {
                        text: 'OK',
                        onPress: () => navigation.goBack()
                    }
                ]
            );

        } catch (error) {
            Alert.alert('Error', 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={styles.header}>Forgot Password</Text>

            <Text style={styles.description}>
                Enter your email address to request a password reset link.
            </Text>

            <Text style={styles.label}>Email</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={theme.colors.secondaryText}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
            />

            {loading ? (
                <ActivityIndicator size="large" color={theme.colors.primary}/>
            ) : (
                <View style={styles.buttonGroup}>
                    <CustomButton
                        title="Send Reset Link"
                        onPress={handleResetPassword}
                    />
                    <View style={{ height: 10 }} />
                    <CustomButton
                        title="Back to Login"
                        onPress={() => navigation.goBack()}
                    />
                </View>
            )}
        </ScrollView>
    );
}

const createStyles = (theme) => StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background
    },
    scrollContent: {
        padding: theme.spacing.lg,
        paddingBottom: 40
    },
    header: {
        fontSize: theme.typography.title,
        fontWeight: 'bold',
        marginBottom: theme.spacing.md,
        color: theme.colors.text,
        textAlign: 'center',
        marginTop: 20
    },
    description: {
        fontSize: 14,
        color: theme.colors.secondaryText,
        textAlign: 'center',
        marginBottom: theme.spacing.lg
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.text,
        marginBottom: 6,
        marginLeft: 4
    },
    input: {
        width: '100%',
        padding: theme.spacing.md,
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: theme.radius.md,
        marginBottom: theme.spacing.lg,
        color: theme.colors.text,
        backgroundColor: theme.colors.surface
    },
    buttonGroup: {
        marginTop: 10
    }
});

// File: app/screens/ForgotPasswordScreen.js
// Purpose: Screen where users request an email to reset their password.
// Authors: Kaitlyn Bedgood, Lauren Lee
// External Sources: Gemini (Code Template)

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

import { supabase } from '../database/supabase'; // Used to send the reset email
import { useTheme } from '../styles/ThemeContext'; // Global theme
import CustomButton from '../components/CustomButton';

export default function ForgotPasswordScreen({ navigation }) {
    const { theme } = useTheme(); // Current theme
    const styles = createStyles(theme); // Build styles with the current theme
    
    const [email, setEmail] = useState(''); // Email typed by the user
    const [loading, setLoading] = useState(false); // True while the request is being sent

    // Send a password reset code to the user's email
    const handleResetPassword = async () => {
    const trimmedEmail = email.trim(); // Remove extra spaces

    if (!trimmedEmail) { // Email is required
        Alert.alert('Missing Information', 'Please enter your email address.');
        return;
    }

    setLoading(true); // Show the loading spinner

    try {
        const { error } = await supabase.auth.resetPasswordForEmail( // Ask Supabase to send the reset code
            trimmedEmail
        );

        if (error) { // Show the error from Supabase
            Alert.alert('Error', error.message);
            return;
        }

        // Tell the user to check their email, then go to the reset screen
        Alert.alert(
            'Check Your Email',
            'If an account exists for this email, a password reset code has been sent.',
            [
                {
                    text: 'OK',
                    onPress: () => navigation.navigate( // Pass the email to ResetPassword
                        'ResetPassword',
                        { email: trimmedEmail }
                    )
                }
            ]
        );

    } catch (error) { // Unexpected error
        Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
        setLoading(false); // Hide the spinner
    }
};

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
        >   
            
            {/* Title and instructions */}
            <Text style={styles.header}>Forgot Password</Text>

            <Text style={styles.description}>
                Enter your email address to request a password reset code.
            </Text>

            {/* Email input */}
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

            {/* Spinner while loading, buttons otherwise */}
            {loading ? (
                <ActivityIndicator size="large" color={theme.colors.primary} />
            ) : (
                <View style={styles.buttonGroup}>
                    <CustomButton
                        title="Send Reset Code"
                        onPress={handleResetPassword}
                    />
                    {/* Space between buttons */}
                    <View style={{ height: 10 }} />
                    <CustomButton
                        title="Back to Login"
                        onPress={() => navigation.goBack()} // Go back to the login screen
                    />
                </View>
            )}
        </ScrollView>
    );
}

// Styles are built with the theme so the screen updates when it changes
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
    // Email text box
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
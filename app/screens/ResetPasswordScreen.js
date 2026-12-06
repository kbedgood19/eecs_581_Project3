// File: app/screens/ResetPasswordScreen.js
// Purpose: Screen where users set a new password using the reset code sent to their email.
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

import { supabase } from '../database/supabase'; // Used to verify the code and update the password

import { useTheme } from '../styles/ThemeContext'; // Global theme
import CustomButton from '../components/CustomButton'; // Reusable button


export default function ResetPasswordScreen({ route, navigation, setIsPasswordRecovery }) {

    const { theme } = useTheme(); // Current theme
    const styles = createStyles(theme); // Build styles with the current theme

    const [password, setPassword] = useState(''); // New password
    const [confirmPassword, setConfirmPassword] = useState(''); // New password typed again
    const [loading, setLoading] = useState(false); // True while a request is running
    const [email, setEmail] = useState(route?.params?.email || ''); // Email sent from ForgotPassword, or empty
    const [code, setCode] = useState(''); // Reset code from the email
    // Codes can only be used once, so if the code worked but the password update failed,
    // this lets the user try the password again without checking the code again
    const [isCodeVerified, setIsCodeVerified] = useState(false);



    // Check the reset code, then save the new password
    const handleUpdatePassword = async () => {
    if (!email.trim() || !code.trim() || !password || !confirmPassword) { // All fields are required
        Alert.alert('Missing Information', 'Please fill in all fields.');
        return;
    }

    if (password.length < 6) { // Minimum password length
        Alert.alert('Invalid Password', 'Password must be at least 6 characters.');
        return;
    }

    if (password !== confirmPassword) { // Both passwords must match
        Alert.alert('Password Mismatch', 'Passwords do not match.');
        return;
    }

    setLoading(true); // Show the loading spinner

    try {
        // Verify the reset code if it has not already been verified.
        if (!isCodeVerified) {
            setIsPasswordRecovery(true); // Keep this screen open while recovering the password

            const { error: verifyError } = await supabase.auth.verifyOtp({
                email: email.trim(),
                token: code.trim(),
                type: 'recovery'
            });

            if (verifyError) { // Wrong or expired code
                setIsPasswordRecovery(false);
                Alert.alert('Error', verifyError.message);
                return;
            }

            setIsCodeVerified(true); // Code worked, do not check it again
        }

        // Update the user's password.
        const { error } = await supabase.auth.updateUser({
            password: password
        });

        if (error) { // For example, using the same old password
            Alert.alert('Error', error.message);
            return;
        }

        // Sign out of the temporary recovery session.
        const { error: signOutError } = await supabase.auth.signOut();

        if (signOutError) {
            Alert.alert(
                'Password Updated',
                'Your password was changed, but signing out failed. Please use Back to Login to try again.'
            );
            return;
        }

        // Reset everything after a successful change
        setIsPasswordRecovery(false);
        setIsCodeVerified(false);

        setCode('');
        setPassword('');
        setConfirmPassword('');

        Alert.alert(
            'Success',
            'Your password has been updated! Please log in with your new password.',
            [
                {
                    text: 'OK',
                    onPress: () => navigation.popToTop() // Go back to the login screen
                }
            ]
        );

    } catch (error) {
        Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
        setLoading(false);
    }
};

    // Go back to login safely
    // If the code was already verified, sign out first so the user does not end up on Home without finishing the reset
    const handleBackToLogin = async () => {
    setLoading(true); // Show the loading spinner

    try {
        if (isCodeVerified) { // End the temporary recovery session
            const { error } = await supabase.auth.signOut();

            if (error) {
                Alert.alert('Error', error.message);
                return;
            }
        }

        setIsPasswordRecovery(false);
        setIsCodeVerified(false);

        navigation.popToTop(); // Go back to the login screen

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

            {/* Title and instructions */}
            <Text style={styles.header}>Reset Password</Text>

            <Text style={styles.description}>
                Enter the reset code from your email and your new password.
            </Text>
            {/* Email input, locked after the code is verified */}
            <Text style={styles.label}>Email</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={theme.colors.secondaryText}
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                editable={!isCodeVerified}
            />

            {/* Reset code input, locked after the code is verified */}
            <Text style={styles.label}>Reset Code</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter reset code"
                placeholderTextColor={theme.colors.secondaryText}
                keyboardType="number-pad"
                autoCapitalize="none"
                value={code}
                onChangeText={setCode}
                editable={!isCodeVerified}
            />

            {/* New password inputs */}
            <Text style={styles.label}>New Password</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter new password"
                placeholderTextColor={theme.colors.secondaryText}
                secureTextEntry
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
            />

            <Text style={styles.label}>Confirm New Password</Text>
            <TextInput
                style={styles.input}
                placeholder="Confirm new password"
                placeholderTextColor={theme.colors.secondaryText}
                secureTextEntry
                autoCapitalize="none"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
            />

            {/* Spinner while loading, buttons otherwise */}
            {loading ? (
                <ActivityIndicator size="large" color={theme.colors.primary} />
            ) : (
                <View style={styles.buttonGroup}>
                    <CustomButton
                        title="Update Password"
                        onPress={handleUpdatePassword}
                    />
                    <View style={{ height: 10 }} />
                    <CustomButton
                        title="Back to Login"
                        onPress={handleBackToLogin}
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
    // Text boxes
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
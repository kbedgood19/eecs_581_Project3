// File: app/screens/SignUpScreen.js
// Purpose: Screen where new users create an account.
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

import { supabase } from '../database/supabase'; // Used to create the account

import { useTheme } from '../styles/ThemeContext'; // Global theme
import CustomButton from '../components/CustomButton'; // Reusable button

export default function SignUpScreen({ navigation }) {
    
    const { theme } = useTheme(); // Current theme
    const styles = createStyles(theme); // Build styles with the current theme
    
    const [email, setEmail] = useState(''); // Email typed by the user
    const [password, setPassword] = useState(''); // Password typed by the user
    const [confirmPassword, setConfirmPassword] = useState(''); // Password typed again
    const [loading, setLoading] = useState(false); // True while creating the account

    // Create a new account with email and password
    const handleSignUp = async () => {
        if (!email.trim() || !password || !confirmPassword) { // All fields are required
            Alert.alert('Missing Information', 'Please fill out all fields.');
            return;
        }

        if (password !== confirmPassword) { // Both passwords must match
            Alert.alert('Error', 'Passwords do not match.');
            return;
        }

        if (password.length < 6) { // Minimum password length
            Alert.alert('Error', 'Password must be at least 6 characters.');
            return;
        }

        setLoading(true); // Show the loading spinner

        try {
            const { data, error } = await supabase.auth.signUp({ // Ask Supabase to create the account
                email: email.trim(),
                password: password
            });

            if (error) { // For example, the email is already used
                Alert.alert('Sign Up Failed', error.message);
                return;
            }

            if (data.session) { // Account is ready to use
                Alert.alert('Success', 'Your account was created!');
            } else { // User has to confirm their email first
                Alert.alert(
                    'Check Your Email',
                    'Please verify your email address before logging in.'
                );
            }

            navigation.goBack(); // Go back to the login screen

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
        >

            {/* Title */}
            <Text style={styles.header}>Create Account</Text>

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

            {/* Password inputs */}
            <Text style={styles.label}>Password</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter a password"
                placeholderTextColor={theme.colors.secondaryText}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />

            <Text style={styles.label}>Confirm Password</Text>
            <TextInput
                style={styles.input}
                placeholder="Confirm your password"
                placeholderTextColor={theme.colors.secondaryText}
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
            />

            {/* Spinner while loading, buttons otherwise */}
            {loading ? (
                <ActivityIndicator size="large" color={theme.colors.primary} />
            ) : (
                <View style={styles.buttonGroup}>
                    <CustomButton
                        title="Create Account"
                        onPress={handleSignUp}
                    />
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
        marginBottom: theme.spacing.lg,
        color: theme.colors.text,
        textAlign: 'center',
        marginTop: 20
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
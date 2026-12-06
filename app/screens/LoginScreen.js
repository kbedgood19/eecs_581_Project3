// File: app/screens/LoginScreen.js
// Purpose: Login screen where users sign in with their email and password.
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

import { supabase } from '../database/supabase'; // Used to sign in

import { useTheme } from '../styles/ThemeContext'; // Global theme
import CustomButton from '../components/CustomButton'; // Reusable button

export default function LoginScreen({ navigation }) {

    const { theme } = useTheme(); // Current theme
    const styles = createStyles(theme); // Build styles with the current theme

    const [email, setEmail] = useState(''); // Email typed by the user
    const [password, setPassword] = useState(''); // Password typed by the user
    const [loading, setLoading] = useState(false); // True while signing in

    // Sign the user in with email and password
    const handleLogin = async () => {
        if (!email.trim() || !password) { // Both fields are required
            Alert.alert('Missing Information', 'Please enter your email and password.');
            return;
        }

        setLoading(true); // Show the loading spinner

        try {
            const { error } = await supabase.auth.signInWithPassword({ // Ask Supabase to sign in
                email: email.trim(),
                password: password
            });

            if (error) { // Wrong email or password
                Alert.alert('Login Failed', error.message);
                return;
            }

            // App.js will automatically show Home after login.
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

            {/* Title */}
            <Text style={styles.header}>Login</Text>

            {/* Email input */}
            <Text style={styles.label}>Email</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={theme.colors.secondaryText}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
            />

            {/* Password input */}
            <Text style={styles.label}>Password</Text>
            <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor={theme.colors.secondaryText}
                secureTextEntry // Hide the password
                value={password}
                onChangeText={setPassword}
            />

            {/* Spinner while loading, buttons otherwise */}
            {loading ? (
                <ActivityIndicator size="large" color={theme.colors.primary}/>
            ) : (
                <View style={styles.buttonGroup}>
                    <CustomButton title="Login" onPress={handleLogin} />
                    <View style={{ height: 10 }} />

                    <CustomButton
                        title="Create Account"
                        onPress={() => navigation.navigate('SignUp')} // Go to the sign up screen
                    />
                    <View style={{ height: 10 }} />

                    <CustomButton
                        title="Forgot Password?"
                        onPress={() => navigation.navigate('ForgotPassword')} // Go to the forgot password screen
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
    // Email and password text boxes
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
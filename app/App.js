
// File: app/App.js
// Purpose: Main entry point that initializes the database, manages authentication, and registers application screen routes.
// Authors: Kaitlyn Bedgood, Marie Biernacki, Jaydine Stiles
// External Sources: Gemini (Code Template)

import { useEffect, useState } from 'react';
import * as Linking from 'expo-linking';
import { View, Text, ActivityIndicator } from 'react-native';
import { createTables } from './database/schema';
import { getDatabase } from './database/database';
import { supabase } from './database/supabase';

import {
    getMediaCatalog as getSupabaseMediaCatalog
} from './database/supabaseController';

import {
    countMediaRecords,
    countFeedbackRecords
} from './database/controller';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Import screen components.
import HomeScreen from './screens/HomeScreen';
import CollectionScreen from './screens/CollectionScreen';
import AddMediaScreen from './screens/AddMediaScreen';
import EditMediaScreen from './screens/EditMediaScreen';
import LoginScreen from './screens/LoginScreen';
import SignUpScreen from './screens/SignUpScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import ResetPasswordScreen from './screens/ResetPasswordScreen';

const Stack = createNativeStackNavigator();

// Initializes the database, authentication, and application navigation.
export default function App() {
    const [databaseReady, setDatabaseReady] = useState(false);
    const [databaseError, setDatabaseError] = useState(null);
    const [session, setSession] = useState(null);
    const [authReady, setAuthReady] = useState(false);
    const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

    // Initialize the local SQLite database when the application starts.
    useEffect(() => {
        async function initializeDatabase() {
            try {
                await createTables();
                console.log('SQLite database initialized successfully!');

                const mediaCount = await countMediaRecords();
                const feedbackCount = await countFeedbackRecords();

                console.log('MediaItem count:', mediaCount);
                console.log('UserFeedback count:', feedbackCount);

                const db = await getDatabase();
                const savedMedia = await db.getAllAsync(
                    'SELECT * FROM MediaItem;'
                );

                console.log('Saved media items:', savedMedia);

                // Check the Supabase connection and retrieve the user's media.
                const { data, error } = await supabase.auth.getSession();

                if (error) {
                    console.error('Supabase connection test error:', error.message);
                } else {
                    console.log('Supabase client initialized!');
                    console.log('Current session:', data.session ? 'Logged in' : 'Not logged in');

                    if (data.session?.user) {
                        try {
                            const media = await getSupabaseMediaCatalog(data.session.user.id);
                            console.log('Supabase media items:', media);
                        } catch (error) {
                            console.error('Supabase media test failed:', error.message);
                        }
                    }
                }

                setDatabaseReady(true);
            } catch (error) {
                console.error('Database initialization failed:', error);
                setDatabaseError(error.message);
            }
        }

        initializeDatabase();
    }, []);

    // Handle password reset links opened through Expo Go.
    useEffect(() => {
        const handlePasswordResetLink = async (url) => {
            if (!url || !url.includes('reset-password')) {
                return;
            }

            try {
                // Extract authentication tokens from the URL.
                const fragment = url.split('#')[1];

                if (!fragment) {
                    console.log('No recovery tokens found in the link.');
                    return;
                }

                const params = new URLSearchParams(fragment);
                const accessToken = params.get('access_token');
                const refreshToken = params.get('refresh_token');
                const type = params.get('type');

                // Verify that the link contains valid recovery tokens.
                if (type !== 'recovery' || !accessToken || !refreshToken) {
                    console.log('Invalid password recovery link.');
                    return;
                }

                const { error } = await supabase.auth.setSession({
                    access_token: accessToken,
                    refresh_token: refreshToken
                });

                if (error) {
                    console.error('Password recovery error:', error.message);
                    return;
                }

                setIsPasswordRecovery(true);
            } catch (error) {
                console.error('Error handling reset link:', error);
            }
        };

        // Handle links that open the app from a closed state.
        Linking.getInitialURL().then(handlePasswordResetLink);

        // Listen for password reset links while the app is running.
        const subscription = Linking.addEventListener(
            'url',
            ({ url }) => handlePasswordResetLink(url)
        );

        return () => subscription.remove();
    }, []);

    // Check login status and listen for authentication changes.
    useEffect(() => {
        let active = true;

        supabase.auth.getSession().then(({ data, error }) => {
            if (!active) return;

            if (error) {
                console.error('Session check failed:', error.message);
            }

            setSession(data.session);
            setAuthReady(true);
        });

        const { data: { subscription } } =
            supabase.auth.onAuthStateChange((event, newSession) => {
                if (active) {
                    setSession(newSession);
                    setAuthReady(true);

                    if (event === 'PASSWORD_RECOVERY') {
                        setIsPasswordRecovery(true);
                    }

                    if (event === 'SIGNED_OUT') {
                        setIsPasswordRecovery(false);
                    }
                }
            });

        // Clean up the authentication listener when the component unmounts.
        return () => {
            active = false;
            subscription.unsubscribe();
        };
    }, []);

    // Display an error if the database fails to initialize.
    if (databaseError) {
        return (
            <View style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                padding: 20
            }}>
                <Text>Database initialization failed: {databaseError}</Text>
            </View>
        );
    }

    // Wait until the database and authentication are ready.
    if (!databaseReady || !authReady) {
        return (
            <View style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                <ActivityIndicator size="large" />
                <Text>Loading app...</Text>
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator>
                {isPasswordRecovery ? (
                    <Stack.Screen
                        name="ResetPassword"
                        component={ResetPasswordScreen}
                    />
                ) : session ? (
                    <>
                        <Stack.Screen name="Home" component={HomeScreen} />
                        <Stack.Screen name="Collection" component={CollectionScreen} />
                        <Stack.Screen name="AddMedia" component={AddMediaScreen} />
                        <Stack.Screen name="EditMedia" component={EditMediaScreen} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="SignUp" component={SignUpScreen} />
                        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}

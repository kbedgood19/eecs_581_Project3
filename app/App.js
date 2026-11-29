// File: app/App.js
// Purpose: Main entry point that initializes the React Navigation container and registers all screen routes.

// Author: Kaitlyn Bedgood, Marie Biernacki

// External Sources: Gemini (Code Template)

import { useEffect, useState } from 'react';


import { View, Text, ActivityIndicator, Button, Alert } from 'react-native';


import { supabase } from './database/supabase';


import {
    getMediaCatalog as getSupabaseMediaCatalog,
    addMediaItem as addSupabaseMediaItem
} from './database/supabaseController';


import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Import Screen Components
import HomeScreen from './screens/HomeScreen';
import CollectionScreen from './screens/CollectionScreen';
import AddMediaScreen from './screens/AddMediaScreen';
import EditMediaScreen from './screens/EditMediaScreen';
import AccountScreen from './screens/AccountScreen';
import FavoritesScreen from './screens/FavoritesScreen'; // SPRINT 3 - REQUIREMENT 13
import LoginScreen from './screens/LoginScreen';
import SignUpScreen from './screens/SignUpScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import ResetPasswordScreen from './screens/ResetPasswordScreen';

// SPRINT 3 (Marie) - import for applying the selected theme across the app
import { ThemeProvider, useTheme } from './styles/ThemeContext';

const Stack = createNativeStackNavigator();


// --- SPRINT 3 (Marie) - REQUIREMENT 12 ---
// inner navigator component so stack headers can read the active theme from context
function AppNavigator({ isPasswordRecovery, session, setIsPasswordRecovery }) {
    
    // SPRINT 3 (Kaitlyn) - REQUIREMENT 9.3
     
    const { theme } = useTheme();

    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerStyle: { backgroundColor: theme.colors.surface },
                    headerTintColor: theme.colors.text,
                    contentStyle: { backgroundColor: theme.colors.background },
                }}
            >
                {session && !isPasswordRecovery ? (
                    <>
                        <Stack.Screen name="Home" component={HomeScreen} />
                        <Stack.Screen name="Collection" component={CollectionScreen} />
                        <Stack.Screen name="AddMedia" component={AddMediaScreen} />
                        <Stack.Screen name="EditMedia" component={EditMediaScreen} />
                        <Stack.Screen name="Account" component={AccountScreen} />
                        {/* SPRINT 3 - REQUIREMENT 13 */}
                        <Stack.Screen name="Favorites" component={FavoritesScreen} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="SignUp" component={SignUpScreen} />
                        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                        <Stack.Screen
                            name="ResetPassword"
                            options={{
                                headerBackVisible: false,
                                gestureEnabled: false
                            }}
                        >
                            {(props) => (
                                <ResetPasswordScreen
                                    {...props}
                                    setIsPasswordRecovery={setIsPasswordRecovery}
                                />
                            )}
                        </Stack.Screen>
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}


export default function App() {
    const [session, setSession] = useState(null);
    const [authReady, setAuthReady] = useState(false);
    const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  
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

    return () => {
        active = false;
        subscription.unsubscribe();
    };
}, []);

//used to test supabase, don't delete
// const testSupabaseInsert = async () => {
//     try {
//         if (!session?.user) {
//             Alert.alert('Error', 'Please log in first.');
//             return;
//         }

//         const media = await getSupabaseMediaCatalog(session.user.id);

//         console.log('Supabase retrieved media:', media);

//         Alert.alert(
//             'Retrieval Test',
//             `Found ${media.length} media item(s) in Supabase!`
//         );
//     } catch (error) {
//         console.error('Supabase retrieval test failed:', error.message);
//         Alert.alert('Error', error.message);
//     }
// };


    // Wait until authentication is ready.
    if (!authReady) {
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

    // SPRINT 3 (Marie) - FINISHING REQUIREMENT 12
        <ThemeProvider>

            {/* SPRINT 3 (Kaitlyn) - REQUIREMENT 9.3
            PSEUDOCODE (PASS RECOVERY SETTER TO NAVIGATOR):
            1. PASS setIsPasswordRecovery as a prop to AppNavigator below */}
          <AppNavigator
                isPasswordRecovery={isPasswordRecovery}
                session={session}
                setIsPasswordRecovery={setIsPasswordRecovery}
            />
        </ThemeProvider>
    );
}
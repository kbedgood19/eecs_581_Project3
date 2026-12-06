// File: app/components/CustomButton.js
// Purpose: Reusable button that uses the app theme and supports light and dark mode.
// Authors: Sabelli Antebi Delmas
// External Sources: Gemini (Code Template)

// Import React Native components.
import { TouchableOpacity, Text, StyleSheet } from "react-native";

// Connect button to global theme context 
import { useTheme } from "../styles/ThemeContext";

// Reusable button used across the app.
// 'title' is the text shown on the button.
// 'onPress' is the function that runs when the button is tapped (for example, navigation).
// 'themeOverride' optionally overrides the global theme (used for live previews on AccountScreen)
export default function CustomButton({
    title,
    onPress = () => {},
    themeOverride = null,
}) {

    const { theme } = useTheme(); // Current global theme
    const activeTheme = themeOverride || theme; // Use the override if one is passed

    // Build styles using the active theme colors
    const styles = createStyles(activeTheme);

    return (
        <TouchableOpacity
            style={styles.button}
            activeOpacity={0.7} // Button fades a little when tapped
            onPress={onPress}
        >
            <Text style={styles.text}>{title}</Text>
        </TouchableOpacity>
    );
}

// Custom button styles
// CreateStyles() receives the current theme so the button
// Automatically updates its colors when dark mode changes.
const createStyles = (theme) =>
    StyleSheet.create({

    // Shape and color of the touch target.
    button: {
        backgroundColor: theme.colors.primary,
        paddingVertical: theme.spacing.md,
        paddingHorizontal: theme.spacing.lg,
        borderRadius: theme.radius.lg,
        width: "100%",
        marginVertical: theme.spacing.sm,
        alignItems: "center",
        justifyContent: "center",
    },

    // Button text.
    // 'Surface' is white in light mode and dark in dark mode,
    // So the text always has high contrast against the primary color.
    text: {
        fontSize: theme.typography.body,
        fontWeight: "600",
        color: theme.colors.surface,
    },

    });
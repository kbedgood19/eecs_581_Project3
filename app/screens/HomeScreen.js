// File: app/screens/HomeScreen.js
// Purpose: Main screen with media stats, search, quick actions, and recently added items.
// Authors: Kaitlyn Bedgood, Lauren Lee, Jaydine Stiles
// External Sources: Gemini (Code Template)

// Import React and useState for managing the search input.
import React, { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native"; // Runs code every time the screen opens
import CustomButton from "../components/CustomButton"; // Reusable button

// Import React Native components.
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  TextInput,
} from "react-native";

// Import Lucide icons.
import {
  Library,
  PlusCircle,
  Heart,
  Clock,
  Search,
  User, // User icon for Account screen navigation
} from "lucide-react-native";

// Global theme and Supabase connection
import { useTheme } from "../styles/ThemeContext";
import { supabase } from "../database/supabase"; // Used to get the signed in user and log out


// Loads the user's media items from Supabase
import { getMediaCatalog } from "../database/supabaseController";

export default function HomeScreen({
  navigation, 
  // Data passed from the parent component or database.
  totalItems = 0,
  recentItems = [],
  favoriteItems = [],

  // Navigation callbacks for moving to other screens.
  onNavigateCollection = () => {},
  onNavigateAdd = () => {},
  onNavigateFavorites = () => {},
  onNavigateRecent = () => {},

  // Callback used to send the search query to the Collection Screen.
  onSearch = () => {},
}) {

  // Get the active theme and if it is dark
  const { theme, isDark } = useTheme();

  // Generate styles using the selected theme colors.
  const styles = createStyles(theme);

  // Store the text entered into the search bar.
  const [searchQuery, setSearchQuery] = useState("");

  // All media items loaded from Supabase
  const [catalogItems, setCatalogItems] = useState([]);

  // Reload the dashboard data every time the screen opens
  useFocusEffect(
    useCallback(() => {
      let isActive = true; // Avoids updating state after the screen closes

      async function loadDashboardData() {
        try {
          const { data: { user }, error } = await supabase.auth.getUser();
          if (error || !user) return; // No signed in user

          // fetch items ordered newest first for the recently added section
          const items = await getMediaCatalog(user.id, '', 'All', 'date_added');
          if (isActive) {
            setCatalogItems(items);
          }
        } catch (err) {
          console.error("Failed to load home screen media:", err);
        }
      }

      loadDashboardData();

      return () => {
        isActive = false; // Screen closed
      };
    }, [])
  );

  // Values shown on the dashboard
  const displayTotal = catalogItems.length; // Total number of items
  const displayRecent = catalogItems.slice(0, 3); // 3 newest items
  
  const displayFavoritesCount = catalogItems.filter(item => item.rating === 5).length; // Favorites are items rated 5 stars

  // Sign the current user out of Supabase.
  const handleLogout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) { // Show the error in the console if logout fails
      console.error("Logout failed:", error.message);
  }
};

  // Handle search submission.
  // Remove unnecessary spaces and only search when the input is not empty.
  const handleSearch = () => {
    const query = searchQuery.trim(); // Remove extra spaces

    if (query.length > 0) {
      // Send the search text to the Collection Screen
      navigation.navigate('Collection', {initialQuery: query});
    }
  };

  // Reusable component for displaying a quick action card.
  // This avoids repeating the same layout for Collection, Add, and Favorites.
  const ActionCard = ({
    title,
    description,
    icon,
    onPress,
  }) => (
    <TouchableOpacity
      style={styles.actionCard}
      activeOpacity={0.7}
      onPress={onPress}
    >
      {/* Icon displayed inside a rounded background. */}
      <View style={styles.actionIcon}>
        {icon}
      </View>

      {/* Title and description of the action. */}
      <View style={styles.actionInfo}>
        <Text style={styles.actionTitle}>{title}</Text>

        <Text style={styles.actionDescription}>
          {description}
        </Text>
      </View>

      {/* Arrow indicates that the card can be opened. */}
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>

      {/* Status bar follows the global theme */}
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={theme.colors.statusBar}
      />

      {/* ScrollView allows the dashboard to fit smaller screens. */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* ================= HEADER ================= */}
        {/* Displays the application name and dark mode switch. */}
        <View style={styles.header}>
          <View>
            <Text style={styles.appName}>
              Media Catalog
            </Text>

            <Text style={styles.subtitle}>
              Your personal media library
            </Text>
          </View>

          {/* Button that opens the Account screen */}
          <View style={styles.themeToggle}>
            <TouchableOpacity
              style={styles.accountButton}
              onPress={() => navigation.navigate('Account')}
              activeOpacity={0.7}
              accessibilityLabel="Open Account Settings"
            >
              <User size={21} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ================= WELCOME SECTION ================= */}
        {/* Introduces the app and its main purpose. */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>
            Your Media,{"\n"}Your Story.
          </Text>

          <Text style={styles.welcomeDescription}>
            Keep track of everything you love,
            all in one place.
          </Text>
        </View>

        {/* ================= COLLECTION SUMMARY ================= */}
        {/* Shows the total number of media items in the collection. */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Library
              size={27}
              color={theme.colors.primary}
            />
          </View>

          <View style={styles.summaryInfo}>
            {/* Total number of items */}
            <Text style={styles.summaryNumber}>
              {displayTotal}
            </Text>

            <Text style={styles.summaryLabel}>
              Total Media Items
            </Text>
          </View>
        </View>

        {/* ================= SEARCH BAR ================= */}
        {/* Lets users enter a title and send the query to the Collection Screen. */}
        <Text style={styles.sectionTitle}>
          Find Your Media
        </Text>

        <View style={styles.searchContainer}>
          <Search
            size={21}
            color={theme.colors.secondaryText}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Search by media title..."
            placeholderTextColor={theme.colors.secondaryText}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />

          <TouchableOpacity
            onPress={handleSearch}
            activeOpacity={0.7}
          >
            <Text style={styles.searchButton}>
              Search
            </Text>
          </TouchableOpacity>
        </View>

        {/* ================= QUICK ACTIONS ================= */}
        {/* Provides shortcuts to the main app features. */}
        <Text style={styles.sectionTitle}>
          Quick Actions
        </Text>

        {/* Navigate to the user's full media collection. */}
        <ActionCard
          title="My Collection"
          description="Browse your saved media"
          icon={
            <Library
              size={25}
              color={theme.colors.primary}
            />
          }
          onPress={() => navigation.navigate('Collection')}
        />

        {/* Navigate to the Add Media Screen. */}
        <ActionCard
          title="Add New Media"
          description="Add something to your collection"
          icon={
            <PlusCircle
              size={25}
              color={theme.colors.primary}
            />
          }
          onPress={() => navigation.navigate('AddMedia')}
        />

        {/* Navigate to the user's favorite media. */}
        <ActionCard
          title="Favorites"
          description={`${displayFavoritesCount} favorite items`}
          icon={
            <Heart
              size={25}
              color="#D66B82"
            />
          }
          onPress={() => navigation.navigate('Favorites')}
        />

        {/* ================= RECENTLY ADDED ================= */}
        {/* Displays up to three recently added media items. */}
        <View style={styles.recentHeader}>
          <Text style={styles.sectionTitle}>
            Recently Added
          </Text>

          {/* View All only shows when there are recent items */}
          {displayRecent.length > 0 && (
            <TouchableOpacity
              onPress={() => navigation.navigate('Collection')}
              activeOpacity={0.7}
            >
              <Text style={styles.viewAll}>
                View All ›
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Recent items, or an empty message if there are none */}
        {displayRecent.length > 0 ? (
          displayRecent.map((item) => (
            // Tapping a recent item opens it in EditMedia
            <TouchableOpacity
              key={item.id}
              style={styles.recentCard}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('EditMedia', { mediaId: item.id })}
            >
              <View style={styles.recentIcon}>
                <Clock
                  size={22}
                  color={theme.colors.primary}
                />
              </View>

              <View style={styles.actionInfo}>
                <Text style={styles.actionTitle}>
                  {item.title}
                </Text>

                {/* Type and format of the item */}
                <Text style={styles.actionDescription}>
                  {item.type_name || "Media"}
                  {" · "}
                  {item.format_name && item.format_name !== "Unspecified"
                    ? item.format_name
                    : "Format not specified"}
                </Text>
              </View>

              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyRecent}>
            <Text style={styles.emptyText}>
              No media added yet.
            </Text>

            <Text style={styles.emptySubtext}>
              Your recently added items will appear here.
            </Text>
          </View>
        )}

        {/* ================= FOOTER ================= */}
        <Text style={styles.footer}>
          Organize. Collect. Enjoy.
        </Text>
        {/* ================= LOGOUT ================= */}
        <View style={{ marginTop: 20 }}>
          <CustomButton title="Log Out" onPress={handleLogout} />
        </View>

      </ScrollView>
    </View>
  );
}



/* ================= HOME SCREEN STYLES ================= */

// createStyles() receives the current theme so the screen
// automatically updates its colors when dark mode changes.
const createStyles = (theme) =>
  StyleSheet.create({

    // Main screen background.
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    // ScrollView content spacing.
    scrollContent: {
      padding: theme.spacing.lg,
      paddingTop: 35,
      paddingBottom: 40,
    },

    // Header layout.
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 40,
    },

    // App name in the header.
    appName: {
      fontSize: 22,
      fontWeight: "bold",
      color: theme.colors.text,
    },

    // Text below the app name.
    subtitle: {
      fontSize: 13,
      color: theme.colors.secondaryText,
      marginTop: 5,
    },

    // Rounded icon button for navigating to AccountScreen
    accountButton: {
      width: 38,
      height: 38,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      justifyContent: "center",
      alignItems: "center",
    },

    // Welcome message spacing.
    welcomeSection: {
      marginBottom: 30,
    },

    // Big welcome title.
    welcomeTitle: {
      fontSize: 32,
      fontWeight: "bold",
      color: theme.colors.text,
      lineHeight: 40,
    },

    welcomeDescription: {
      fontSize: 15,
      color: theme.colors.secondaryText,
      marginTop: 12,
      lineHeight: 23,
    },

    // Total collection summary card.
    summaryCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: 20,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: 30,
    },

    // Background behind the summary icon.
    summaryIcon: {
      width: 55,
      height: 55,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.primaryLight,
      justifyContent: "center",
      alignItems: "center",
    },

    // Summary number and label.
    summaryInfo: {
      marginLeft: 18,
    },

    // Total items number.
    summaryNumber: {
      fontSize: 27,
      fontWeight: "bold",
      color: theme.colors.text,
    },

    summaryLabel: {
      fontSize: 14,
      color: theme.colors.secondaryText,
      marginTop: 3,
    },

    // Shared section heading style.
    sectionTitle: {
      fontSize: 20,
      fontWeight: "bold",
      color: theme.colors.text,
      marginBottom: 15,
    },

    // ================= SEARCH STYLES =================

    // Search input container.
    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: 12,
      marginBottom: 30,
    },

    // Search text input.
    searchInput: {
      flex: 1,
      color: theme.colors.text,
      fontSize: 14,
      paddingVertical: 14,
      paddingLeft: 8,
    },

    // Search button text.
    searchButton: {
      color: theme.colors.primary,
      fontWeight: "bold",
      fontSize: 13,
      paddingLeft: 8,
    },

    // ================= QUICK ACTION STYLES =================

    // Reusable quick action card.
    actionCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: 18,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },

    // Rounded background behind each action icon.
    actionIcon: {
      width: 48,
      height: 48,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.primaryLight,
      justifyContent: "center",
      alignItems: "center",
    },

    // Holds the action title and description.
    actionInfo: {
      flex: 1,
      marginLeft: 15,
    },

    // Action and recent item title.
    actionTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.colors.text,
    },

    actionDescription: {
      fontSize: 13,
      color: theme.colors.secondaryText,
      marginTop: 5,
    },

    // Right-facing arrow on action cards.
    arrow: {
      fontSize: 28,
      color: theme.colors.secondaryText,
    },

    // ================= RECENTLY ADDED STYLES =================

    // Header row containing Recently Added and View All.
    recentHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 20,
    },

    // View All link.
    viewAll: {
      color: theme.colors.primary,
      fontWeight: "600",
      fontSize: 13,
      marginBottom: 15,
    },

    // Individual recently added media card.
    recentCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      padding: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },

    // Rounded background behind the recent item clock icon.
    recentIcon: {
      width: 42,
      height: 42,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.primaryLight,
      justifyContent: "center",
      alignItems: "center",
    },

    // Empty state card when there are no recent items.
    emptyRecent: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      padding: 20,
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.colors.border,
    },

    // Empty state message.
    emptyText: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.colors.text,
    },

    emptySubtext: {
      fontSize: 12,
      color: theme.colors.secondaryText,
      marginTop: 6,
      textAlign: "center",
    },
    
    // Bottom message.
    footer: {
      textAlign: "center",
      color: theme.colors.secondaryText,
      fontSize: 13,
      marginTop: 35,
    },

  });
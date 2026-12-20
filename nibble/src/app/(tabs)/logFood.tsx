import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { searchFood } from "./../../services/foodSearch";

import { BottomTabInset, Spacing } from "@/constants/theme";

const foodItems = [
  {
    name: "Grilled Chicken Breast",
    calories: "297 kcal",
    serving: "Skinless, 180g",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuA2eQPDDeQwTS9ZLlZX7hFzSLwNnUhpwBrQV5Q5rwA86GnBNAiWKKd3E9GFT45kbak6O_L0WjOutXqlDk5x4vHAy9G5H3kSMctmRnCBVDM0Eybhg-k5i8_GRLXT6TpiRsLeU87xILu010M_UqDy5-OjLaKYII0yh_3l7A347HcYrOnAYkrgkmQoT-rm5SeauXrGUnq48yan4rPIHs3lgh6A4gMCCVn4hCJ3DLtNT0-O",
    protein: "56g",
    carbs: "0g",
    fats: "6.5g",
    note: "75% Protein",
    noteColor: "#006875",
  },
  {
    name: "Organic Quinoa (Cooked)",
    calories: "180 kcal",
    serving: "150g serving",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCzH-n6iF3rgAB1x18WwC8bK32xGytxqxMUjvFKPtlQ5JobAW50Wymy_bUGBF6R28mWqe4hnXT-T57BJ6jZUeodfF-yI2wpcjBAys0KXPkCL9xLuRAyIHGrSBjNQU88hwSkKokz8qI643xCJb4QIgurDToDbvm7uXdLTuU03J09ZTeG9_CXUSxa9BtIc6ZgW_-4EbkxOQdQMehR7uAN8NsV_Bion9t5OcLTLguUrjzJ",
    protein: "6g",
    carbs: "32g",
    fats: "3g",
    note: "Clean Carbs",
    noteColor: "#00677d",
  },
  {
    name: "Hass Avocado (Sliced)",
    calories: "80 kcal",
    serving: "50g sliced",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuArOzweJ3j6umUnL9Pnk9xjFQucm6cpu4Wpo2OdrwWQkw9wLCH3Tr0Tk9z8Nf1d7UZHErw9CaQNZPKSgLGc-dWYkNebaqqlk0yDHPd9tD3MAE0E2zXkV3Qik0YDNlmwl9M-QcGXtUzVpg3Wm8Bq7YjWwMUP-bHGUdOW3ucg0VNOhNS3yGRqGE1vplZcxvwxeD0y_11_biB6oqgYGWQ7hzhzfyDj_2_ZPiru0yqymGMX",
    protein: "1g",
    carbs: "4g",
    fats: "7.5g",
    note: "Healthy Fats",
    noteColor: "#006875",
  },
  {
    name: "Greek Yogurt 0% Fat",
    calories: "100 kcal",
    serving: "Chobani, 170g",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDwtCQmLZ9CpCULCekESOwqmKI4GWiVYKmQBKO_poADz9KWad4QIK5xIi9A07Fiz__jOmiRLHdnKLpC4GVsSI4hNPA7aVWkPkLWc9RC586ya207m8TO3HlytSDBOna4PZVekKhqvM8gDF_QmLfDhyjan5x-a-Pf-PLlBDGV4RpQh2dpQASsM5r45FDGxOmm0Z2ZgRM4kHCiMbor1lrM5kzDvrNCHCvjYfD8Z6DKT0S4",
    protein: "18g",
    carbs: "6g",
    fats: "0g",
    note: "Zero Fat",
    noteColor: "#006399",
  },
];

type FoodItem = (typeof foodItems)[number];

export default function LogFoodScreen() {
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!searchText.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const results = await searchFood(searchText);
      setSearchResults(results);
      setIsSearching(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  const itemsToShow = searchText.trim() ? searchResults : foodItems;
  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.slotSection}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionLabel}>Log Food</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mealSlots}
          >
            <View style={styles.mealPill}>
              <Text style={styles.mealPillText}>Breakfast</Text>
            </View>
            <View style={[styles.mealPill, styles.activeMealPill]}>
              <View style={styles.activeMealDot} />
              <Text style={styles.activeMealText}>Lunch</Text>
            </View>
            <View style={styles.mealPill}>
              <Text style={styles.mealPillText}>Dinner</Text>
            </View>
            <View style={styles.mealPill}>
              <Text style={styles.mealPillText}>Snacks</Text>
            </View>
          </ScrollView>
        </View>

        <View style={styles.searchBar}>
          <SymbolView
            name={{
              ios: "magnifyingglass",
              android: "search",
              web: "search",
            }}
            tintColor="#00677d"
            size={18}
            style={styles.searchSymbol}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search food..."
            placeholderTextColor="#6d797e"
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <Pressable
              style={styles.clearButton}
              onPress={() => setSearchText("")}
            >
              <Text>X</Text>
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        >
          <View style={[styles.filterChip, styles.activeFilterChip]}>
            <SymbolView
              name={{
                ios: "checkmark",
                android: "done",
                web: "done",
              }}
              tintColor="#ffffff"
              size={12}
              style={styles.filterSymbol}
            />
            <Text style={styles.activeFilterText}>All</Text>
          </View>

          <View style={styles.filterChip}>
            <SymbolView
              name={{
                ios: "checkmark.seal",
                android: "verified",
                web: "verified",
              }}
              tintColor="#006875"
              size={12}
              style={styles.filterSymbol}
            />
            <Text style={styles.filterText}>USDA Verified</Text>
          </View>

          <View style={styles.filterChip}>
            <Text style={styles.filterText}>FatSecret DB</Text>
          </View>

          <View style={styles.filterChip}>
            <Text style={styles.filterText}>Custom / Saved</Text>
          </View>

          <View style={styles.filterChip}>
            <SymbolView
              name={{
                ios: "barcode.viewfinder",
                android: "qr_code_scanner",
                web: "qr_code_scanner",
              }}
              tintColor="#00677d"
              size={15}
              style={styles.filterSymbol}
            />
          </View>
        </ScrollView>

        <View style={styles.resultsHeading}>
          <Text style={styles.resultsLabel}>FAST SEARCH MATCHES (4)</Text>
          <View style={styles.engineLabel}>
            <SymbolView
              name={{
                ios: "bolt.fill",
                android: "flash_on",
                web: "flash_on",
              }}
              tintColor="#006875"
              size={12}
              style={styles.tinySymbol}
            />
            <Text style={styles.engineText}>Instant Offline Engine</Text>
          </View>
        </View>

        {isSearching ? (
          <ActivityIndicator color="#00677d" />
        ) : itemsToShow.length === 0 ? (
          <Text style={styles.emptyText}>
            No result found for "{searchText}".
          </Text>
        ) : (
          <View style={styles.foodList}>
            {itemsToShow.map((item) => (
              <FoodItemCard key={item.name} item={item} />
            ))}
          </View>
        )}

        <View style={styles.scanButton}>
          <View style={styles.scanIconCircle}>
            <SymbolView
              name={{
                ios: "camera.fill",
                android: "photo_camera",
                web: "photo_camera",
              }}
              tintColor="#ffffff"
              size={18}
              style={styles.scanSymbol}
            />
          </View>
          <Text style={styles.scanButtonText}>Scan Barcode (Offline)</Text>
        </View>

        <View style={styles.basketCard}>
          <View style={styles.basketHeader}>
            <View style={styles.basketTitleGroup}>
              <View style={styles.basketIconCircle}>
                <SymbolView
                  name={{
                    ios: "basket.fill",
                    android: "shopping_basket",
                    web: "shopping_basket",
                  }}
                  tintColor="#00677d"
                  size={15}
                  style={styles.basketSymbol}
                />
              </View>

              <View>
                <Text style={styles.basketTitle}>Current Lunch Basket</Text>
                <Text style={styles.basketSubtitle}>
                  2 items added to staging
                </Text>
              </View>
            </View>

            <View style={styles.calorieTotal}>
              <Text style={styles.calorieNumber}>477</Text>
              <Text style={styles.calorieUnit}>kcal</Text>
            </View>
          </View>

          <View style={styles.basketMacros}>
            <BasketMacro
              label="PROTEIN"
              value="62g"
              progress="72%"
              color="#006399"
            />
            <View style={styles.macroDivider} />
            <BasketMacro
              label="CARBS"
              value="32g"
              progress="45%"
              color="#00b4d8"
            />
            <View style={styles.macroDivider} />
            <BasketMacro
              label="FATS"
              value="9.5g"
              progress="25%"
              color="#60b1bf"
            />
          </View>

          <View style={styles.saveButton}>
            <SymbolView
              name={{
                ios: "checkmark.circle.fill",
                android: "check_circle",
                web: "check_circle",
              }}
              tintColor="#ffffff"
              size={16}
              style={styles.saveSymbol}
            />
            <Text style={styles.saveButtonText}>Save Entry to Daily Log</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function FoodItemCard({ item }: { item: FoodItem }) {
  return (
    <View style={styles.foodCard}>
      <View style={styles.foodTopRow}>
        <Image source={{ uri: item.image }} style={styles.foodImage} />

        <View style={styles.foodDetails}>
          <Text numberOfLines={1} style={styles.foodName}>
            {item.name}
          </Text>
          <View style={styles.foodDescriptionRow}>
            <Text style={styles.foodCalories}>{item.calories}</Text>
            <Text style={styles.foodSeparator}>•</Text>
            <Text numberOfLines={1} style={styles.foodServing}>
              {item.serving}
            </Text>
          </View>
        </View>

        <View style={styles.addButton}>
          <SymbolView
            name={{
              ios: "plus",
              android: "add",
              web: "add",
            }}
            tintColor="#00677d"
            size={17}
            style={styles.addSymbol}
          />
        </View>
      </View>

      <View style={styles.nutritionRow}>
        <NutritionBadge label={`P: ${item.protein}`} dotColor="#006399" />
        <NutritionBadge label={`C: ${item.carbs}`} dotColor="#006875" />
        <NutritionBadge label={`F: ${item.fats}`} dotColor="#67bafd" />
        <Text style={[styles.foodNote, { color: item.noteColor }]}>
          {item.note}
        </Text>
      </View>
    </View>
  );
}

function NutritionBadge({
  label,
  dotColor,
}: {
  label: string;
  dotColor: string;
}) {
  return (
    <View style={styles.nutritionBadge}>
      <View style={[styles.nutritionDot, { backgroundColor: dotColor }]} />
      <Text style={styles.nutritionText}>{label}</Text>
    </View>
  );
}

function BasketMacro({
  label,
  value,
  progress,
  color,
}: {
  label: string;
  value: string;
  progress: `${number}%`;
  color: string;
}) {
  return (
    <View style={styles.basketMacro}>
      <Text style={styles.basketMacroLabel}>{label}</Text>
      <Text style={styles.basketMacroValue}>{value}</Text>
      <View style={styles.basketProgressTrack}>
        <View
          style={[
            styles.basketProgressFill,
            { width: progress, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#eefcff",
  },
  scrollContent: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: BottomTabInset + Spacing.four,
    gap: 12,
  },
  header: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  brandIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#dcf9ff",
    alignItems: "center",
    justifyContent: "center",
  },
  brandSymbol: {
    width: 22,
    height: 22,
  },
  brandTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  brandName: {
    color: "#001f24",
    fontSize: 16,
    fontWeight: "800",
  },
  brandSeparator: {
    color: "#bcc9ce",
    fontSize: 12,
  },
  pageName: {
    color: "#00677d",
    fontSize: 12,
    fontWeight: "600",
  },
  syncRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 2,
  },
  syncDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#00b4d8",
  },
  syncText: {
    color: "#006875",
    fontSize: 9,
    fontWeight: "700",
  },
  profileImage: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  slotSection: {
    gap: 4,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionLabel: {
    color: "#3d494d",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  cachedLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cachedText: {
    color: "#006875",
    fontSize: 9,
    fontWeight: "700",
  },
  tinySymbol: {
    width: 12,
    height: 12,
  },
  mealSlots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 5,
    paddingHorizontal: 2,
  },
  mealPill: {
    minHeight: 32,
    paddingHorizontal: 13,
    borderRadius: 999,
    backgroundColor: "#eefcff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0077b6",
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  mealPillText: {
    color: "#3d494d",
    fontSize: 10,
    fontWeight: "600",
  },
  activeMealPill: {
    flexDirection: "row",
    gap: 5,
    backgroundColor: "#00b4d8",
  },
  activeMealDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#ffffff",
  },
  activeMealText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "800",
  },
  searchBar: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: "#c3e9f1",
    shadowColor: "#0077b6",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 5,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    color: "#001f24",
    fontSize: 13,
    paddingVertical: 8,
  },
  searchSymbol: {
    width: 18,
    height: 18,
  },
  searchText: {
    flex: 1,
    color: "#001f24",
    fontSize: 13,
  },
  clearButton: {
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: "#eefcff",
    alignItems: "center",
    justifyContent: "center",
  },
  clearSymbol: {
    width: 13,
    height: 13,
  },
  filterList: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 2,
  },
  filterChip: {
    minHeight: 25,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 9,
    borderRadius: 999,
    backgroundColor: "#eefcff",
    shadowColor: "#0077b6",
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 1,
  },
  activeFilterChip: {
    backgroundColor: "#00b4d8",
  },
  filterSymbol: {
    width: 12,
    height: 12,
  },
  activeFilterText: {
    color: "#ffffff",
    fontSize: 9,
    fontWeight: "800",
  },
  filterText: {
    color: "#3d494d",
    fontSize: 9,
    fontWeight: "600",
  },
  resultsHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
    paddingHorizontal: 2,
  },
  resultsLabel: {
    color: "#6d797e",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  engineLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  engineText: {
    color: "#006875",
    fontSize: 8,
    fontWeight: "700",
  },
  foodList: {
    gap: 9,
  },
  foodCard: {
    padding: 10,
    borderRadius: 16,
    backgroundColor: "#eefcff",
    gap: 8,
    shadowColor: "#0077b6",
    shadowOffset: { width: 1, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 7,
    elevation: 3,
  },
  foodTopRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  foodImage: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#c3e9f1",
  },
  foodDetails: {
    flex: 1,
    minWidth: 0,
    marginLeft: 9,
  },
  foodName: {
    color: "#001f24",
    fontSize: 12,
    fontWeight: "700",
  },
  foodDescriptionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  foodCalories: {
    color: "#00677d",
    fontSize: 9,
    fontWeight: "800",
  },
  foodSeparator: {
    color: "#6d797e",
    fontSize: 9,
  },
  foodServing: {
    flexShrink: 1,
    color: "#3d494d",
    fontSize: 9,
  },
  addButton: {
    width: 30,
    height: 30,
    marginLeft: 6,
    borderRadius: 15,
    backgroundColor: "#eefcff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0077b6",
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  addSymbol: {
    width: 17,
    height: 17,
  },
  nutritionRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 5,
  },
  nutritionBadge: {
    minHeight: 17,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    borderRadius: 999,
    backgroundColor: "#dcf9ff",
  },
  nutritionDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  nutritionText: {
    color: "#3d494d",
    fontSize: 8,
    fontWeight: "700",
  },
  foodNote: {
    marginLeft: "auto",
    fontSize: 8,
    fontWeight: "700",
  },
  scanButton: {
    minHeight: 42,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: "#00b4d8",
    shadowColor: "#0077b6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 7,
    elevation: 3,
  },
  scanIconCircle: {
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  scanSymbol: {
    width: 18,
    height: 18,
  },
  scanButtonText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "800",
  },
  basketCard: {
    padding: 12,
    borderRadius: 22,
    backgroundColor: "#dcf9ff",
    gap: 10,
    shadowColor: "#0077b6",
    shadowOffset: { width: -2, height: -2 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
  },
  basketHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  basketTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  basketIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#c3e9f1",
    alignItems: "center",
    justifyContent: "center",
  },
  basketSymbol: {
    width: 15,
    height: 15,
  },
  basketTitle: {
    color: "#001f24",
    fontSize: 12,
    fontWeight: "800",
  },
  basketSubtitle: {
    color: "#006875",
    fontSize: 8,
    marginTop: 2,
  },
  calorieTotal: {
    alignItems: "flex-end",
  },
  calorieNumber: {
    color: "#00677d",
    fontSize: 26,
    lineHeight: 29,
    fontWeight: "800",
  },
  calorieUnit: {
    color: "#6d797e",
    fontSize: 8,
  },
  basketMacros: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderRadius: 14,
    backgroundColor: "#c3e9f1",
  },
  basketMacro: {
    flex: 1,
    alignItems: "center",
  },
  basketMacroLabel: {
    color: "#6d797e",
    fontSize: 8,
    fontWeight: "700",
  },
  basketMacroValue: {
    color: "#001f24",
    fontSize: 12,
    fontWeight: "800",
  },
  basketProgressTrack: {
    width: "100%",
    height: 4,
    marginTop: 3,
    borderRadius: 2,
    backgroundColor: "#b3ebff",
    overflow: "hidden",
  },
  basketProgressFill: {
    height: "100%",
    borderRadius: 2,
  },
  macroDivider: {
    width: 1,
    height: 30,
    marginHorizontal: 6,
    backgroundColor: "rgba(109,121,126,0.3)",
  },
  saveButton: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 13,
    backgroundColor: "#00b4d8",
    shadowColor: "#0077b6",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 2,
  },
  saveSymbol: {
    width: 16,
    height: 16,
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "800",
  },
  emptyText: {
    textAlign: "center",
    color: "#3d494d",
    fontSize: 12,
    paddingVertical: 16,
  },
});

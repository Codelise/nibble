import { BottomTabInset, Spacing } from "@/constants/theme";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  addFoodToCart,
  getCartItems,
  removeFoodFromCart,
  saveCartToFoodLogs,
} from "./../../services/foodCart";
import { findFoodByBarcode, searchFood } from "./../../services/foodSearch";

import { CameraView, useCameraPermissions } from "expo-camera";
import { getUserProfile } from "./../../database/repositories";

const mealOptions = ["Breakfast", "Lunch", "Dinner", "Snacks"];

export default function LogFoodScreen() {
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Track active meal slot and cart items saved in local storage
  const [selectedMeal, setSelectedMeal] = useState("Lunch");
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [currentCalories, setCurrentCalories] = useState(0);
  const [permission, requestPermission] = useCameraPermissions();
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);

  // Load any saved cart items when the screen opens
  useEffect(() => {
    getCartItems().then((items) => setCartItems(items || []));
  }, []);

  // Debounced API search
  useEffect(() => {
    if (!searchText.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const results = await searchFood(searchText);
      setSearchResults(results || []);
      setIsSearching(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    async function loadProfile() {
      const profile: any = await getUserProfile();
      if (!profile) return;

      setCurrentCalories(profile.calorie_target);
    }
    loadProfile();
  }, []);

  // Open the camera after checking permission
  async function handleOpenScanner() {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert("Camera Needed", "Allow camera access to scan barcodes.");
        return;
      }
    }
    setHasScanned(false);
    setIsScannerOpen(true);
  }

  // Run once when a barcode is detected
  async function handleBarcodeScanned({ data }: { data: any }) {
    if (hasScanned) return;
    setHasScanned(true);
    setIsScannerOpen(false);

    setSearchText(data);
    setIsSearching(true);

    const scannedFood = await findFoodByBarcode(data);
    setSearchResults(scannedFood ? [scannedFood] : []);
    setIsSearching(false);
  }

  // for searched items to show
  const itemsToShow = searchText.trim() ? searchResults : [];
  // for searching items
  const hasSearchText = searchText.trim().length > 0;

  async function handleAddFood(item: any) {
    const updatedCart = await addFoodToCart(item, selectedMeal);
    setCartItems(updatedCart);

    const nextCalories = updatedCart.reduce(
      (sum: number, entry: any) => sum + (entry.calories || 0),
      0,
    );

    if (currentCalories > 0 && Math.round(nextCalories) > currentCalories) {
      Alert.alert(
        "Calorie Limit",
        "You exceeded your target calories. You fat fuck!",
      );
    }
  }

  async function handleRemoveFood(cartId: string) {
    const updatedCart = await removeFoodFromCart(cartId);
    setCartItems(updatedCart);
    Alert.alert("Removed item", "Successfully remove food");
  }

  async function handleSaveLog() {
    if (cartItems.length === 0 || isSaving) return;

    setIsSaving(true);
    try {
      const savedCount = await saveCartToFoodLogs();
      setCartItems([]);
      Alert.alert(
        "Saved",
        `Added ${savedCount} food item(s) to your daily log.`,
      );
    } catch (error) {
      console.error("Save food log failed:", error);
      Alert.alert("Error", "Could not save food log.");
    } finally {
      setIsSaving(false);
    }
  }

  // Totals shown in the basket card
  const totalCalories = cartItems.reduce(
    (sum, item) => sum + (item.calories || 0),
    0,
  );
  const totalProtein = cartItems.reduce(
    (sum, item) => sum + (item.protein || 0),
    0,
  );
  const totalCarbs = cartItems.reduce(
    (sum, item) => sum + (item.carbs || 0),
    0,
  );
  const totalFats = cartItems.reduce((sum, item) => sum + (item.fat || 0), 0);

  // Simple percentage widths for the macro bars (capped at 100%)
  const proteinWidth =
    `${Math.min(100, Math.round((totalProtein / 150) * 100))}%` as `${number}%`;
  const carbsWidth =
    `${Math.min(100, Math.round((totalCarbs / 200) * 100))}%` as `${number}%`;
  const fatsWidth =
    `${Math.min(100, Math.round((totalFats / 70) * 100))}%` as `${number}%`;

  const hasCalorieTarget = currentCalories > 0;
  const isOverTarget =
    hasCalorieTarget && Math.round(totalCalories) > currentCalories;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.searchBar}>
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
          <Pressable onPress={handleOpenScanner}>
            <SymbolView
              name={{
                ios: "barcode.viewfinder",
                android: "qr_code_scanner",
                web: "qr_code_scanner",
              }}
              tintColor="#00677d"
              size={18}
              style={styles.searchSymbol}
            />
          </Pressable>
        </View>

        {hasSearchText && (
          <View style={styles.resultsHeading}>
            <Text style={styles.resultsLabel}>
              SEARCH MATCHED ({itemsToShow.length})
            </Text>
          </View>
        )}
        <View style={styles.slotSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mealSlots}
          >
            {mealOptions.map((meal) => {
              const isActive = selectedMeal === meal;
              return (
                <Pressable
                  key={meal}
                  onPress={() => setSelectedMeal(meal)}
                  style={[styles.mealPill, isActive && styles.activeMealPill]}
                >
                  {isActive && <View style={styles.activeMealDot} />}
                  <Text
                    style={
                      isActive ? styles.activeMealText : styles.mealPillText
                    }
                  >
                    {meal}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {hasSearchText &&
          (isSearching ? (
            <ActivityIndicator color="#00677d" />
          ) : itemsToShow.length === 0 ? (
            <Text style={styles.emptyText}>
              No foods found for "{searchText.trim()}"
            </Text>
          ) : (
            <View style={styles.foodList}>
              {itemsToShow.map((item: any, index: number) => (
                <FoodItemCard
                  key={item.id ?? `${item.name}-${index}`}
                  item={item}
                  onAdd={() => handleAddFood(item)}
                  isLoggedFood={false}
                />
              ))}
            </View>
          ))}
        {cartItems.length > 0 ? (
          <View style={styles.foodList}>
            {cartItems.map((item: any, index: number) => (
              <FoodItemCard
                key={item.id ?? `${item.name}-${index}`}
                item={item}
                isLoggedFood={true}
                onAdd={() => handleAddFood(item)}
                onDelete={() => handleRemoveFood(item.cartId)}
              />
            ))}
          </View>
        ) : (
          !hasSearchText && (
            <Text style={styles.emptyText}>
              No foods logged yet. {"\n"} Log your food now!
            </Text>
          )
        )}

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
                <Text style={styles.basketTitle}>
                  Current {selectedMeal} Basket
                </Text>
                <Text style={styles.basketSubtitle}>
                  {cartItems.length} item(s) added to staging
                </Text>
              </View>
            </View>

            <View style={styles.calorieTotal}>
              <Text style={styles.calorieNumber}>
                <Text
                  style={
                    isOverTarget ? styles.calorieExceeded : styles.calorieNormal
                  }
                >
                  {Math.round(totalCalories)}
                </Text>
                <Text style={styles.calorieTarget}> /{currentCalories}</Text>
              </Text>
              <Text style={styles.calorieUnit}>kcal</Text>
            </View>
          </View>

          <View style={styles.basketMacros}>
            <BasketMacro
              label="PROTEIN"
              value={`${Math.round(totalProtein)}g`}
              progress={proteinWidth}
              color="#006399"
            />
            <View style={styles.macroDivider} />
            <BasketMacro
              label="CARBS"
              value={`${Math.round(totalCarbs)}g`}
              progress={carbsWidth}
              color="#00b4d8"
            />
            <View style={styles.macroDivider} />
            <BasketMacro
              label="FATS"
              value={`${Number(totalFats.toFixed(1))}g`}
              progress={fatsWidth}
              color="#60b1bf"
            />
          </View>

          <Pressable
            style={[
              styles.saveButton,
              (cartItems.length === 0 || isSaving) && styles.saveButtonDisabled,
            ]}
            onPress={handleSaveLog}
            disabled={cartItems.length === 0 || isSaving}
          >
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
            <Text style={styles.saveButtonText}>
              {isSaving ? "Saving..." : "Save Log"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
      <Modal visible={isScannerOpen} animationType="slide">
        <View style={styles.scannerContainer}>
          <CameraView
            style={styles.camera}
            facing="back"
            onBarcodeScanned={handleBarcodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128"],
            }}
          />
          <Pressable
            style={styles.closeScannerButton}
            onPress={() => setIsScannerOpen(false)}
          >
            <Text style={styles.closeScannerText}>Cancel</Text>
          </Pressable>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function FoodItemCard({
  item,
  onAdd,
  onDelete,
  isLoggedFood = false,
}: {
  item: any;
  onAdd: () => void;
  onDelete?: () => void;
  isLoggedFood?: boolean;
}) {
  return (
    <View style={styles.foodCard}>
      <View style={styles.foodTopRow}>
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

        <Pressable style={styles.addButton} onPress={onAdd}>
          <SymbolView
            name={{
              ios: "plus",
              android: "add",
              web: "add",
            }}
            tintColor="#ffffff"
            size={17}
            style={styles.addSymbol}
          />
        </Pressable>

        {isLoggedFood && onDelete && (
          <Pressable style={styles.deleteButton} onPress={onDelete}>
            <SymbolView
              name={{
                ios: "minus",
                android: "delete",
                web: "delete",
              }}
              tintColor="#ffffff"
              size={17}
              style={styles.deleteSymbol}
            />
          </Pressable>
        )}
      </View>

      <View style={styles.nutritionRow}>
        <NutritionBadge label={`P: ${item.protein}`} dotColor="#006399" />
        <NutritionBadge label={`C: ${item.carbs}`} dotColor="#006875" />
        <NutritionBadge label={`F: ${item.fat}`} dotColor="#67bafd" />
        <Text style={[styles.foodNote, { color: item.noteColor || "#006875" }]}>
          {item.note || item.source || ""}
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
    justifyContent: "space-between",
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
  clearButton: {
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: "#eefcff",
    alignItems: "center",
    justifyContent: "center",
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
    backgroundColor: "#00b4d8",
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
  deleteButton: {
    width: 30,
    height: 30,
    marginLeft: 6,
    borderRadius: 15,
    backgroundColor: "#af3939",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#667177",
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  deleteSymbol: {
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
  saveButtonDisabled: {
    opacity: 0.55,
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
  scannerContainer: {
    flex: 1,
    backgroundColor: "#000000",
  },
  camera: {
    flex: 1,
  },
  closeScannerButton: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: "#00677d",
  },
  closeScannerText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  calorieNormal: {
    color: "#00677d",
  },
  calorieExceeded: {
    color: "red",
  },
  calorieTarget: {
    color: "#00677d",
  },
});

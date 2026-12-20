import { getUserProfile, upsertUserProfile } from "@/database/repositories";
import { calculateTDEE } from "@/utils/calculator";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

//<Record> <Key, Type>
// TO BE STUDIED
const activityMultiplier: Record<string, number> = {
  Sedentary: 1.2,
  "1.375": 1.375,
  1.55: 1.55,
  1.725: 1.725,
};

export default function ProfileScreen() {
  const [image, setImage] = useState<string | null>(null); // string or null values (null) = default
  const [displayName, setDisplayName] = useState<string | null>("Codelise");
  const [gender, setGender] = useState<string | null>("Male");
  const [age, setAge] = useState<number | null>(21);
  const [weight, setWeight] = useState<number | null>(60);
  const [height, setHeight] = useState<number | null>(180);
  const [levelActivity, setLevelActivity] = useState<number | null>(null);
  const [nutritionGoal, setNutritionGoal] = useState<string | null>(
    "maintenance",
  );
  const [calories, setCalories] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const profile: any = await getUserProfile();
      if (!profile) return;

      setDisplayName(profile.name);
      setGender(profile.gender);
      setImage(profile.profile_picture_uri);
      setAge(profile.age);
      setWeight(profile.weight);
      setHeight(profile.height);
      setLevelActivity(profile.activity_level);
      setNutritionGoal(profile.goal_type);
      setCalories(profile.calorie_target);
    }
    loadProfile();
  }, []);

  // Calculates if all the fields are inputted
  useEffect(() => {
    if (
      weight &&
      height &&
      age &&
      gender &&
      levelActivity &&
      nutritionGoal &&
      activityMultiplier[levelActivity]
    ) {
      const calculatedCalories = calculateTDEE({
        weight: Number(weight),
        height: Number(height),
        age: Number(age),
        gender: gender.toLowerCase() === "female" ? "female" : "male",
        activityLevel: activityMultiplier[levelActivity],
        goalType: nutritionGoal as "deficit" | "maintenance" | "surplus",
      });

      setCalories(calculatedCalories);
    }
  }, [weight, height, age, gender, levelActivity, nutritionGoal]);

  // Image Input
  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "Permission required",
        "Permission to access the media library is required.",
      );
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    console.log(result);

    if (!result.canceled) {
      // TO BE SAVED ON DATABASE
      setImage(result.assets[0].uri);
    }
  };

  const formatToDecimalWeight = (text: string) => {
    const digitsOnly = text.replace(/\D/g, "");

    const numericValue = digitsOnly ? parseInt(digitsOnly, 10) / 100 : 0;

    setWeight(numericValue);
  };

  const formattedDecimalWeight = weight?.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // Display name Input
  const submitBtn = async () => {
    console.log("Image: ", image);
    console.log("Profile Display Name: ", displayName);
    console.log("Gender: ", gender);
    console.log("Age: ", age);
    console.log("Weight: ", weight);
    console.log("Height: ", height);
    console.log("Activity: ", levelActivity);
    console.log("Goal Type: ", nutritionGoal);
    console.log("Calories: ", calories);
    if (
      !displayName ||
      !gender ||
      !age ||
      !weight ||
      !height ||
      !levelActivity ||
      !nutritionGoal ||
      !calories
    ) {
      Alert.alert(
        "Missing Info",
        "Please fill in all profile fields and calorie target.",
      );
      return;
    }
    try {
      await upsertUserProfile({
        name: displayName?.trim(),
        age: Number(age),
        weight: Number(weight),
        height: Number(height),
        gender: gender?.toLowerCase(),
        activity_level: levelActivity,
        goal_type: nutritionGoal,
        calorie_target: Number(calories),
        profile_picture_uri: image ?? undefined,
      });
      Alert.alert("Saved", "Your profile has been saved locally.");
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save profile:", error);
      Alert.alert("Error", "Could not save profile to database.");
    }
  };
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Pressable
        style={[styles.editFab, isEditing && styles.editFabActive]}
        onPress={() => setIsEditing(true)}
        onLongPress={() => setIsEditing(false)}
      >
        <MaterialIcons
          name={isEditing ? "lock-open" : "edit"}
          size={20}
          color="#ffffff"
        />
        <Text style={styles.editFabText}>{isEditing ? "Editing" : "Edit"}</Text>
      </Pressable>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Avatar Hero Card */}
        <View style={styles.avatarCard}>
          <View style={styles.avatarRing}>
            <View style={styles.avatarCircle}>
              {image ? (
                <Image source={{ uri: image }} style={styles.image} />
              ) : (
                <MaterialIcons name="person" size={44} color="#00677d" />
              )}
            </View>
            <Pressable
              style={styles.cameraButton}
              onPress={pickImage}
              disabled={!isEditing}
            >
              <MaterialIcons name="photo-camera" size={16} color="#ffffff" />
            </Pressable>
          </View>
          <Text style={styles.profileName}>{displayName || "No Name"}</Text>
          <Text style={styles.profileSub}>Profile</Text>
        </View>

        {/* Personal Details Card */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconBox}>
              <MaterialIcons name="badge" size={18} color="#00677d" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Personal Details</Text>
              <Text style={styles.sectionSubtitle}>
                Used for BMR & TDEE formula
              </Text>
            </View>
          </View>

          {/* Name Input */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>DISPLAY NAME</Text>
            <View style={styles.inputInset}>
              <TextInput
                style={styles.input}
                placeholder="Enter your name"
                placeholderTextColor="#6d797e"
                value={displayName || "No Display Name"}
                onChangeText={setDisplayName}
                editable={isEditing}
              />
            </View>
          </View>

          {/* Gender Selector Pills */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>BIOLOGICAL SEX</Text>
            <View style={styles.rowGap}>
              <Pressable
                style={({ pressed }) => [
                  styles.pillButton,
                  (gender === "Male" || pressed) && styles.pillActive,
                  !isEditing && styles.disabledControl,
                ]}
                disabled={!isEditing}
                onPressIn={() => setGender("Male")}
              >
                <MaterialIcons
                  name="male"
                  size={18}
                  color={gender === "Male" ? "#00677d" : "#3d494d"}
                />
                <Text
                  style={[
                    styles.pillText,
                    gender === "Male" && styles.pillTextActive,
                  ]}
                >
                  Male
                </Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.pillButton,
                  (gender === "Female" || pressed) && styles.pillActive,
                  !isEditing && styles.disabledControl,
                ]}
                disabled={!isEditing}
                onPressIn={() => setGender("Female")}
              >
                <MaterialIcons
                  name="female"
                  size={18}
                  color={gender === "Female" ? "#00677d" : "#3d494d"}
                />
                <Text
                  style={[
                    styles.pillText,
                    gender === "Female" && styles.pillTextActive,
                  ]}
                >
                  Female
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Age, Weight, Height Grid */}
          <View style={styles.metricsRow}>
            <View style={styles.metricCol}>
              <Text style={styles.label}>AGE</Text>
              <View style={styles.inputInset}>
                <TextInput
                  style={styles.inputCenter}
                  keyboardType="numeric"
                  value={age !== null ? String(age) : ""}
                  onChangeText={(text) => {
                    const cleaned = text.replace(/\D/g, "");
                    setAge(cleaned ? parseInt(cleaned, 10) : null);
                  }}
                  editable={isEditing}
                />
                <Text style={styles.unitText}>yrs</Text>
              </View>
            </View>

            <View style={styles.metricCol}>
              <Text style={styles.label}>WEIGHT</Text>
              <View style={styles.inputInset}>
                <TextInput
                  style={styles.inputCenter}
                  keyboardType="decimal-pad"
                  value={formattedDecimalWeight}
                  onChangeText={formatToDecimalWeight}
                  editable={isEditing}
                />
                <Text style={styles.unitText}>kg</Text>
              </View>
            </View>

            <View style={styles.metricCol}>
              <Text style={styles.label}>HEIGHT</Text>
              <View style={styles.inputInset}>
                <TextInput
                  style={styles.inputCenter}
                  keyboardType="decimal-pad"
                  value={height !== null ? String(height) : ""}
                  onChangeText={(text) => {
                    const parsed = parseFloat(text);
                    setHeight(Number.isNaN(parsed) ? null : parsed);
                  }}
                  editable={isEditing}
                />
                <Text style={styles.unitText}>cm</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Activity Level Card */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconBox}>
              <MaterialIcons name="directions-bike" size={18} color="#00677d" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Activity Multiplier</Text>
              <Text style={styles.sectionSubtitle}>
                Weekly movement & training load
              </Text>
            </View>
          </View>

          <View style={styles.optionList}>
            <Pressable
              style={({ pressed }) => [
                styles.optionCard,
                (levelActivity === 1.2 || pressed) && styles.optionCardActive,
                !isEditing && styles.disabledControl,
              ]}
              disabled={!isEditing}
              onPressIn={() => setLevelActivity(1.2)}
            >
              <View>
                <Text
                  style={[
                    styles.optionTitle,
                    levelActivity === 1.2 && styles.optionTitleActive,
                  ]}
                >
                  Sedentary
                </Text>
                <Text style={styles.optionDesc}>
                  Desk work, little to no exercise
                </Text>
              </View>
              <View style={styles.radioOuterActive}>
                {levelActivity === 1.2 ? (
                  <View style={styles.radioInner} />
                ) : (
                  <View style={styles.radioOuter} />
                )}
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.optionCard,
                (levelActivity === 1.375 || pressed) && styles.optionCardActive,
                !isEditing && styles.disabledControl,
              ]}
              onPressIn={() => setLevelActivity(1.375)}
              disabled={!isEditing}
            >
              <View>
                <Text
                  style={[
                    styles.optionTitle,
                    levelActivity === 1.375 && styles.optionTitleActive,
                  ]}
                >
                  Lightly Active
                </Text>
                <Text style={styles.optionDesc}>
                  Light exercise or rides 1–3 days/wk
                </Text>
              </View>
              <View style={styles.radioOuterActive}>
                {levelActivity === 1.375 ? (
                  <View style={styles.radioInner} />
                ) : (
                  <View style={styles.radioOuter} />
                )}
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.optionCard,
                (levelActivity === 1.55 || pressed) && styles.optionCardActive,
                !isEditing && styles.disabledControl,
              ]}
              onPressIn={() => setLevelActivity(1.55)}
              disabled={!isEditing}
            >
              <View>
                <Text
                  style={[
                    styles.optionTitle,
                    levelActivity === 1.55 && styles.optionTitleActive,
                  ]}
                >
                  Moderately Active
                </Text>
                <Text style={styles.optionDesc}>
                  Moderate training 3–5 days/wk
                </Text>
              </View>
              <View style={styles.radioOuterActive}>
                {levelActivity === 1.55 ? (
                  <View style={styles.radioInner} />
                ) : (
                  <View style={styles.radioOuter} />
                )}
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.optionCard,
                (levelActivity === 1.725 || pressed) && styles.optionCardActive,
                !isEditing && styles.disabledControl,
              ]}
              onPressIn={() => setLevelActivity(1.725)}
              disabled={!isEditing}
            >
              <View>
                <Text
                  style={[
                    styles.optionTitle,
                    levelActivity === 1.725 && styles.optionTitleActive,
                  ]}
                >
                  Very Active
                </Text>
                <Text style={styles.optionDesc}>
                  Hard exercise or shifts 6–7 days/wk
                </Text>
              </View>
              <View style={styles.radioOuterActive}>
                {levelActivity === 1.725 ? (
                  <View style={styles.radioInner} />
                ) : (
                  <View style={styles.radioOuter} />
                )}
              </View>
            </Pressable>
          </View>
        </View>

        {/* Goal & Calorie Target Card */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconBox}>
              <MaterialIcons name="track-changes" size={18} color="#00677d" />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Nutrition Goal</Text>
              <Text style={styles.sectionSubtitle}>
                Mifflin-St Jeor target adjustment
              </Text>
            </View>
          </View>

          {/* Goal Type Selector */}
          <View style={styles.goalRow}>
            <Pressable
              style={({ pressed }) => [
                styles.goalChip,
                (nutritionGoal === "deficit" || pressed) &&
                  styles.goalChipActive,
                !isEditing && styles.disabledControl,
              ]}
              onPressIn={() => setNutritionGoal("deficit")}
              disabled={!isEditing}
            >
              <Text
                style={[
                  styles.goalChipText,
                  nutritionGoal === "deficit" && styles.goalChipTextActive,
                ]}
              >
                Deficit
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.goalChip,
                (nutritionGoal === "maintenance" || pressed) &&
                  styles.goalChipActive,
                !isEditing && styles.disabledControl,
              ]}
              onPressIn={() => setNutritionGoal("maintenance")}
              disabled={!isEditing}
            >
              <Text
                style={[
                  styles.goalChipText,
                  nutritionGoal === "maintenance" && styles.goalChipTextActive,
                ]}
              >
                Maintenance
              </Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.goalChip,
                (nutritionGoal === "surplus" || pressed) &&
                  styles.goalChipActive,
                !isEditing && styles.disabledControl,
              ]}
              onPressIn={() => setNutritionGoal("surplus")}
              disabled={!isEditing}
            >
              <Text
                style={[
                  styles.goalChipText,
                  nutritionGoal === "surplus" && styles.goalChipTextActive,
                ]}
              >
                Surplus
              </Text>
            </Pressable>
          </View>

          {/* Calculated Target Display Well */}
          <View style={styles.targetWell}>
            <View>
              <Text style={styles.targetLabel}>DAILY CALORIE TARGET</Text>
              <Text style={styles.targetHint}>
                Editable override or auto-calculated
              </Text>
            </View>
            <View style={styles.targetValueBox}>
              <TextInput
                style={styles.targetValueInput}
                keyboardType="numeric"
                value={calories !== null ? String(calories) : "0"}
                onChangeText={(text) => {
                  const cleaned = text.replace(/\D/g, "");
                  setCalories(cleaned ? parseInt(cleaned, 10) : 0);
                }}
                editable={isEditing}
              />
              <Text style={styles.targetUnit}>kcal</Text>
            </View>
          </View>
        </View>

        {/* Primary Save CTA */}
        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            !isEditing && styles.disabledControl,
          ]}
          onPress={submitBtn}
          disabled={!isEditing}
        >
          <MaterialIcons name="check-circle" size={22} color="#00414f" />
          <Text style={styles.saveButtonText}>Save Profile & Recalculate</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eefcff",
  },
  header: {
    height: 68,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#eefcff",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 119, 182, 0.08)",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#cef5fd",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0077b6",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 5,
    elevation: 2,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  brandName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#001f24",
  },
  dotSeparator: {
    fontSize: 12,
    color: "#bcc9ce",
  },
  pageTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#00677d",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#00b4d8",
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#006875",
    letterSpacing: 0.3,
  },
  headerBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#dcf9ff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#c3e9f1",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 112,
    gap: 18,
  },
  avatarCard: {
    backgroundColor: "#cef5fd",
    borderRadius: 24,
    padding: 20,
    alignItems: "center",
    shadowColor: "#0077b6",
    shadowOffset: { width: 4, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 4,
  },
  avatarRing: {
    position: "relative",
    padding: 4,
    borderRadius: 48,
    backgroundColor: "#dcf9ff",
    borderWidth: 1,
    borderColor: "#ffffff",
  },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#c9eff7",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: 76,
    height: 76,
    borderRadius: 38,
  },
  cameraButton: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#00677d",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#eefcff",
  },
  profileName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#001f24",
    marginTop: 10,
  },
  profileSub: {
    fontSize: 12,
    fontWeight: "500",
    color: "#3d494d",
    marginTop: 2,
  },
  card: {
    backgroundColor: "#cef5fd",
    borderRadius: 24,
    padding: 18,
    gap: 14,
    shadowColor: "#0077b6",
    shadowOffset: { width: 4, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sectionIconBox: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#dcf9ff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#bbe1e8",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#001f24",
  },
  sectionSubtitle: {
    fontSize: 11,
    fontWeight: "500",
    color: "#3d494d",
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    color: "#3d494d",
    letterSpacing: 0.6,
  },
  inputInset: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dcf9ff",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
    borderColor: "#bbe1e8",
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "#001f24",
  },
  rowGap: {
    flexDirection: "row",
    gap: 10,
  },
  pillButton: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#dcf9ff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#bbe1e8",
  },
  pillActive: {
    backgroundColor: "#b3ebff",
    borderColor: "#00b4d8",
  },
  pillText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#3d494d",
  },
  pillTextActive: {
    fontWeight: "700",
    color: "#00677d",
  },
  metricsRow: {
    flexDirection: "row",
    gap: 10,
  },
  metricCol: {
    flex: 1,
    gap: 6,
  },
  inputCenter: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    color: "#001f24",
    textAlign: "center",
  },
  unitText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6d797e",
  },
  optionList: {
    gap: 10,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#dcf9ff",
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: "#bbe1e8",
  },
  optionCardActive: {
    backgroundColor: "#b3ebff",
    borderColor: "#00b4d8",
  },
  optionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#001f24",
  },
  optionTitleActive: {
    color: "#004e5f",
  },
  optionDesc: {
    fontSize: 11,
    color: "#3d494d",
    marginTop: 2,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#6d797e",
  },
  radioOuterActive: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#00677d",
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#00677d",
  },
  goalRow: {
    flexDirection: "row",
    gap: 8,
  },
  goalChip: {
    flex: 1,
    height: 40,
    borderRadius: 14,
    backgroundColor: "#dcf9ff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#bbe1e8",
  },
  goalChipActive: {
    backgroundColor: "#00677d",
    borderColor: "#00677d",
  },
  goalChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#3d494d",
  },
  goalChipTextActive: {
    color: "#ffffff",
  },
  targetWell: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#dcf9ff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#bbe1e8",
  },
  targetLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: "#006875",
    letterSpacing: 0.4,
  },
  targetHint: {
    fontSize: 11,
    color: "#3d494d",
    marginTop: 2,
  },
  targetValueBox: {
    flexDirection: "row",
    alignItems: "baseline",
    backgroundColor: "#eefcff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#c3e9f1",
    gap: 4,
  },
  targetValueInput: {
    fontSize: 20,
    fontWeight: "800",
    color: "#00677d",
    minWidth: 54,
    textAlign: "right",
    padding: 0,
  },
  targetUnit: {
    fontSize: 12,
    fontWeight: "700",
    color: "#3d494d",
  },
  saveButton: {
    height: 54,
    borderRadius: 16,
    backgroundColor: "#00b4d8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#00b4d8",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#00414f",
  },
  footerBanner: {
    backgroundColor: "#dcf9ff",
    borderRadius: 16,
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "#bbe1e8",
  },
  footerText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#3d494d",
  },
  editFab: {
    position: "absolute",
    right: 20,
    bottom: 110,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 18,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#00677d",
    shadowColor: "#001f24",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 50,
  },
  editFabActive: {
    backgroundColor: "#00b4d8",
  },
  editFabText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#ffffff",
  },
  disabledControl: {
    opacity: 0.6,
  },
});

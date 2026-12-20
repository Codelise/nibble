import { upsertUserProfile } from "@/database/repositories";
import { calculateTDEE } from "@/utils/calculator";
import { formatDecimalWeightInput } from "@/utils/profileHelpers";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import { Alert } from "react-native";
export function useProfileForm() {
  const [image, setImage] = useState<string | null>(null);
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

  useEffect(() => {
    if (weight && height && age && gender && levelActivity && nutritionGoal) {
      const calculatedCalories = calculateTDEE({
        weight: Number(weight),
        height: Number(height),
        age: Number(age),
        gender: gender.toLowerCase() === "female" ? "female" : "male",
        activityLevel: levelActivity,
        goalType: nutritionGoal as "deficit" | "maintenance" | "surplus",
      });

      setCalories(calculatedCalories);
    }
  }, [weight, height, age, gender, levelActivity, nutritionGoal]);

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

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    console.log(result);

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };
  // text: string = to convert numbers to string for displaying
  const getWeight = (text: string) => {
    setWeight(formatDecimalWeightInput(text)); // stores weight in decimal format in DB
  };

  const getAge = (text: string) => {
    const cleaned = text.replace(/\D/g, "");
    setAge(cleaned ? parseInt(cleaned, 10) : null); // stores age in Int/Number in DB
  };

  const getHeight = (text: string) => {
    const parsed = parseFloat(text);
    setHeight(Number.isNaN(parsed) ? null : parsed); // stores height in Float/Number in DB
  };

  const getCalories = (text: string) => {
    const cleaned = text.replace(/\D/g, "");
    setCalories(cleaned ? parseInt(cleaned, 10) : 0); // stores calories in Int/Number in DB
  };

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
        name: displayName.trim(),
        age: Number(age),
        weight: Number(weight),
        height: Number(height),
        gender: gender.toLowerCase(),
        activity_level: levelActivity,
        goal_type: nutritionGoal,
        calorie_target: Number(calories),
        profile_picture_uri: image ?? undefined,
      });
      Alert.alert("Saved", "Your profile has been saved locally.");
    } catch (error) {
      console.error("Failed to save profile:", error);
      Alert.alert("Error", "Could not save profile to database.");
    }
  };

  // The state values (like displayName and age) are for reading; setters and handlers (like setDisplayName and getAge) update state or perform actions.
  return {
    image,
    displayName,
    setDisplayName,
    gender,
    setGender,
    age,
    weight,
    height,
    levelActivity,
    setLevelActivity,
    nutritionGoal,
    setNutritionGoal,
    calories,
    pickImage,
    getWeight,
    getAge,
    getHeight,
    getCalories,
    submitBtn,
  };
}

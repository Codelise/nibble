import { ACTIVITY_OPTIONS } from "@/utils/profileHelpers";
import { Pressable, StyleSheet, Text, View } from "react-native";

type ActivitySelectorProps = {
  selectedValue: number | null;
  onSelect: (value: number) => void;
};

export function ActivitySelector({
  selectedValue,
  onSelect,
}: ActivitySelectorProps) {
  return (
    <View style={styles.optionList}>
      {ACTIVITY_OPTIONS.map((option) => {
        const isSelected = selectedValue === option.value;

        return (
          <Pressable
            key={option.value}
            style={({ pressed }) => [
              styles.optionCard,
              (isSelected || pressed) && styles.optionCardActive,
            ]}
            onPressIn={() => onSelect(option.value)}
          >
            <View>
              <Text
                style={[
                  styles.optionTitle,
                  isSelected && styles.optionTitleActive,
                ]}
              >
                {option.title}
              </Text>
              <Text style={styles.optionDesc}>{option.description}</Text>
            </View>
            <View style={styles.radioOuterActive}>
              {isSelected ? (
                <View style={styles.radioInner} />
              ) : (
                <View style={styles.radioOuter} />
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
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
});

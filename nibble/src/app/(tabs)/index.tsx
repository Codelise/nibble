import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { BottomTabInset, Spacing } from "@/constants/theme"; // BottomTabInset = margin, padding for bottom, Spacing = padding for all
import { SymbolView } from "expo-symbols"; // expo icons
import { SafeAreaView } from "react-native-safe-area-context";

const DashboardPage = () => {
  return (
    <SafeAreaView style={styles.droidSafeArea} edges={["top"]}>
      <ScrollView
        style={styles.scrollViewContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* TOP BAR WITH GREETINGS */}
        <View style={styles.header}>
          {/* Pressable in future */}
          <View>
            <Text style={styles.Greetingtext}>Good morning, Aeryun</Text>
            <Text style={styles.dateText}>Wednesday, Oct 24</Text>
          </View>
          {/* PROFILE IMAGE */}
          <View>
            {/* Pressable in future */}
            <Image
              source={{ uri: "https://wallpaperaccess.com/full/6128553.jpg" }}
              height={50}
              width={50}
              style={styles.profileImage}
              fadeDuration={1000}
            />
          </View>
        </View>

        {/* Hero Card */}
        <View style={styles.heroCard}>
          {/* Pressable in future */}
          <View style={styles.gaugeContainer}>
            <View style={styles.gaugeOuter}>
              <View style={styles.gaugeArc}>
                <View style={styles.gaugeInner}>
                  <Text style={styles.gaugeLabel}>NET REMAINING</Text>
                  <Text style={styles.gaugeValue}>620</Text>
                  <Text style={styles.gaugeUnit}>kcal balance</Text>
                  <View style={styles.targetPill}>
                    <Text style={styles.targetText}>73% or target</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>Consumed</Text>
              <Text style={styles.metricValueBlue}>1,940 kcal</Text>
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>Active Burned</Text>
              <Text style={styles.metricValueTeal}>-260 kcal</Text>
            </View>
          </View>

          <View style={styles.macroSection}>
            <MacroRow
              label="Protein"
              current="142g"
              target="180g"
              percentage="78%"
              progress={78}
              color="#006399"
              dotColor="#006399"
            />
            <MacroRow
              label="Carbohydrates"
              current="165g"
              target="220g"
              percentage="75%"
              progress={75}
              color="#00677d"
              dotColor="#00b4d8"
            />
            <MacroRow
              label="Fats"
              current="48g"
              target="65g"
              percentage="73%"
              progress={73}
              color="#006875"
              dotColor="#67bafd"
            />
          </View>
        </View>

        <View style={styles.energyCard}>
          <View style={styles.energyHeader}>
            <View style={styles.energyTitleRow}>
              <View style={styles.energyIcon}>
                <SymbolView
                  name={{
                    ios: "flame.fill",
                    android: "local_fire_department",
                    web: "local_fire_department",
                  }}
                  tintColor="#00677d"
                  size={20}
                  style={styles.symbol}
                />
              </View>

              <View>
                <Text style={styles.energyTitle}>Daily Energy Balance</Text>
                <Text style={styles.energySubtitle}>
                  Full metabolic expenditure
                </Text>
              </View>
            </View>

            <View style={styles.energyEstimate}>
              <Text style={styles.energyEstimateText}>-0.12 kg est.</Text>
            </View>
          </View>

          <View style={styles.energyGrid}>
            <View style={styles.energyMetric}>
              <Text style={styles.energyMetricLabel}>Basal Metabolic Rate</Text>
              <Text style={styles.energyMetricValue}>
                1,820 <Text style={styles.kcalText}>kcal</Text>
              </Text>
              <Text style={styles.passiveText}>Passive burn</Text>
            </View>

            <View style={styles.energyMetric}>
              <Text style={styles.energyMetricLabel}>Total Expended</Text>
              <Text style={styles.totalExpendedValue}>
                2,480 <Text style={styles.kcalText}>kcal</Text>
              </Text>
              <Text style={styles.activeText}>+660 kcal Active</Text>
            </View>
          </View>

          <View style={styles.activityTile}>
            <View style={styles.activityIcon}>
              <SymbolView
                name={{
                  ios: "figure.run",
                  android: "directions_run",
                  web: "directions_run",
                }}
                tintColor="#00677d"
                size={22}
                style={styles.symbol}
              />
            </View>

            <View style={styles.activityDetails}>
              <View style={styles.activityTitleRow}>
                <Text style={styles.activityTitle}>Morning Tempo Run</Text>
                <View style={styles.stravaBadge}>
                  <Text style={styles.stravaText}>Strava</Text>
                </View>
              </View>
              <Text style={styles.activityDescription}>
                6.2 km • 32m • +480 kcal
              </Text>
            </View>

            <SymbolView
              name={{
                ios: "checkmark.circle.fill",
                android: "check_circle",
                web: "check_circle",
              }}
              tintColor="#006875"
              size={20}
              style={styles.symbol}
            />
          </View>

          <View style={styles.walkRow}>
            <View style={styles.walkLabel}>
              <SymbolView
                name={{
                  ios: "figure.walk",
                  android: "nordic_walking",
                  web: "nordic_walking",
                }}
                tintColor="#006875"
                size={16}
                style={styles.smallSymbol}
              />
              <Text style={styles.walkText}>Afternoon Walk & Errands</Text>
            </View>
            <Text style={styles.walkCalories}>+180 kcal</Text>
          </View>
        </View>
        <View style={styles.actionGrid}>
          <Pressable
            style={({ pressed }) => [
              styles.logMealButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <SymbolView
              name={{
                ios: "plus.circle",
                android: "add_circle",
                web: "add_circle",
              }}
              tintColor={"#00414f"}
              size={24}
              style={styles.actionSymbol}
            />
            <Text style={styles.logMealText}>Log Meal</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.weighInButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <SymbolView
              name={{ ios: "scalemass", android: "scale", web: "scale" }}
              tintColor={"#00677d"}
              size={22}
              style={styles.actionSymbol}
            />
            <View>
              <Text style={styles.weighInText}>Weigh In</Text>
              <Text style={styles.weighText}>74.2kg</Text>
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// object props
type MacRowProps = {
  label: string;
  current: string;
  target: string;
  percentage: string;
  progress: number;
  color: string;
  dotColor: string;
};

function MacroRow({
  label,
  current,
  target,
  percentage,
  progress,
  color,
  dotColor,
}: MacRowProps) {
  return (
    <View style={styles.macroRow}>
      <View style={styles.macroHeader}>
        <View style={styles.macroLabelRow}>
          <View style={[styles.macroDot, { backgroundColor: dotColor }]} />
          <Text style={[styles.macroLabel, { color }]}>{label}</Text>
        </View>

        <Text style={styles.macroValues}>
          {current} <Text style={styles.macroTarget}>/ {target}</Text>
          {""}
          <Text style={[styles.macroPercentage, { color }]}>
            ({percentage})
          </Text>
        </Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${progress}%`,
              backgroundColor: dotColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  droidSafeArea: {
    flex: 1,
    backgroundColor: "#CAF0F8",
    paddingTop: Platform.OS === "android" ? -20 : 0,
  },
  scrollViewContainer: {
    backgroundColor: "#CAF0F8",
    padding: 16,
    paddingBottom: 200,
  },
  scrollContent: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    paddingBottom: Platform.select({
      ios: BottomTabInset + Spacing.three,
      android: BottomTabInset + Spacing.three,
      default: Spacing.five,
    }),
    gap: Spacing.three,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  Greetingtext: {
    fontSize: 25,
    fontWeight: "800",
    color: "#03045E",
  },
  dateText: {
    fontSize: 15,
    color: "#6D797E",
    fontWeight: "500",
    marginTop: 2,
  },
  profileImage: {
    borderRadius: 24,
    boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
  },
  heroCard: {
    borderRadius: 24,
    backgroundColor: "#c3e9f1",
    padding: 20,
    alignItems: "center",
    shadowColor: "#0077b6",
    shadowOffset: { width: -4, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
  },
  gaugeContainer: {
    width: 224,
    height: 224,
    alignItems: "center",
    justifyContent: "center",
  },
  gaugeOuter: {
    width: 224,
    height: 224,
    borderRadius: 112,
    backgroundColor: "#b3ebff",
    borderWidth: 10,
    borderColor: "#dcf9ff",
    alignItems: "center",
    justifyContent: "center",
  },
  gaugeArc: {
    position: "absolute",
    width: 204,
    height: 204,
    borderRadius: 102,
    borderWidth: 10,
    borderTopColor: "#00b4d8",
    borderRightColor: "#00b4d8",
    borderBottomColor: "#00677d",
    borderLeftColor: "#dcf9ff",
    transform: [{ rotate: "35deg" }],
    alignItems: "center",
    justifyContent: "center",
  },
  gaugeInner: {
    width: 144,
    height: 144,
    borderRadius: 72,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-35deg" }],
  },
  gaugeLabel: {
    color: "#00677d",
    fontSize: 14,
    lineHeight: 15,
    fontWeight: "800",
  },
  gaugeValue: {
    color: "#001f24",
    fontSize: 42,
    lineHeight: 48,
    fontWeight: "800",
  },
  gaugeUnit: {
    color: "#6D797E",
    fontSize: 13,
    fontWeight: "500",
  },
  targetPill: {
    marginTop: 6,
    backgroundColor: "#dcf9ff",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  targetText: {
    color: "#00677d",
    fontSize: 13,
    fontWeight: "800",
  },
  metricsGrid: {
    width: "100%",
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  metricCard: {
    flex: 1,
    height: 82,
    borderRadius: 16,
    backgroundColor: "#dcf9ff",
    alignItems: "center",
    justifyContent: "center",
  },
  metricLabel: {
    color: "#3d494d",
    fontSize: 12,
    fontWeight: "600",
  },
  metricValueBlue: {
    color: "#00677d",
    fontSize: 18,
    fontWeight: "800",
    marginTop: 4,
  },
  metricValueTeal: {
    color: "#006875",
    fontSize: 18,
    fontWeight: "800",
    marginTop: 4,
  },
  macroSection: {
    width: "100%",
    gap: 12,
    marginTop: 18,
  },
  macroRow: {
    gap: 6,
  },
  macroHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  macroLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  macroDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  macroLabel: {
    fontSize: 14,
    fontWeight: "800",
  },
  macroValues: {
    color: "#3d494d",
    fontSize: 12,
    fontWeight: "600",
  },
  macroTarget: {
    color: "#6d797e",
  },
  macroPercentage: {
    fontWeight: "800",
  },
  progressTrack: {
    width: "100%",
    height: 12,
    borderRadius: 6,
    backgroundColor: "#dcf9ff",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 6,
  },
  energyCard: {
    borderRadius: 24,
    backgroundColor: "#c3e9f1",
    padding: 20,
    gap: 16,
  },
  energyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  energyTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  energyIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#dcf9ff",
    alignItems: "center",
    justifyContent: "center",
  },
  energyTitle: {
    color: "#001f24",
    fontSize: 19,
    lineHeight: 23,
    fontWeight: "800",
  },
  energySubtitle: {
    color: "#3d494d",
    fontSize: 11,
    fontWeight: "500",
  },
  energyEstimate: {
    marginTop: "10",
    backgroundColor: "#dcf9ff",
    borderRadius: 999,
    paddingHorizontal: 5,
    paddingVertical: 6,
  },
  energyEstimateText: {
    color: "#006875",
    fontSize: 11,
    fontWeight: "800",
  },
  energyGrid: {
    flexDirection: "row",
    gap: 12,
  },
  energyMetric: {
    flex: 1,
    minHeight: 92,
    borderRadius: 16,
    backgroundColor: "#dcf9ff",
    padding: 12,
  },
  energyMetricLabel: {
    color: "#3d494d",
    fontSize: 11,
    fontWeight: "600",
  },
  energyMetricValue: {
    color: "#001f24",
    fontSize: 22,
    lineHeight: 30,
    fontWeight: "800",
  },
  totalExpendedValue: {
    color: "#00677d",
    fontSize: 22,
    lineHeight: 30,
    fontWeight: "800",
  },
  kcalText: {
    color: "#6d797e",
    fontSize: 12,
  },
  passiveText: {
    color: "#006875",
    fontSize: 11,
    fontWeight: "700",
  },
  activeText: {
    color: "#00677d",
    fontSize: 11,
    fontWeight: "700",
  },
  activityTile: {
    minHeight: 72,
    borderRadius: 16,
    backgroundColor: "#dcf9ff",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#c3e9f1",
    alignItems: "center",
    justifyContent: "center",
  },
  activityDetails: {
    flex: 1,
    marginLeft: 10,
  },
  activityTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  activityTitle: {
    color: "#001f24",
    fontSize: 13,
    fontWeight: "800",
  },
  stravaBadge: {
    borderRadius: 999,
    backgroundColor: "#b3ebff",
    paddingHorizontal: 6,
  },
  stravaText: {
    color: "#00677d",
    fontSize: 10,
    fontWeight: "800",
  },
  activityDescription: {
    color: "#3d494d",
    fontSize: 11,
    marginTop: 2,
  },
  walkRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  walkLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  walkText: {
    color: "#3d494d",
    fontSize: 13,
    fontWeight: "700",
  },
  walkCalories: {
    color: "#001f24",
    fontSize: 13,
    fontWeight: "800",
  },
  actionGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  logMealButton: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#00b4d8",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  weighInButton: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#c3e9f1",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  buttonPressed: {
    transform: [{ scale: 0.97 }],
  },
  logMealText: {
    color: "#00414f",
    fontSize: 15,
    fontWeight: "800",
  },
  weighInText: {
    color: "#001f24",
    fontSize: 14,
    lineHeight: 16,
    fontWeight: "800",
  },
  weighText: {
    color: "#00677d",
    fontSize: 11,
    fontWeight: "700",
  },
  actionSymbol: {
    width: 24,
    height: 24,
  },

  smallSymbol: {
    width: 16,
    height: 16,
  },
  symbol: {
    width: 20,
    height: 20,
  },
});

export default DashboardPage;

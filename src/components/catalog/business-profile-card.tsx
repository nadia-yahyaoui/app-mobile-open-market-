import { useRouter } from "expo-router";
import { MapPin, Star } from "lucide-react-native";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, FONTS } from "../../constants/theme";
import { BusinessProfile } from "../../types/business-page";

interface Props {
  profile: BusinessProfile;
}

export function BusinessProfileCard({ profile }: Props) {
  const router = useRouter();

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push(`/(visitor)/business-profile/${profile.businessProfileId}`)
      }
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        {profile.logoURL ? (
          <Image source={{ uri: profile.logoURL }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={{ fontSize: 24 }}>
              {profile.type === "product_seller" ? "🏪" : "🛠️"}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {profile.businessName}
        </Text>

        <View style={styles.footer}>
          <View style={styles.ratingRow}>
            <Star size={12} color={COLORS.secondary} fill={COLORS.secondary} />
            <Text style={styles.ratingText}>{profile.rating.toFixed(1)}</Text>
          </View>
          <View style={styles.locationRow}>
            <MapPin size={10} color={COLORS.textMuted} />
            <Text style={styles.locationText} numberOfLines={1}>
              {profile.city}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 130,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    marginRight: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    overflow: "hidden",
  },
  imageContainer: { width: "100%", height: 90, backgroundColor: "#F1F5F9" },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  placeholder: { flex: 1, justifyContent: "center", alignItems: "center" },
  content: { padding: 10 },
  name: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 6,
  },
  footer: { flexDirection: "column", gap: 4 },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { fontSize: 11, fontFamily: FONTS.semiBold, color: COLORS.text },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  locationText: {
    fontSize: 10,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
  },
});

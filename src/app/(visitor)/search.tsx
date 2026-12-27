import { useRouter } from "expo-router";
import { Search, TrendingUp, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Keyboard,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { OfferCard } from "../../components/catalog/offer-card";
import { COLORS, FONTS } from "../../constants/theme";
import { getAvailableOffers } from "../../services/offers.service";
import { Offer } from "../../types/offer";

// Suggestions populaires (statiques pour l'exemple)
const POPULAR_SEARCHES = [
  "Coiffeur à domicile",
  "Gâteau d'anniversaire",
  "Réparation PC",
  "T-shirt personnalisé",
  "Cours de maths",
  "Couscous fait maison",
];

export default function SearchScreen() {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Effet de recherche (avec un petit délai pour ne pas spammer Firestore)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim().length > 2) {
        performSearch(searchQuery);
      } else if (searchQuery.length === 0) {
        setOffers([]);
        setHasSearched(false);
      }
    }, 500); // Attend 500ms après la dernière frappe

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const performSearch = async (query: string) => {
    setLoading(true);
    setHasSearched(true);
    try {
      // Ici, on charge tout et on filtre en local pour simplifier (à remplacer par une vraie requête Firestore plus tard)
      const allOffers = await getAvailableOffers(100);
      const filtered = allOffers.filter(
        (offer) =>
          offer.name.toLowerCase().includes(query.toLowerCase()) ||
          offer.description.toLowerCase().includes(query.toLowerCase()),
      );
      setOffers(filtered);
    } catch (error) {
      console.warn("Erreur de recherche", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionPress = (suggestion: string) => {
    setSearchQuery(suggestion);
    Keyboard.dismiss();
  };

  return (
    <View style={styles.container}>
      {/* Header de recherche (Sticky) */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Search size={20} color={COLORS.textMuted} />
          <TextInput
            style={styles.input}
            placeholder="Rechercher un produit ou service..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <X size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.cancelBtn}
        >
          <Text style={styles.cancelText}>Annuler</Text>
        </TouchableOpacity>
      </View>

      {/* Contenu principal */}
      {searchQuery.length === 0 ? (
        // État vide : Suggestions de recherche
        <View style={styles.suggestionsContainer}>
          <View style={styles.sectionHeader}>
            <TrendingUp size={20} color={COLORS.secondary} />
            <Text style={styles.sectionTitle}>Recherches populaires</Text>
          </View>

          <View style={styles.tagsContainer}>
            {POPULAR_SEARCHES.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.tag}
                onPress={() => handleSuggestionPress(item)}
              >
                <Text style={styles.tagText}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : loading ? (
        // État de chargement
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={{ marginTop: 40 }}
        />
      ) : hasSearched && offers.length === 0 ? (
        // Aucun résultat
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 50, marginBottom: 16 }}>🕵️‍♂️</Text>
          <Text style={styles.emptyTitle}>Aucun résultat</Text>
          <Text style={styles.emptyDesc}>
            Nous n'avons rien trouvé pour "{searchQuery}". Essayez avec d'autres
            mots-clés.
          </Text>
        </View>
      ) : (
        // Résultats trouvés
        <FlatList
          data={offers}
          keyExtractor={(item) => item.offerId}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => <OfferCard offer={item} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    borderRadius: 12,
    height: 48,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.text,
  },
  cancelBtn: {
    marginLeft: 16,
    padding: 4,
  },
  cancelText: {
    fontSize: 15,
    fontFamily: FONTS.medium,
    color: COLORS.primary,
  },

  // Suggestions
  suggestionsContainer: {
    padding: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  tag: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tagText: {
    fontSize: 14,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },

  // Résultats
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },

  // État vide
  emptyState: {
    alignItems: "center",
    marginTop: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
    lineHeight: 22,
  },
});

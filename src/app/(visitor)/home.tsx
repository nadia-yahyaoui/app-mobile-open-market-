import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  Briefcase,
  LogIn,
  MapPin,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star, // <-- Remplacé Users par Star
  Store,
  Wrench,
} from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

// Composants et services
import { OfferCard } from "../../components/catalog/offer-card";
import { SideMenuModal } from "../../components/common/SideMenuModal";
import { COLORS, FONTS } from "../../constants/theme";
import { getTopBusinessPages } from "../../services/business-pages.service";
import { getAvailableOffers } from "../../services/offers.service";
import { BusinessPage } from "../../types/business-page";
import { Offer } from "../../types/offer";

// Les données du carrousel
const SLIDES = [
  {
    id: "1",
    title: "Soutenez les\nentrepreneurs locaux.",
    desc: "Découvrez et commandez facilement les produits et services des petits entrepreneurs près de chez vous.",
    btnText: "Créer un compte",
    icon: "🏪",
  },
  {
    id: "2",
    title: "Les meilleurs\nproduits locaux.",
    desc: "Que vous cherchiez de l'artisanat, de la nourriture ou des vêtements, trouvez des trésors uniques.",
    btnText: "Explorer le catalogue",
    icon: "🛍️",
  },
  {
    id: "3",
    title: "Des services\nà portée de main.",
    desc: "Besoin d'un coiffeur, d'un réparateur ou d'un professeur ? Réservez les meilleurs talents de votre ville.",
    btnText: "Voir les services",
    icon: "🛠️",
  },
  {
    id: "4",
    title: "Développez votre\nactivité.",
    desc: "Vendeur de produits ou prestataire de services, créez votre vitrine pro et gérez vos commandes facilement.",
    btnText: "Devenir Entrepreneur",
    icon: "🚀",
  },
];

export default function VisitorHome() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [topServices, setTopServices] = useState<BusinessPage[]>([]);
  const [topProducts, setTopProducts] = useState<BusinessPage[]>([]);
  const [loading, setLoading] = useState(true);

  // États pour le carrousel
  const { width } = useWindowDimensions();
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Chargement des offres et des top profils
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [offersData, servicesData, productsData] = await Promise.all([
          getAvailableOffers(4),
          getTopBusinessPages("service_provider", 10),
          getTopBusinessPages("product_seller", 10),
        ]);

        setOffers(offersData);
        setTopServices(servicesData);
        setTopProducts(productsData);
      } catch (error) {
        console.warn("Erreur chargement", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Défilement automatique du carrousel
  useEffect(() => {
    const timer = setInterval(() => {
      const nextIndex = currentIndex < SLIDES.length - 1 ? currentIndex + 1 : 0;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setCurrentIndex(nextIndex);
    }, 4000);
    return () => clearInterval(timer);
  }, [currentIndex]);

  // Met à jour l'index si l'utilisateur swipe manuellement
  const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
    if (viewableItems[0] && viewableItems[0].index !== null) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const viewabilityConfigCallbackPairs = useRef([
    {
      viewabilityConfig: { itemVisiblePercentThreshold: 50 },
      onViewableItemsChanged,
    },
  ]);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* 1. HEADER AVEC DÉGRADÉ */}
        <LinearGradient
          colors={[COLORS.primary, "#818CF8"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerTop}>
            {/* Bouton Menu */}
            <TouchableOpacity
              onPress={() => setIsMenuOpen(true)}
              style={styles.menuBtn}
            >
              <Menu size={26} color={COLORS.surface} />
            </TouchableOpacity>

            {/* Texte de bienvenue */}
            <View style={{ flex: 1 }}>
              <Text style={styles.greeting}>Bienvenue sur Open Market</Text>
              <View style={styles.locationRow}>
                <MapPin size={14} color="#E0E7FF" />
                <Text style={styles.locationText}>Tunisie</Text>
              </View>
            </View>

            {/* Bouton Connexion */}
            <TouchableOpacity
              style={styles.loginBtn}
              onPress={() => router.push("/(auth)/login")}
            >
              <Text style={styles.loginText}>Connexion</Text>
              <LogIn size={16} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.searchBar}
            onPress={() => router.push("/(visitor)/search")}
          >
            <Search size={20} color={COLORS.textMuted} />
            <Text style={styles.searchPlaceholder}>
              Rechercher un produit ou un service...
            </Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* 2. CARROUSEL HERO (SLIDER) */}
        <View style={styles.carouselContainer}>
          <FlatList
            ref={flatListRef}
            data={SLIDES}
            keyExtractor={(item) => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            viewabilityConfigCallbackPairs={
              viewabilityConfigCallbackPairs.current
            }
            getItemLayout={(_, index) => ({
              length: width - 48,
              offset: (width - 48) * index,
              index,
            })}
            scrollEnabled={true}
            nestedScrollEnabled={true}
            renderItem={({ item }) => (
              <View style={[styles.heroSection, { width: width - 48 }]}>
                <View style={styles.heroTextContainer}>
                  <Text style={styles.heroTitle}>{item.title}</Text>
                  <Text style={styles.heroSubtitle}>{item.desc}</Text>
                  <TouchableOpacity
                    style={styles.heroButton}
                    onPress={() => router.push("/(auth)/register")}
                  >
                    <Text style={styles.heroButtonText}>{item.btnText}</Text>
                    <ArrowRight size={16} color={COLORS.surface} />
                  </TouchableOpacity>
                </View>
                <View style={styles.heroImageContainer}>
                  <Text style={{ fontSize: 70 }}>{item.icon}</Text>
                </View>
              </View>
            )}
          />

          {/* Indicateurs (Points) */}
          <View style={styles.pagination}>
            {SLIDES.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  currentIndex === index && styles.paginationDotActive,
                ]}
              />
            ))}
          </View>
        </View>

        {/* 3. DEUX MONDES : PRODUITS ET SERVICES */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Que cherchez-vous ?</Text>
        </View>

        <View style={styles.dualWorldContainer}>
          {/* Carte Services */}
          <TouchableOpacity
            style={[styles.worldCard, { backgroundColor: "#F3E8FF" }]}
            onPress={() => router.push("/(visitor)/catalog?type=service")}
            activeOpacity={0.8}
          >
            <View
              style={[styles.worldIcon, { backgroundColor: COLORS.secondary }]}
            >
              <Wrench size={28} color={COLORS.surface} />
            </View>
            <Text style={styles.worldTitle}>Services</Text>
            <Text style={styles.worldDesc}>
              Coiffure, Ménage, Réparation, Cours particuliers... Trouvez le
              talent qu'il vous faut.
            </Text>
            <View style={styles.worldLink}>
              <Text style={[styles.worldLinkText, { color: COLORS.secondary }]}>
                Voir tout
              </Text>
              <ArrowRight size={14} color={COLORS.secondary} />
            </View>
          </TouchableOpacity>

          {/* Carte Produits */}
          <TouchableOpacity
            style={[styles.worldCard, { backgroundColor: "#D1FAE5" }]}
            onPress={() => router.push("/(visitor)/catalog?type=product")}
            activeOpacity={0.8}
          >
            <View
              style={[styles.worldIcon, { backgroundColor: COLORS.primary }]}
            >
              <Package size={28} color={COLORS.surface} />
            </View>
            <Text style={styles.worldTitle}>Produits</Text>
            <Text style={styles.worldDesc}>
              Cuisine, Mode, Artisanat, Cosmétiques... Découvrez des trésors
              locaux uniques.
            </Text>
            <View style={styles.worldLink}>
              <Text style={[styles.worldLinkText, { color: COLORS.primary }]}>
                Voir tout
              </Text>
              <ArrowRight size={14} color={COLORS.primary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* 3.1 TOP 10 SERVICES */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top 10 des Pros (Services)</Text>
          <TouchableOpacity
            onPress={() => router.push("/(visitor)/catalog?type=service")}
          >
            <Text style={styles.seeAll}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator
            color={COLORS.primary}
            style={{ marginVertical: 20 }}
          />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.topPagesContainer}
          >
            {topServices.map((profile) => (
              <TouchableOpacity
                key={profile.businessPageId}
                style={styles.topPageCard}
                onPress={() =>
                  router.push(
                    `/(visitor)/business-page/${profile.businessPageId}`,
                  )
                }
              >
                <View style={styles.topPageAvatar}>
                  {profile.logoURL ? (
                    <Image
                      source={{ uri: profile.logoURL }}
                      style={styles.topPageImage}
                    />
                  ) : (
                    <Text style={styles.topPageInitial}>
                      {profile.businessName.charAt(0)}
                    </Text>
                  )}
                </View>
                <Text style={styles.topPageName} numberOfLines={1}>
                  {profile.businessName}
                </Text>
                <View style={styles.topPageStats}>
                  {/* Utilisation de l'étoile et du rating */}
                  <Star
                    size={12}
                    color={COLORS.secondary}
                    fill={COLORS.secondary}
                  />
                  <Text style={styles.topPageRating}>
                    {profile.rating?.toFixed(1) || "0.0"}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
            {topServices.length === 0 && (
              <Text style={styles.emptyText}>Aucun service disponible.</Text>
            )}
          </ScrollView>
        )}

        {/* 3.2 TOP 10 PRODUITS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top 10 des Pros (Produits)</Text>
          <TouchableOpacity
            onPress={() => router.push("/(visitor)/catalog?type=product")}
          >
            <Text style={styles.seeAll}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator
            color={COLORS.primary}
            style={{ marginVertical: 20 }}
          />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.topPagesContainer}
          >
            {topProducts.map((page) => (
              <TouchableOpacity
                key={page.businessPageId}
                style={styles.topPageCard}
                onPress={() =>
                  router.push(`/(visitor)/business-page/${page.businessPageId}`)
                }
              >
                <View style={styles.topPageAvatar}>
                  {page.logoURL ? (
                    <Image
                      source={{ uri: page.logoURL }}
                      style={styles.topPageImage}
                    />
                  ) : (
                    <Text style={styles.topPageInitial}>
                      {page.businessName.charAt(0)}
                    </Text>
                  )}
                </View>
                <Text style={styles.topPageName} numberOfLines={1}>
                  {page.businessName}
                </Text>
                <View style={styles.topPageStats}>
                  {/* Utilisation de l'étoile et du rating */}
                  <Star
                    size={12}
                    color={COLORS.secondary}
                    fill={COLORS.secondary}
                  />
                  <Text style={styles.topPageRating}>
                    {page.rating?.toFixed(1) || "0.0"}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
            {topProducts.length === 0 && (
              <Text style={styles.emptyText}>Aucun produit disponible.</Text>
            )}
          </ScrollView>
        )}

        {/* 4. COMMENT ÇA MARCHE */}
        <View style={styles.howItWorksSection}>
          <Text style={styles.sectionTitleCenter}>Comment ça marche ?</Text>

          <View style={styles.dualContainer}>
            {/* Colonne Client */}
            <View style={styles.columnCard}>
              <View style={[styles.roleBadge, { backgroundColor: "#E0E7FF" }]}>
                <ShoppingBag size={16} color={COLORS.primary} />
                <Text style={[styles.roleBadgeText, { color: COLORS.primary }]}>
                  Client
                </Text>
              </View>
              <Text style={styles.stepTitle}>1. Recherchez</Text>
              <Text style={styles.stepDesc}>
                Trouvez le produit ou le service idéal.
              </Text>
              <Text style={styles.stepTitle}>2. Commandez</Text>
              <Text style={styles.stepDesc}>
                Passez commande et suivez son avancement.
              </Text>
              <Text style={styles.stepTitle}>3. Recevez</Text>
              <Text style={styles.stepDesc}>
                Obtenez votre facture PDF et profitez.
              </Text>
            </View>

            {/* Colonne Entrepreneur */}
            <View style={styles.columnCard}>
              <View style={[styles.roleBadge, { backgroundColor: "#FEF3C7" }]}>
                <Briefcase size={16} color={COLORS.secondary} />
                <Text
                  style={[styles.roleBadgeText, { color: COLORS.secondary }]}
                >
                  Pro
                </Text>
              </View>
              <Text style={styles.stepTitle}>1. Créez</Text>
              <Text style={styles.stepDesc}>
                Ouvrez votre profil (produits ou services).
              </Text>
              <Text style={styles.stepTitle}>2. Publiez</Text>
              <Text style={styles.stepDesc}>
                Ajoutez vos offres et gérez vos stocks.
              </Text>
              <Text style={styles.stepTitle}>3. Vendez</Text>
              <Text style={styles.stepDesc}>
                Gérez les commandes et facturez simplement.
              </Text>
            </View>
          </View>
        </View>

        {/* 5. PRODUITS POPULAIRES */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Découvrir les offres</Text>
          <TouchableOpacity onPress={() => router.push("/(visitor)/catalog")}>
            <Text style={styles.seeAll}>Tout voir</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={{ marginTop: 20 }}
          />
        ) : (
          <View style={styles.feed}>
            {offers.map((offer) => (
              <OfferCard key={offer.offerId} offer={offer} />
            ))}
          </View>
        )}

        {/* 6. POURQUOI NOUS CHOISIR ? */}
        <View style={styles.whyUsSection}>
          <Text style={styles.sectionTitle}>Pourquoi Open Market ?</Text>

          <View style={styles.featureRow}>
            <View style={styles.featureIconBg}>
              <Search size={20} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>Pour les clients</Text>
              <Text style={styles.featureDesc}>
                Trouvez des entrepreneurs fiables et suivez vos commandes
                facilement.
              </Text>
            </View>
          </View>

          <View style={styles.featureRow}>
            <View style={styles.featureIconBg}>
              <Store size={20} color={COLORS.secondary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>
                Pour les Pros (Produits & Services)
              </Text>
              <Text style={styles.featureDesc}>
                Profitez d'une vitrine en ligne et gérez vos stocks, services et
                factures sans outils complexes.
              </Text>
            </View>
          </View>

          <View style={styles.featureRow}>
            <View style={styles.featureIconBg}>
              <ShieldCheck size={20} color={COLORS.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>La confiance avant tout</Text>
              <Text style={styles.featureDesc}>
                Un espace centralisé qui met en relation directe les talents et
                les acheteurs.
              </Text>
            </View>
          </View>
        </View>

        {/* 7. APPEL À L'ACTION FINAL */}
        <View style={styles.ctaSection}>
          <Text style={styles.ctaTitle}>Prêt à vous lancer ?</Text>
          <Text style={styles.ctaDesc}>
            Créez votre compte gratuitement et choisissez votre rôle (Client ou
            Entrepreneur).
          </Text>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => router.push("/(auth)/register")}
          >
            <Text style={styles.ctaButtonText}>S'inscrire gratuitement</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ✅ AJOUT DU MODAL CORRIGÉ ICI */}
      <SideMenuModal
        visible={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  headerGradient: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 32,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    gap: 12,
  },
  greeting: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: COLORS.surface,
    marginBottom: 4,
    flexShrink: 1,
  },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  locationText: { fontSize: 13, fontFamily: FONTS.medium, color: "#E0E7FF" },

  menuBtn: { marginRight: 16, padding: 4 },
  loginBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  loginText: {
    fontSize: 14,
    fontFamily: FONTS.semiBold,
    color: COLORS.primary,
  },

  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 16,
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  searchPlaceholder: {
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
  },

  carouselContainer: { marginTop: -20, marginBottom: 16 },
  heroSection: {
    flexDirection: "row",
    padding: 24,
    alignItems: "center",
    backgroundColor: COLORS.surface,
    marginHorizontal: 24,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 4,
  },
  heroTextContainer: { flex: 1 },
  heroTitle: {
    fontSize: 22,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginBottom: 16,
    lineHeight: 18,
  },
  heroButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: "flex-start",
    gap: 8,
  },
  heroButtonText: {
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    color: COLORS.surface,
  },
  heroImageContainer: {
    width: 80,
    alignItems: "center",
    justifyContent: "center",
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
    gap: 6,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  paginationDotActive: { backgroundColor: COLORS.primary, width: 24 },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.text },
  seeAll: { fontSize: 14, fontFamily: FONTS.semiBold, color: COLORS.primary },
  sectionTitleCenter: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    textAlign: "center",
    marginBottom: 24,
  },

  dualWorldContainer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    gap: 16,
    marginBottom: 24,
  },
  worldCard: {
    flex: 1,
    padding: 16,
    borderRadius: 20,
    justifyContent: "space-between",
  },
  worldIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  worldTitle: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 4,
  },
  worldDesc: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginBottom: 12,
    lineHeight: 16,
  },
  worldLink: { flexDirection: "row", alignItems: "center", gap: 4 },
  worldLinkText: { fontSize: 13, fontFamily: FONTS.bold },

  topPagesContainer: { paddingHorizontal: 24, gap: 16, paddingBottom: 24 },
  topPageCard: { width: 90, alignItems: "center" },
  topPageAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: COLORS.surface,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  topPageImage: { width: "100%", height: "100%" },
  topPageInitial: {
    fontSize: 24,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  topPageName: {
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    color: COLORS.text,
    textAlign: "center",
    marginBottom: 2,
  },
  topPageStats: { flexDirection: "row", alignItems: "center", gap: 4 },

  // Style corrigé pour le rating
  topPageRating: {
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },

  // Style ajouté pour l'état vide
  emptyText: {
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    fontSize: 13,
    paddingHorizontal: 24,
    textAlign: "center",
    marginTop: 10,
  },

  howItWorksSection: {
    padding: 24,
    backgroundColor: COLORS.surface,
    marginVertical: 16,
  },
  dualContainer: { flexDirection: "row", gap: 16 },
  columnCard: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 12,
    gap: 4,
  },
  roleBadgeText: { fontSize: 10, fontFamily: FONTS.bold },
  stepTitle: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginTop: 8,
    marginBottom: 2,
  },
  stepDesc: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    lineHeight: 16,
    marginBottom: 4,
  },

  feed: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },

  whyUsSection: { padding: 24, backgroundColor: COLORS.surface, marginTop: 16 },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 16,
  },
  featureIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
  },
  featureTitle: {
    fontSize: 15,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    lineHeight: 18,
  },

  ctaSection: {
    padding: 24,
    alignItems: "center",
    backgroundColor: "#EEF2FF",
    margin: 24,
    borderRadius: 24,
  },
  ctaTitle: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 8,
    textAlign: "center",
  },
  ctaDesc: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  ctaButton: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  ctaButtonText: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.surface,
  },
});

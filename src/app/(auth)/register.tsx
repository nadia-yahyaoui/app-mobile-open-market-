import { LinearGradient } from "expo-linear-gradient";
import { Link, useRouter } from "expo-router";
import {
  Building,
  Camera,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Hash,
  Lock,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react-native";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { RoleSelector } from "../../components/auth/role-selector";
import { ImagePicker } from "../../components/business-page/image-picker";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { COLORS, FONTS } from "../../constants/theme";
import { registerUser } from "../../services/auth.service";
import { UserAddress, UserRole } from "../../types/user";

export default function RegisterScreen() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("client");

  // Informations personnelles
  const [photoURL, setPhotoURL] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Mots de passe
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Adresse locale (Tunisie)
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");

  const [loading, setLoading] = useState(false);

  // Vérification de la force du mot de passe
  const hasMinLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const isPasswordValid =
    hasMinLength && hasNumber && hasUpperCase && hasLowerCase;

  const validateForm = () => {
    if (
      !displayName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password.trim() ||
      !confirmPassword.trim() ||
      !street.trim() ||
      !city.trim() ||
      !zipCode.trim()
    ) {
      Alert.alert(
        "Champs manquants",
        "Veuillez remplir tous les champs pour continuer.",
      );
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert(
        "Email invalide",
        "Veuillez saisir une adresse email valide.",
      );
      return false;
    }

    const phoneRegex = /^[24579]\d{7}$/;
    if (!phoneRegex.test(phone)) {
      Alert.alert(
        "Numéro invalide",
        "Veuillez saisir un numéro tunisien valide à 8 chiffres.",
      );
      return false;
    }

    if (!isPasswordValid) {
      Alert.alert(
        "Mot de passe faible",
        "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.",
      );
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert("Erreur", "Les deux mots de passe ne correspondent pas.");
      return false;
    }

    if (!/^\d{4}$/.test(zipCode)) {
      Alert.alert(
        "Code postal invalide",
        "Le code postal doit contenir 4 chiffres.",
      );
      return false;
    }

    return true;
  };

  const onSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const address: UserAddress = {
        street: street.trim(),
        city: city.trim(),
        zipCode: zipCode.trim(),
        country: "Tunisie",
      };

      await registerUser({
        email: email.trim(),
        password,
        displayName: displayName.trim(),
        phone: phone.trim(),
        role,
        address,
        photoURL,
      });

      router.replace("/");
    } catch (e: any) {
      Alert.alert(
        "Inscription échouée",
        e.message ?? "Une erreur est survenue.",
      );
    } finally {
      setLoading(false);
    }
  };

  const RuleItem = ({ isValid, text }: { isValid: boolean; text: string }) => (
    <View
      style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}
    >
      {isValid ? (
        <CheckCircle2 size={14} color={COLORS.accent} />
      ) : (
        <Circle size={14} color={COLORS.border} />
      )}
      <Text
        style={{
          fontSize: 12,
          fontFamily: FONTS.regular,
          color: isValid ? COLORS.accent : COLORS.textMuted,
          marginLeft: 6,
        }}
      >
        {text}
      </Text>
    </View>
  );

  return (
    <LinearGradient
      colors={["#EEF2FF", "#F8FAFC", "#FFFFFF"]}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Créer un compte</Text>
            <Text style={styles.subtitle}>
              Rejoignez la communauté Open Market.
            </Text>
          </View>

          <RoleSelector value={role} onChange={setRole} />

          {/* Formulaire d'informations personnelles */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Informations personnelles</Text>

            <View style={styles.avatarContainer}>
              <View style={styles.avatarWrapper}>
                <ImagePicker
                  currentImage={photoURL}
                  onImageUploaded={(url: string) => setPhotoURL(url)}
                />
                <View style={styles.cameraBadge}>
                  <Camera size={14} color={COLORS.surface} />
                </View>
              </View>
              <Text style={styles.avatarHint}>
                Ajouter une photo (Optionnel)
              </Text>
            </View>

            <Input
              label="Nom complet *"
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Ex: Sarah Martin"
              icon={<User size={20} color={COLORS.textMuted} />}
            />

            <Input
              label="Adresse email *"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="sarah@email.com"
              icon={<Mail size={20} color={COLORS.textMuted} />}
            />

            <Input
              label="Téléphone (Tunisie) *"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="Ex: 98123456"
              maxLength={8}
              icon={<Phone size={20} color={COLORS.textMuted} />}
            />
          </View>

          {/* Formulaire de mot de passe */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Sécurité</Text>

            <Input
              label="Mot de passe *"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              placeholder="••••••••"
              icon={<Lock size={20} color={COLORS.textMuted} />}
              rightIcon={
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={20} color={COLORS.textMuted} />
                  ) : (
                    <Eye size={20} color={COLORS.textMuted} />
                  )}
                </TouchableOpacity>
              }
            />

            <View style={{ marginBottom: 16, paddingLeft: 4 }}>
              <RuleItem isValid={hasMinLength} text="Au moins 8 caractères" />
              <RuleItem isValid={hasUpperCase} text="Une lettre majuscule" />
              <RuleItem isValid={hasLowerCase} text="Une lettre minuscule" />
              <RuleItem isValid={hasNumber} text="Un chiffre" />
            </View>

            <Input
              label="Confirmer le mot de passe *"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              placeholder="••••••••"
              icon={<Lock size={20} color={COLORS.textMuted} />}
              rightIcon={
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color={COLORS.textMuted} />
                  ) : (
                    <Eye size={20} color={COLORS.textMuted} />
                  )}
                </TouchableOpacity>
              }
            />
            {confirmPassword.length > 0 && password !== confirmPassword && (
              <Text
                style={{
                  color: COLORS.danger,
                  fontSize: 12,
                  marginTop: -8,
                  marginBottom: 8,
                }}
              >
                Les mots de passe ne correspondent pas.
              </Text>
            )}
          </View>

          {/* Formulaire d'adresse locale */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Adresse locale</Text>

            <Input
              label="Rue / Quartier *"
              value={street}
              onChangeText={setStreet}
              placeholder="Ex: 12 Rue de la Liberté"
              icon={<Building size={20} color={COLORS.textMuted} />}
            />

            <View style={styles.row}>
              <View style={{ flex: 1.5, marginRight: 8 }}>
                <Input
                  label="Ville *"
                  value={city}
                  onChangeText={setCity}
                  placeholder="Ex: Tunis"
                  icon={<MapPin size={20} color={COLORS.textMuted} />}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Code Postal *"
                  value={zipCode}
                  onChangeText={setZipCode}
                  keyboardType="numeric"
                  placeholder="1000"
                  maxLength={4}
                  icon={<Hash size={20} color={COLORS.textMuted} />}
                />
              </View>
            </View>
          </View>

          <Button
            title={loading ? "Création..." : "S'inscrire"}
            onPress={onSubmit}
            loading={loading}
            variant="secondary"
            style={{ marginTop: 8 }}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Déjà un compte ?</Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity style={styles.loginBtn}>
                <Text style={styles.loginText}>Se connecter</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 24, paddingTop: 60, paddingBottom: 40 },

  header: { marginBottom: 24, alignItems: "center" },
  title: {
    fontSize: 32,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
  },

  avatarContainer: { alignItems: "center", marginBottom: 20 },
  avatarWrapper: { position: "relative" },
  cameraBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: COLORS.surface,
  },
  avatarHint: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 8,
    fontFamily: FONTS.medium,
  },

  card: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 16,
  },

  row: { flexDirection: "row", justifyContent: "space-between" },

  footer: {
    marginTop: 24,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  footerText: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
  },
  loginBtn: { padding: 4 },
  loginText: {
    fontSize: 14,
    fontFamily: FONTS.semiBold,
    color: COLORS.secondary,
  },
});

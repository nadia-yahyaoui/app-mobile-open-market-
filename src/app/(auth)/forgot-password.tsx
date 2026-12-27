import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react-native";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { COLORS, FONTS } from "../../constants/theme";
import { resetPassword } from "../../services/auth.service";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const onSubmit = async () => {
    if (!email.trim()) {
      return Alert.alert("Erreur", "Veuillez saisir votre adresse email.");
    }

    // Validation basique de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Alert.alert(
        "Email invalide",
        "Veuillez saisir une adresse email valide.",
      );
    }

    setLoading(true);
    try {
      await resetPassword(email.trim());
      setIsSent(true);
    } catch (e: any) {
      // Firebase renvoie souvent une erreur générique pour éviter le spam,
      // on affiche un message clair.
      Alert.alert(
        "Erreur",
        "Impossible d'envoyer l'email. Vérifiez que l'adresse est correcte.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#EEF2FF", "#F8FAFC", "#FFFFFF"]}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, justifyContent: "center", padding: 24 }}
      >
        {/* Bouton Retour */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={COLORS.text} />
        </TouchableOpacity>

        {!isSent ? (
          <>
            <View style={styles.header}>
              <Text style={styles.title}>Mot de passe oublié ?</Text>
              <Text style={styles.subtitle}>
                Pas de panique. Saisissez votre email et nous vous enverrons un
                lien pour le réinitialiser.
              </Text>
            </View>

            <View style={styles.card}>
              <Input
                label="Adresse email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="sarah@email.com"
                icon={<Mail size={20} color={COLORS.textMuted} />}
              />

              <Button
                title={loading ? "Envoi en cours..." : "Envoyer le lien"}
                onPress={onSubmit}
                loading={loading}
                style={{ marginTop: 8 }}
              />
            </View>
          </>
        ) : (
          /* État de succès */
          <View style={styles.successCard}>
            <View style={styles.successIconWrapper}>
              <CheckCircle2 size={48} color={COLORS.accent} />
            </View>
            <Text style={styles.successTitle}>Email envoyé !</Text>
            <Text style={styles.successText}>
              Un lien de réinitialisation a été envoyé à{" "}
              <Text style={{ fontWeight: "bold" }}>{email}</Text>. Vérifiez vos
              spams si vous ne le voyez pas.
            </Text>

            <Button
              title="Retour à la connexion"
              onPress={() => router.replace("/(auth)/login")}
              variant="outline"
              style={{ marginTop: 24, width: "100%" }}
            />
          </View>
        )}
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backButton: {
    position: "absolute",
    top: 60,
    left: 24,
    zIndex: 10,
    padding: 8,
  },
  header: { marginBottom: 32 },
  title: {
    fontSize: 28,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    lineHeight: 22,
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: 24,
    borderRadius: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
  },
  /* Styles de succès */
  successCard: {
    backgroundColor: COLORS.surface,
    padding: 32,
    borderRadius: 24,
    alignItems: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
  },
  successIconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#D1FAE5", // Vert très clair
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 22,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 12,
    textAlign: "center",
  },
  successText: {
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
    lineHeight: 22,
  },
});

import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as ExpoImagePicker from "expo-image-picker";
import { COLORS } from "../../constants/theme";
import { uploadImageToCloudinary } from "../../services/cloudinary.service";

interface Props {
  onImageUploaded: (url: string) => void;
  currentImage?: string;
}

// Le composant garde le nom ImagePicker
export function ImagePicker({ onImageUploaded, currentImage }: Props) {
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    try {
      const result = await ExpoImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset) throw new Error("Aucune image n'a été sélectionnée.");

      setUploading(true);
      const url = await uploadImageToCloudinary(asset);
      onImageUploaded(url);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Erreur lors de l'upload de l'image.";
      if (Platform.OS === "web") {
        window.alert(message);
      } else {
        Alert.alert("Erreur lors de l'upload", message);
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <Pressable
      onPress={pickImage}
      style={styles.container}
      disabled={uploading}
    >
      {currentImage ? (
        <Image source={{ uri: currentImage }} style={styles.image} />
      ) : (
        <View style={styles.placeholder}>
          {uploading ? (
            <ActivityIndicator color={COLORS.primary} />
          ) : (
            <>
              <Text style={styles.icon}>📸</Text>
              <Text style={styles.text}>Ajouter</Text>
            </>
          )}
        </View>
      )}
      {uploading && currentImage && (
        <View style={[StyleSheet.absoluteFill, styles.uploadingOverlay]}>
          <ActivityIndicator color={COLORS.primary} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    backgroundColor: COLORS.background,
  },
  image: { width: "100%", height: "100%" },
  uploadingOverlay: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.7)",
  },
  placeholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  icon: { fontSize: 24, marginBottom: 4 },
  text: { color: COLORS.primary, fontSize: 12, fontWeight: "600" },
});

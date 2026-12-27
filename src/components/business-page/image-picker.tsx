import { useState } from "react";
import {
    ActivityIndicator,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
// On renomme l'import pour éviter le conflit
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
    // On utilise ExpoImagePicker ici
    const result = await ExpoImagePicker.launchImageLibraryAsync({
      mediaTypes: ExpoImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], // Format carré pour un logo
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0].uri) {
      setUploading(true);
      try {
        const url = await uploadImageToCloudinary(result.assets[0].uri);
        onImageUploaded(url);
      } catch (error) {
        alert("Erreur lors de l'upload de l'image.");
      } finally {
        setUploading(false);
      }
    }
  };

  return (
    <Pressable onPress={pickImage} style={styles.container}>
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
  placeholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  icon: { fontSize: 24, marginBottom: 4 },
  text: { color: COLORS.primary, fontSize: 12, fontWeight: "600" },
});

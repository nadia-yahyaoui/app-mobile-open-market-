import { Platform } from "react-native";
import type { ImagePickerAsset } from "expo-image-picker";

const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export async function uploadImageToCloudinary(
  asset: ImagePickerAsset,
): Promise<string> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error("Configuration Cloudinary manquante dans le .env");
  }

  const data = new FormData();
  const extension =
    asset.mimeType?.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "jpg";
  const fileName = `openmarket_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2)}.${extension}`;

  if (Platform.OS === "web") {
    if (asset.file) {
      data.append("file", asset.file, fileName);
    } else {
      const response = await fetch(asset.uri);
      if (!response.ok) {
        throw new Error("Impossible de lire le fichier image sélectionné.");
      }
      data.append("file", await response.blob(), fileName);
    }
  } else {
    // Sur mobile natif (iOS/Android)
    data.append("file", {
      uri: asset.uri,
      type: asset.mimeType || "image/jpeg",
      name: fileName,
    } as any);
  }

  data.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: data,
      // ⚠️ Ne pas définir Content-Type manuellement : fetch ajoute le boundary
    },
  );

  const json = (await res.json()) as {
    secure_url?: string;
    error?: { message?: string };
  };
  if (!res.ok) {
    console.error("Erreur Cloudinary:", json);
    throw new Error(json.error?.message ?? "Upload échoué");
  }

  if (!json.secure_url) {
    throw new Error("Cloudinary n'a pas renvoyé l'URL de l'image.");
  }

  return json.secure_url;
}

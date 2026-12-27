const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export async function uploadImageToCloudinary(uri: string): Promise<string> {
  // 1. Vérification de sécurité pour TypeScript
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error("Configuration Cloudinary manquante dans le .env");
  }

  const data = new FormData();

  // 2. Sur le Web, on doit convertir l'URI en Blob
  const response = await fetch(uri);
  const blob = await response.blob();

  data.append("file", blob);
  // 3. Maintenant TypeScript sait que UPLOAD_PRESET est un string
  data.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: data },
  );

  const json = await res.json();
  if (!res.ok) {
    console.error("Erreur Cloudinary:", json);
    throw new Error(json.error?.message ?? "Upload échoué");
  }

  return json.secure_url;
}

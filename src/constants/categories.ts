import {
  BookOpen,
  Scissors,
  Shirt,
  Sparkles,
  Utensils,
  Wrench,
} from "lucide-react-native";

export const CATEGORIES = {
  product: [
    {
      id: "alimentation",
      label: "Alimentation",
      icon: Utensils,
      color: "#FEF3C7",
      iconColor: "#D97706",
    },
    {
      id: "cosmetiques",
      label: "Cosmétiques",
      icon: Sparkles,
      color: "#FCE7F3",
      iconColor: "#DB2777",
    },
    {
      id: "vetements",
      label: "Vêtements",
      icon: Shirt,
      color: "#DBEAFE",
      iconColor: "#2563EB",
    },
  ],
  service: [
    {
      id: "coiffure",
      label: "Coiffure",
      icon: Scissors,
      color: "#F3E8FF",
      iconColor: "#9333EA",
    },
    {
      id: "reparation",
      label: "Réparation",
      icon: Wrench,
      color: "#E0E7FF",
      iconColor: "#4F46E5",
    },
    {
      id: "cours",
      label: "Cours",
      icon: BookOpen,
      color: "#D1FAE5",
      iconColor: "#059669",
    },
  ],
};

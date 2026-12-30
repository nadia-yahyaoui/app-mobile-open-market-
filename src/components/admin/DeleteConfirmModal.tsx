import { useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../../constants/theme";

interface Props {
  visible: boolean;
  title: string;
  description?: string;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

export function DeleteConfirmModal({
  visible,
  title,
  description,
  onCancel,
  onConfirm,
}: Props) {
  const [typed, setTyped] = useState("");
  const [reason, setReason] = useState("");
  const canConfirm =
    typed.trim().toUpperCase() === "SUPPRIMER" && !!reason.trim();

  const close = () => {
    setTyped("");
    setReason("");
    onCancel();
  };

  const confirm = () => {
    if (!canConfirm) return;
    onConfirm(reason.trim());
    setTyped("");
    setReason("");
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          {description ? (
            <Text style={styles.description}>{description}</Text>
          ) : null}

          <Text style={styles.label}>Raison de la suppression</Text>
          <TextInput
            style={styles.input}
            placeholder="Raison..."
            placeholderTextColor={COLORS.textMuted}
            value={reason}
            onChangeText={setReason}
          />

          <Text style={styles.label}>
            Tapez SUPPRIMER pour confirmer (action irréversible)
          </Text>
          <TextInput
            style={styles.input}
            placeholder="SUPPRIMER"
            placeholderTextColor={COLORS.textMuted}
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="characters"
          />

          <View style={styles.row}>
            <TouchableOpacity style={styles.cancelBtn} onPress={close}>
              <Text style={styles.cancelText}>Annuler</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmBtn,
                { backgroundColor: canConfirm ? COLORS.danger : "#FCA5A5" },
              ]}
              onPress={confirm}
              disabled={!canConfirm}
            >
              <Text style={styles.confirmText}>Supprimer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 24,
  },
  card: { backgroundColor: COLORS.surface, borderRadius: 20, padding: 20 },
  title: { fontSize: 18, fontWeight: "800", color: COLORS.text },
  description: { fontSize: 13, color: COLORS.textMuted, marginTop: 6 },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.text,
    marginTop: 14,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    color: COLORS.text,
  },
  row: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 18,
  },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 16 },
  cancelText: { color: COLORS.textMuted, fontWeight: "600" },
  confirmBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
  confirmText: { color: COLORS.surface, fontWeight: "700" },
});

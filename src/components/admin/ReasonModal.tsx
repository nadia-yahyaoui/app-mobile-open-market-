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
  placeholder?: string;
  confirmLabel?: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

export function ReasonModal({
  visible,
  title,
  description,
  placeholder = "Raison...",
  confirmLabel = "Confirmer",
  danger,
  onCancel,
  onConfirm,
}: Props) {
  const [reason, setReason] = useState("");

  const close = () => {
    setReason("");
    onCancel();
  };

  const confirm = () => {
    if (!reason.trim()) return;
    onConfirm(reason.trim());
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
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            placeholderTextColor={COLORS.textMuted}
            value={reason}
            onChangeText={setReason}
            multiline
          />
          <View style={styles.row}>
            <TouchableOpacity style={styles.cancelBtn} onPress={close}>
              <Text style={styles.cancelText}>Annuler</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmBtn,
                { backgroundColor: danger ? COLORS.danger : COLORS.primary },
              ]}
              onPress={confirm}
              disabled={!reason.trim()}
            >
              <Text style={styles.confirmText}>{confirmLabel}</Text>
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
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
  },
  title: { fontSize: 18, fontWeight: "800", color: COLORS.text },
  description: { fontSize: 13, color: COLORS.textMuted, marginTop: 6 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    minHeight: 80,
    textAlignVertical: "top",
    color: COLORS.text,
  },
  row: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 16,
  },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 16 },
  cancelText: { color: COLORS.textMuted, fontWeight: "600" },
  confirmBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
  confirmText: { color: COLORS.surface, fontWeight: "700" },
});

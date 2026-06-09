import { AlertTriangle } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmColor?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  confirmColor = "#ef4444",
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const { colors } = useTheme();
  if (!open) return null;

  return (
    <div
      onClick={onCancel}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: colors.bgInput,
          border: `1px solid ${colors.border}`,
          borderRadius: "16px",
          padding: "28px",
          maxWidth: "420px",
          width: "90%",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          boxShadow: "0 25px 60px rgba(0, 0, 0, 0.8)",
          transition: "background 0.2s, border 0.2s",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: `${confirmColor}15`,
              color: confirmColor,
              flexShrink: 0,
            }}
          >
            <AlertTriangle size={20} />
          </div>
          <h3 style={{ fontSize: "17px", fontWeight: 700, color: colors.text, margin: 0 }}>
            {title}
          </h3>
        </div>
        <div style={{ fontSize: "14px", color: colors.textMuted, lineHeight: 1.5 }}>
          {message}
        </div>
        <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "8px" }}>
          <button
            onClick={onCancel}
            style={{
              padding: "10px 20px",
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              backgroundColor: "transparent",
              color: colors.textMuted,
              fontWeight: 600,
              fontSize: "13px",
              cursor: "pointer",
              transition: "border 0.2s, color 0.2s",
            }}
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            style={{
              padding: "10px 20px",
              borderRadius: "8px",
              border: "none",
              backgroundColor: confirmColor,
              color: colors.text,
              fontWeight: 700,
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

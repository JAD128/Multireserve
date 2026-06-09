import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Clock } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

interface Props {
  value: string;
  onChange: (time: string) => void;
  required?: boolean;
  placeholder?: string;
  minTime?: string;
  maxTime?: string;
}

function parseTime(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

function fmtTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export default function TimePicker({ value, onChange, required, placeholder = "Seleccionar hora", minTime, maxTime }: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0, width: 0 });

  const minMinutes = minTime ? parseTime(minTime) : 0;
  const maxMinutes = maxTime ? parseTime(maxTime) : 24 * 60;

  const times = useMemo(() => {
    const arr: string[] = [];
    for (let m = minMinutes; m <= maxMinutes; m += 30) {
      arr.push(fmtTime(m));
    }
    return arr;
  }, [minMinutes, maxMinutes]);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current && !triggerRef.current.contains(target)) {
        const popover = document.getElementById("timepicker-popover");
        if (popover && !popover.contains(target)) close();
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      const rect = triggerRef.current?.getBoundingClientRect();
      if (rect) setPopoverPos({ top: rect.bottom + 6, left: rect.left, width: rect.width });
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, close]);

  useEffect(() => {
    if (open && listRef.current && value) {
      const selected = listRef.current.querySelector(`[data-value="${value}"]`);
      if (selected) selected.scrollIntoView({ block: "center", behavior: "auto" });
    }
  }, [open, value]);

  const handleSelect = (t: string) => {
    onChange(t);
    close();
  };

  return (
    <>
      <div ref={triggerRef} onClick={() => setOpen(true)} style={{ position: "relative", display: "flex", alignItems: "center", cursor: "pointer" }}>
        <Clock size={16} style={{ position: "absolute", left: "12px", color: colors.textMuted, pointerEvents: "none" }} />
        <input
          type="text"
          readOnly
          value={value || ""}
          placeholder={placeholder}
          required={required}
          style={{ width: "100%", backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "8px", padding: "12px 12px 12px 38px", color: colors.text, outline: "none", fontSize: "14px", boxSizing: "border-box", cursor: "pointer", transition: "background 0.2s, border 0.2s, color 0.2s" }}
        />
      </div>

      {open && (
        <div
          id="timepicker-popover"
          style={{
            position: "fixed", top: popoverPos.top, left: popoverPos.left, zIndex: 99999,
            backgroundColor: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: "12px", padding: "6px",
            boxShadow: "0 20px 60px -12px rgba(0,0,0,0.8)", width: "160px", maxHeight: "260px", overflowY: "auto",
            userSelect: "none", scrollbarWidth: "thin", scrollbarColor: `${colors.textMuted} ${colors.bgCard}`, transition: "background 0.2s, border 0.2s"
          }}
        >
          <div ref={listRef}>
            {times.length === 0 ? (
              <div style={{ padding: "16px", textAlign: "center", color: colors.textMuted, fontSize: "13px" }}>
                No hay horarios disponibles
              </div>
            ) : (
              times.map(t => {
                const active = value === t;
                return (
                  <div
                    key={t}
                    data-value={t}
                    onClick={() => handleSelect(t)}
                    style={{
                      padding: "10px 14px", borderRadius: "8px", cursor: "pointer",
                      color: active ? colors.text : colors.textSecondary, fontWeight: active ? 700 : 500,
                      fontSize: "14px", backgroundColor: active ? "#2563eb" : "transparent", transition: "all 0.1s, background 0.2s, color 0.2s",
                    }}
                    onMouseEnter={(e) => { if (!active) e.currentTarget.style.backgroundColor = colors.borderHover; }}
                    onMouseLeave={(e) => { if (!active) e.currentTarget.style.backgroundColor = "transparent"; }}
                  >
                    {t}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </>
  );
}

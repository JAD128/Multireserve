import { useState, useRef, useEffect, useCallback } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

interface Props {
  value: string;
  onChange: (date: string) => void;
  min?: string;
}

const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DAYS = ["Do","Lu","Ma","Mi","Ju","Vi","Sa"];

export default function CalendarPicker({ value, onChange, min }: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0, width: 0 });

  const today = new Date();
  const selected = value ? new Date(value + "T12:00:00") : null;
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current && !triggerRef.current.contains(target)) {
        const popover = document.getElementById("calendar-popover");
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

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const startDay = new Date(viewYear, viewMonth, 1).getDay();

  const minDate = min ? new Date(min + "T12:00:00") : null;

  const goPrev = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  };
  const goNext = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  };

  const isDisabled = (day: number) => {
    if (!minDate) return false;
    const d = new Date(viewYear, viewMonth, day);
    d.setHours(0, 0, 0, 0);
    const min = new Date(minDate);
    min.setHours(0, 0, 0, 0);
    return d < min;
  };

  const handleDayClick = (day: number) => {
    if (isDisabled(day)) return;
    const y = String(viewYear).padStart(4, "0");
    const m = String(viewMonth + 1).padStart(2, "0");
    const d = String(day).padStart(2, "0");
    onChange(`${y}-${m}-${d}`);
    close();
  };

  const isSelected = (day: number) => {
    if (!selected) return false;
    return selected.getFullYear() === viewYear && selected.getMonth() === viewMonth && selected.getDate() === day;
  };

  const isToday = (day: number) => {
    return today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === day;
  };

  const formatDisplay = (iso: string) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    return `${d} de ${MONTHS[m - 1]} de ${y}`;
  };

  const openCalendar = () => {
    if (selected) {
      setViewYear(selected.getFullYear());
      setViewMonth(selected.getMonth());
    } else {
      setViewYear(today.getFullYear());
      setViewMonth(today.getMonth());
    }
    setOpen(true);
  };

  return (
    <>
      <div ref={triggerRef} onClick={openCalendar} style={{ position: "relative", display: "flex", alignItems: "center", cursor: "pointer" }}>
        <Calendar size={16} style={{ position: "absolute", left: "12px", color: colors.textMuted, pointerEvents: "none" }} />
        <input
          type="text"
          readOnly
          value={value ? formatDisplay(value) : ""}
          placeholder="Seleccionar fecha"
          required
          style={{ width: "100%", backgroundColor: colors.bgInput, border: `1px solid ${colors.border}`, borderRadius: "8px", padding: "12px 12px 12px 38px", color: colors.text, outline: "none", fontSize: "14px", boxSizing: "border-box", cursor: "pointer", transition: "background 0.2s, border 0.2s, color 0.2s" }}
        />
      </div>

      {open && (
        <div
          id="calendar-popover"
          style={{
            position: "fixed", top: popoverPos.top, left: popoverPos.left, zIndex: 99999,
            backgroundColor: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: "12px", padding: "14px",
            boxShadow: "0 20px 60px -12px rgba(0,0,0,0.8)", width: "280px", userSelect: "none", transition: "background 0.2s, border 0.2s"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <button type="button" onClick={goPrev} style={{ background: "none", border: "none", color: colors.textMuted, cursor: "pointer", padding: "4px", borderRadius: "6px", display: "flex", alignItems: "center", transition: "color 0.2s" }}
              onMouseEnter={(e) => e.currentTarget.style.color = colors.text}
              onMouseLeave={(e) => e.currentTarget.style.color = colors.textMuted}
            >
              <ChevronLeft size={18} />
            </button>
            <span style={{ fontSize: "14px", fontWeight: 700, color: colors.text }}>
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button type="button" onClick={goNext} style={{ background: "none", border: "none", color: colors.textMuted, cursor: "pointer", padding: "4px", borderRadius: "6px", display: "flex", alignItems: "center", transition: "color 0.2s" }}
              onMouseEnter={(e) => e.currentTarget.style.color = colors.text}
              onMouseLeave={(e) => e.currentTarget.style.color = colors.textMuted}
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", textAlign: "center" }}>
            {DAYS.map(d => (
              <span key={d} style={{ fontSize: "10px", fontWeight: 700, color: colors.textMuted, padding: "4px 0" }}>{d}</span>
            ))}
            {Array.from({ length: startDay }).map((_, i) => (
              <div key={`e-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
              const disabled = isDisabled(day);
              const sel = isSelected(day);
              const tod = isToday(day);
              return (
                <button
                  key={day}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleDayClick(day)}
                  style={{
                    background: sel ? "#2563eb" : "transparent",
                    border: tod && !sel ? `1px solid ${colors.borderHover}` : "none",
                    color: disabled ? colors.textMuted : sel ? colors.text : colors.textSecondary,
                    cursor: disabled ? "not-allowed" : "pointer",
                    padding: "6px 0",
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: sel ? 700 : 500,
                    transition: "all 0.1s, background 0.2s, color 0.2s",
                  }}
                  onMouseEnter={(e) => { if (!disabled && !sel) e.currentTarget.style.backgroundColor = colors.borderHover; }}
                  onMouseLeave={(e) => { if (!disabled && !sel) e.currentTarget.style.backgroundColor = "transparent"; }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

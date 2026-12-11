import { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, X } from 'lucide-react';

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const DAY_NAMES = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/**
 * Custom Website-Themed Netflix Dark Calendar & Date Picker
 * Drop-in replacement for <input type="date">
 */
const CustomDatePicker = ({
  value,
  onChange,
  min,
  max,
  label,
  placeholder = "Select date",
  className = "",
  align = "left",
  disabled = false,
  showShortcuts = true
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Parse current value or fallback to today
  const selectedDate = value ? new Date(value + (value.length === 10 ? 'T00:00:00' : '')) : null;
  const initialViewDate = selectedDate && !isNaN(selectedDate.getTime()) ? selectedDate : new Date();

  const [viewYear, setViewYear] = useState(initialViewDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialViewDate.getMonth());

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Keep view in sync when value changes
  useEffect(() => {
    if (selectedDate && !isNaN(selectedDate.getTime())) {
      setViewYear(selectedDate.getFullYear());
      setViewMonth(selectedDate.getMonth());
    }
  }, [value]);

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(prev => prev - 1);
    } else {
      setViewMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(prev => prev + 1);
    } else {
      setViewMonth(prev => prev + 1);
    }
  };

  const toYMD = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const isDateDisabled = (dateObj) => {
    const ymd = toYMD(dateObj);
    if (min && ymd < min) return true;
    if (max && ymd > max) return true;
    return false;
  };

  const handleSelectDay = (day) => {
    const picked = new Date(viewYear, viewMonth, day);
    if (isDateDisabled(picked)) return;
    const ymd = toYMD(picked);
    onChange(ymd);
    setIsOpen(false);
  };

  const handleShortcut = (daysFromToday) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromToday);
    const ymd = toYMD(d);
    onChange(ymd);
    setIsOpen(false);
  };

  // Build calendar matrix
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun
  const totalDaysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const prevMonthTotalDays = new Date(viewYear, viewMonth, 0).getDate();

  const days = [];
  // Filler days from previous month
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    days.push({ day: prevMonthTotalDays - i, currentMonth: false, disabled: true });
  }
  // Days of current month
  for (let d = 1; d <= totalDaysInMonth; d++) {
    const dateObj = new Date(viewYear, viewMonth, d);
    const ymd = toYMD(dateObj);
    const isSelected = value === ymd;
    const isToday = toYMD(new Date()) === ymd;
    const isDisabled = isDateDisabled(dateObj);
    days.push({ day: d, currentMonth: true, isSelected, isToday, isDisabled, ymd });
  }

  // Format label for button
  const formattedDisplay = selectedDate && !isNaN(selectedDate.getTime())
    ? selectedDate.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    : placeholder;

  return (
    <div className={`relative inline-block w-full text-left ${className}`} ref={containerRef}>
      {label && (
        <label className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted block mb-1.5 flex items-center gap-1.5">
          <CalendarIcon size={12} className="text-primary" /> {label}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-subtle hover:bg-subtle hover:border-line text-ink text-xs font-bold rounded-xl py-2.5 px-3.5 flex items-center justify-between gap-2 transition cursor-pointer shadow-sm ${
 isOpen ? 'border-primary ring-1 ring-primary/40' : ''
 } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <span className="flex items-center gap-2 truncate">
          <CalendarIcon size={14} className="text-primary shrink-0" />
          <span className={value ? 'text-ink font-mono' : 'text-ink-muted'}>
            {formattedDisplay}
          </span>
        </span>
        <span className="text-[10px] text-ink-faint font-bold uppercase shrink-0">
          {isOpen ? 'Close' : 'Pick'}
        </span>
      </button>

      {/* Dropdown Calendar Popup (Website Dark Theme) */}
      {isOpen && (
        <div
          className={`absolute top-full mt-2 z-50 bg-surface border border-line rounded-2xl p-4 shadow-[var(--shadow-card)] shadow-black/90 w-[300px] sm:w-[320px] animate-in fade-in zoom-in-95 duration-150 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {/* Calendar Header with Month/Year and Next/Prev Arrows */}
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-line">
            <span className="text-sm font-semibold text-ink tracking-tight">
              {MONTH_NAMES[viewMonth]} <span className="text-primary font-mono not-">{viewYear}</span>
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-subtle text-ink-muted hover:text-ink rounded-lg transition cursor-pointer"
                title="Previous Month"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-subtle text-ink-muted hover:text-ink rounded-lg transition cursor-pointer"
                title="Next Month"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Quick Shortcuts Bar */}
          {showShortcuts && (
            <div className="flex flex-wrap gap-1 mb-3 pb-2 border-b border-line">
              <button
                type="button"
                onClick={() => handleShortcut(0)}
                className="px-2 py-1 rounded-md bg-subtle hover:bg-primary hover:text-white text-ink-soft text-[10px] font-bold uppercase transition"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => handleShortcut(1)}
                className="px-2 py-1 rounded-md bg-subtle hover:bg-primary hover:text-white text-ink-soft text-[10px] font-bold uppercase transition"
              >
                Tomorrow
              </button>
              <button
                type="button"
                onClick={() => handleShortcut(7)}
                className="px-2 py-1 rounded-md bg-subtle hover:bg-primary hover:text-white text-ink-soft text-[10px] font-bold uppercase transition"
              >
                +7d
              </button>
              <button
                type="button"
                onClick={() => handleShortcut(30)}
                className="px-2 py-1 rounded-md bg-subtle hover:bg-primary hover:text-white text-ink-soft text-[10px] font-bold uppercase transition"
              >
                +30d
              </button>
            </div>
          )}

          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {DAY_NAMES.map((name, i) => (
              <span key={i} className="text-[10px] font-semibold uppercase text-ink-muted py-1">
                {name}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((item, idx) => {
              if (!item.currentMonth) {
                return (
                  <div key={idx} className="h-8 flex items-center justify-center text-[11px] text-ink-faint select-none">
                    {item.day}
                  </div>
                );
              }

              return (
                <button
                  type="button"
                  key={idx}
                  disabled={item.isDisabled}
                  onClick={() => handleSelectDay(item.day)}
                  className={`h-8 rounded-lg flex items-center justify-center text-xs font-mono font-bold transition cursor-pointer relative ${
                    item.isSelected
                      ? 'bg-primary text-white font-semibold shadow-md scale-105'
                      : item.isDisabled
                      ? 'text-ink-faint opacity-30 cursor-not-allowed'
                      : 'text-ink hover:bg-subtle hover:text-ink'
                  } ${item.isToday && !item.isSelected ? 'border border-primary/50 text-primary' : ''}`}
                >
                  {item.day}
                  {item.isToday && !item.isSelected && (
                    <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-primary"></span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Footer Actions */}
          <div className="mt-3 pt-2 border-t border-line flex items-center justify-between text-[11px]">
            <span className="text-ink-muted font-mono text-[10px]">
              {value || "No date selected"}
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-2.5 py-1 bg-subtle hover:bg-subtle text-ink-soft hover:text-ink rounded-md text-[10px] font-bold uppercase transition"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDatePicker;


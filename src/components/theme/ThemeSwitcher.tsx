import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Flame, Ghost, Leaf, Palette, Sparkles, SlidersHorizontal } from "lucide-react";
import { useAuth, useTheme } from "../../hooks/useAppHooks";
import { THEME_CONFIG, THEME_LIST } from "../../themes/themeConfig";
import type { ThemeId } from "../../types";
import { cn } from "../../lib/utils";

function ThemeIcon({ themeId, className }: { themeId: ThemeId; className?: string }) {
  switch (themeId) {
    case "ghost":
      return <Ghost className={className} aria-hidden="true" />;
    case "ghibli":
      return <Leaf className={className} aria-hidden="true" />;
    case "normal":
      return <SlidersHorizontal className={className} aria-hidden="true" />;
    case "anime":
      return <Sparkles className={className} aria-hidden="true" />;
    case "motivation":
      return <Flame className={className} aria-hidden="true" />;
  }
}

export function ThemeSwitcherPopover({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  const { session, updateSettings } = useAuth();
  const activeMeta = THEME_CONFIG[theme];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSelectTheme = async (nextId: ThemeId) => {
    setOpen(false);
    if (nextId === theme) return;
    setTheme(nextId);
    if (session) {
      try {
        await updateSettings({ theme: nextId });
      } catch {
        // Local theme already updated immediately
      }
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Switch visual theme"
        aria-expanded={open}
        aria-haspopup="listbox"
        title={`Theme: ${activeMeta.label}`}
        className={cn(
          "h-10 flex items-center gap-2 rounded-[12px] border border-border bg-surface hover:bg-surface-subtle text-text transition-colors cursor-pointer",
          compact ? "px-2.5" : "px-2.5 sm:px-3"
        )}
      >
        <span
          className="h-4 w-4 rounded-full border border-border flex items-center justify-center flex-shrink-0"
          style={{
            background: `linear-gradient(135deg, ${activeMeta.swatches.bg} 45%, ${activeMeta.swatches.primary} 100%)`,
          }}
        />
        <ThemeIcon themeId={theme} className="h-4 w-4 text-primary-ink flex-shrink-0" />
        {!compact && (
          <span className="hidden lg:inline text-xs font-semibold text-text max-w-[90px] truncate">
            {activeMeta.name}
          </span>
        )}
        <ChevronDown className="h-3.5 w-3.5 text-muted hidden sm:block" aria-hidden="true" />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-72 rounded-[16px] border border-border bg-surface shadow-lg p-2 z-50 animate-in"
          role="listbox"
          aria-label="Available themes"
        >
          <div className="px-2.5 py-1.5 mb-1 flex items-center justify-between border-b border-border/70">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              Visual Themes
            </span>
            <span className="text-[11px] font-medium text-text-secondary">5 styles</span>
          </div>

          <div className="space-y-1">
            {THEME_LIST.map((item) => {
              const isSelected = item.id === theme;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => void handleSelectTheme(item.id)}
                  className={cn(
                    "w-full flex items-center justify-between gap-3 rounded-[12px] px-2.5 py-2 text-left transition-all cursor-pointer",
                    isSelected
                      ? "bg-primary-light ring-1 ring-primary/40"
                      : "hover:bg-surface-subtle"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {/* Mini Theme Swatch Preview */}
                    <div
                      className="h-9 w-9 rounded-[10px] border border-black/10 flex flex-col justify-between p-1.5 flex-shrink-0 shadow-xs"
                      style={{ backgroundColor: item.swatches.bg }}
                    >
                      <div className="flex items-center gap-1">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: item.swatches.primary }}
                        />
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: item.swatches.accent }}
                        />
                      </div>
                      <div
                        className="h-2 w-full rounded-[3px]"
                        style={{ backgroundColor: item.swatches.surface }}
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-text font-heading">
                          {item.name}
                        </span>
                        <span className="text-xs" aria-hidden="true">
                          {item.emoji}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted truncate">{item.tagline}</p>
                    </div>
                  </div>

                  {isSelected && (
                    <span className="h-5 w-5 rounded-full bg-primary text-on-primary flex items-center justify-center flex-shrink-0">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function ThemeGallerySelector({
  value,
  onSelect,
}: {
  value: ThemeId;
  onSelect: (themeId: ThemeId) => void;
}) {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {THEME_LIST.map((item) => {
        const isSelected = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            aria-pressed={isSelected}
            className={cn(
              "group text-left rounded-[16px] border p-3.5 transition-all duration-150 cursor-pointer flex flex-col gap-3",
              isSelected
                ? "border-primary bg-primary-light/60 ring-2 ring-primary/30 shadow-sm"
                : "border-border bg-surface hover:border-primary/40 hover:bg-surface-subtle/50"
            )}
          >
            {/* Mini Dashboard Preview Canvas */}
            <div
              className="w-full h-24 rounded-[12px] p-2.5 flex gap-2 border border-black/10 overflow-hidden relative"
              style={{ backgroundColor: item.swatches.bg }}
            >
              {/* Mini sidebar */}
              <div
                className="w-8 rounded-[7px] p-1 flex flex-col gap-1 flex-shrink-0"
                style={{ backgroundColor: item.swatches.surface }}
              >
                <div
                  className="h-2.5 w-full rounded-[4px]"
                  style={{ backgroundColor: item.swatches.primary }}
                />
                <div
                  className="h-1.5 w-4/5 rounded-full opacity-35"
                  style={{ backgroundColor: item.swatches.primary }}
                />
                <div
                  className="h-1.5 w-3/4 rounded-full opacity-25"
                  style={{ backgroundColor: item.swatches.accent }}
                />
              </div>
              {/* Mini content */}
              <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                <div className="flex gap-1.5">
                  <div
                    className="flex-1 h-7 rounded-[7px] p-1.5 flex items-center justify-between"
                    style={{ backgroundColor: item.swatches.primary }}
                  >
                    <span className="h-1.5 w-6 rounded-full bg-white/80" />
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.swatches.accent }}
                    />
                  </div>
                  <div
                    className="flex-1 h-7 rounded-[7px] p-1.5 flex items-center justify-between"
                    style={{ backgroundColor: item.swatches.surface }}
                  >
                    <span
                      className="h-1.5 w-5 rounded-full"
                      style={{ backgroundColor: item.swatches.income }}
                    />
                    <span
                      className="h-1.5 w-4 rounded-full"
                      style={{ backgroundColor: item.swatches.expense }}
                    />
                  </div>
                </div>
                <div
                  className="flex-1 rounded-[7px] p-1.5 flex items-end gap-1"
                  style={{ backgroundColor: item.swatches.surface }}
                >
                  <span
                    className="w-2 h-3 rounded-t-[2px]"
                    style={{ backgroundColor: item.swatches.income }}
                  />
                  <span
                    className="w-2 h-5 rounded-t-[2px]"
                    style={{ backgroundColor: item.swatches.primary }}
                  />
                  <span
                    className="w-2 h-2.5 rounded-t-[2px]"
                    style={{ backgroundColor: item.swatches.expense }}
                  />
                  <span
                    className="w-2 h-6 rounded-t-[2px]"
                    style={{ backgroundColor: item.swatches.accent }}
                  />
                  <span
                    className="w-2 h-4 rounded-t-[2px]"
                    style={{ backgroundColor: item.swatches.income }}
                  />
                </div>
              </div>

              {isSelected && (
                <span className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
              )}
            </div>

            {/* Theme Info */}
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <ThemeIcon themeId={item.id} className="h-4 w-4 text-primary-ink" />
                  <span className="font-bold text-sm text-text font-heading">
                    {item.name}
                  </span>
                  <span className="text-xs" aria-hidden="true">
                    {item.emoji}
                  </span>
                </div>
                {isSelected && (
                  <span className="text-[11px] font-semibold text-primary-ink">Active</span>
                )}
              </div>
              <p className="text-xs text-muted leading-relaxed">{item.description}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

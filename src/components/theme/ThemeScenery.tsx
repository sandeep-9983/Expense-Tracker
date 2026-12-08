import type { DashboardSummary, BudgetAlert } from "../../types";
import { THEME_CONFIG } from "../../themes/themeConfig";
import { useTheme } from "../../hooks/useAppHooks";
import { Card, CardContent } from "../ui/Card";
import { Badge } from "../ui/Badge";
import {
  TrendingUp,
  Sparkles,
  Award,
  ShieldCheck,
  AlertTriangle,
  Flame,
  Moon,
  Leaf,
} from "lucide-react";
import { cn } from "../../lib/utils";

/**
 * Cute friendly ghost SVG — clean, approachable, slightly magical.
 */
export function CuteGhostIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="40" cy="70" rx="18" ry="4" fill="#8B5CF6" fillOpacity="0.22" />
      <path
        d="M18 39C18 24.6406 27.8497 13 40 13C52.1503 13 62 24.6406 62 39V60.5C62 62.5 59.8 63.6 58.2 62.4L53.5 58.8C52.4 58 50.9 58 49.8 58.9L45.3 62.5C44.2 63.4 42.6 63.4 41.5 62.5L40 61.3L38.5 62.5C37.4 63.4 35.8 63.4 34.7 62.5L30.2 58.9C29.1 58 27.6 58 26.5 58.8L21.8 62.4C20.2 63.6 18 62.5 18 60.5V39Z"
        fill="url(#ghostBodyGrad)"
        stroke="#C4B5FD"
        strokeWidth="1.5"
      />
      <circle cx="33" cy="35" r="2.7" fill="#17152B" />
      <circle cx="47" cy="35" r="2.7" fill="#17152B" />
      <circle cx="33.8" cy="34.1" r="0.9" fill="#FFFFFF" />
      <circle cx="47.8" cy="34.1" r="0.9" fill="#FFFFFF" />
      <ellipse cx="29" cy="39.5" rx="2.6" ry="1.5" fill="#F472B6" fillOpacity="0.45" />
      <ellipse cx="51" cy="39.5" rx="2.6" ry="1.5" fill="#F472B6" fillOpacity="0.45" />
      <path
        d="M36.5 40.5C37.8 42.2 42.2 42.2 43.5 40.5"
        stroke="#17152B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M66 19L67.3 22.7L71 24L67.3 25.3L66 29L64.7 25.3L61 24L64.7 22.7L66 19Z"
        fill="#DDD6FE"
      />
      <defs>
        <linearGradient id="ghostBodyGrad" x1="40" y1="13" x2="40" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F5F3FF" />
          <stop offset="1" stopColor="#DDD6FE" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/**
 * Cozy countryside cat & leaf SVG for Ghibli theme.
 */
export function GhibliCompanionIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="44" cy="69" rx="26" ry="5" fill="#416B4B" fillOpacity="0.14" />
      {/* Leaf umbrella / foliage */}
      <path
        d="M22 28C22 16 36 9 50 13C62 16.5 68 25 66 32C55 31 35 30 22 28Z"
        fill="#8DB580"
        fillOpacity="0.45"
        stroke="#416B4B"
        strokeWidth="1.4"
      />
      <path d="M44 13V42" stroke="#416B4B" strokeWidth="1.5" strokeLinecap="round" />
      {/* Cozy resting cat */}
      <path
        d="M31 64C28.5 64 27 61.5 27.5 58.5L29.5 48C30 44.5 32.5 42 35.5 41.5L35 35.5L39.5 39.5C42 39 46 39 48.5 39.5L53 35.5L52.5 41.5C55.5 42 58 44.5 58.5 48L60.5 58.5C61 61.5 59.5 64 57 64H31Z"
        fill="#EBCB91"
        stroke="#416B4B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="38.5" cy="48.5" r="1.8" fill="#293B2D" />
      <circle cx="49.5" cy="48.5" r="1.8" fill="#293B2D" />
      <path d="M42.5 51.5C43.5 52.7 44.5 52.7 45.5 51.5" stroke="#293B2D" strokeWidth="1.5" strokeLinecap="round" />
      {/* Small wildflowers */}
      <circle cx="20" cy="62" r="2.2" fill="#EBCB91" />
      <circle cx="69" cy="61" r="2.4" fill="#B86C56" fillOpacity="0.7" />
    </svg>
  );
}

/**
 * Original modern anime-inspired sakura & twilight emblem SVG.
 */
export function AnimeSakuraIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="44" cy="40" r="28" fill="url(#animeGlow)" fillOpacity="0.35" />
      {/* Stylized dusk horizon */}
      <path d="M18 58L38 36L52 49L62 40L72 58H18Z" fill="#A855F7" fillOpacity="0.22" />
      {/* Torii-inspired minimalist arch */}
      <path d="M29 33H59" stroke="#9333EA" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M33 38H55" stroke="#EC4899" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M37 33V58M51 33V58" stroke="#7E22CE" strokeWidth="2" strokeLinecap="round" />
      {/* Sakura blossoms */}
      <g transform="translate(56 18)">
        <circle cx="0" cy="-4.5" r="3.2" fill="#F9A8D4" />
        <circle cx="4.3" cy="-1.4" r="3.2" fill="#F9A8D4" />
        <circle cx="2.7" cy="3.6" r="3.2" fill="#F9A8D4" />
        <circle cx="-2.7" cy="3.6" r="3.2" fill="#F9A8D4" />
        <circle cx="-4.3" cy="-1.4" r="3.2" fill="#F9A8D4" />
        <circle cx="0" cy="0" r="1.8" fill="#EC4899" />
      </g>
      <circle cx="25" cy="24" r="2" fill="#F472B6" fillOpacity="0.7" />
      <circle cx="67" cy="44" r="1.6" fill="#C084FC" />
      <defs>
        <radialGradient id="animeGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(44 40) rotate(90) scale(28)">
          <stop stopColor="#F9A8D4" />
          <stop offset="1" stopColor="#A855F7" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/**
 * Sunrise mountain peak SVG for Motivation theme.
 */
export function MotivationSummitIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="44" cy="34" r="18" fill="url(#sunriseGrad)" fillOpacity="0.85" />
      <path d="M12 62L36 28L52 48L62 35L76 62H12Z" fill="#44403A" stroke="#F59E0B" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M36 28L42 38L34 40L30 36L36 28Z" fill="#FBBF24" fillOpacity="0.7" />
      <path d="M62 35L66 43L59 44L62 35Z" fill="#F59E0B" fillOpacity="0.6" />
      <defs>
        <radialGradient id="sunriseGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(44 34) rotate(90) scale(18)">
          <stop stopColor="#FBBF24" />
          <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/**
 * Brand logo emblem in Sidebar & AuthLayout — adapts per theme while keeping Normal clean.
 */
export function ThemeBrandEmblem({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const { theme } = useTheme();
  const dim =
    size === "lg"
      ? "h-12 w-12 rounded-[14px]"
      : size === "sm"
      ? "h-8 w-8 rounded-[10px]"
      : "h-9 w-9 rounded-[12px]";
  const iconDim = size === "lg" ? "h-6 w-6" : size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <div
      className={cn(
        dim,
        "bg-featured-bg text-featured-icon-text border border-featured-border/40 flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105 flex-shrink-0"
      )}
    >
      {theme === "ghost" ? (
        <Moon className={cn(iconDim, "text-accent")} aria-hidden="true" />
      ) : theme === "ghibli" ? (
        <Leaf className={cn(iconDim, "text-accent")} aria-hidden="true" />
      ) : theme === "anime" ? (
        <Sparkles className={cn(iconDim, "text-accent")} aria-hidden="true" />
      ) : theme === "motivation" ? (
        <Flame className={cn(iconDim, "text-accent")} aria-hidden="true" />
      ) : (
        <TrendingUp className={iconDim} aria-hidden="true" />
      )}
    </div>
  );
}

/**
 * Subtle, non-intrusive atmospheric scenery rendered behind the app or auth canvas.
 * Normal theme renders nothing to keep a pure minimalist SaaS interface.
 */
export function ThemeBackdrop({ variant = "app" }: { variant?: "app" | "auth" }) {
  const { theme } = useTheme();

  if (theme === "normal") return null;

  if (theme === "ghost") {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        {/* Soft midnight moonlight radial wash */}
        <div
          className="absolute -top-32 right-[12%] h-96 w-96 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #A78BFA 0%, transparent 70%)" }}
        />
        <div
          className="absolute bottom-[-8rem] left-[18%] h-80 w-80 rounded-full opacity-15 blur-3xl"
          style={{ background: "radial-gradient(circle, #8B5CF6 0%, transparent 70%)" }}
        />
        {/* Moon & subtle stars in upper right */}
        <svg
          className="absolute top-16 right-8 w-56 h-56 opacity-35 hidden sm:block"
          viewBox="0 0 220 220"
          fill="none"
        >
          <path
            d="M160 36C146 39 136 52 138 67C140 82 153 93 168 91C158 100 144 103 132 98C117 92 109 76 113 60C117 44 132 34 148 34C152 34 156 35 160 36Z"
            fill="#DDD6FE"
            fillOpacity="0.65"
          />
          <circle cx="88" cy="48" r="1.6" fill="#F5F3FF" />
          <circle cx="115" cy="24" r="1.2" fill="#C4B5FD" />
          <circle cx="192" cy="76" r="1.5" fill="#F5F3FF" />
          <circle cx="62" cy="96" r="1.1" fill="#A78BFA" />
          <path
            d="M28 134C28 127 34 122 41 122C43 116 49 112 56 112C65 112 72 118 73 127C79 128 84 132 84 138C84 144 79 148 72 148H36C31 148 28 142 28 134Z"
            fill="#302957"
            fillOpacity="0.55"
          />
        </svg>
        {/* Friendly floating ghost accent */}
        <div
          className={cn(
            "absolute animate-ghost-float opacity-25 hidden md:block",
            variant === "auth" ? "bottom-10 right-14 w-20 h-20" : "bottom-12 right-10 w-16 h-16"
          )}
        >
          <CuteGhostIllustration className="w-full h-full" />
        </div>
      </div>
    );
  }

  if (theme === "ghibli") {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        {/* Warm sunlit sky wash */}
        <div
          className="absolute -top-24 left-1/3 h-80 w-[32rem] rounded-full opacity-35 blur-3xl"
          style={{ background: "radial-gradient(circle, #EBCB91 0%, transparent 72%)" }}
        />
        {/* Countryside horizon mountains, lake & cottage silhouette */}
        <svg
          className="absolute bottom-0 inset-x-0 w-full h-44 opacity-45"
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 165C180 120 340 135 510 155C690 176 860 112 1060 132C1230 149 1350 138 1440 125V220H0V165Z"
            fill="#DCE9D5"
          />
          <path
            d="M0 185C240 160 440 198 690 178C920 160 1160 194 1440 168V220H0V185Z"
            fill="#C7DBC0"
            fillOpacity="0.7"
          />
          {/* Quiet lakeside reflection */}
          <ellipse cx="980" cy="198" rx="190" ry="12" fill="#B6D3D8" fillOpacity="0.45" />
          {/* Tiny countryside cottage */}
          <g transform="translate(1210 134)" opacity="0.65">
            <rect x="6" y="14" width="24" height="16" rx="1" fill="#F5F2E8" stroke="#416B4B" strokeWidth="1.2" />
            <path d="M2 15L18 4L34 15H2Z" fill="#B86C56" fillOpacity="0.75" />
            <rect x="15" y="21" width="5" height="9" fill="#416B4B" />
          </g>
        </svg>
      </div>
    );
  }

  if (theme === "anime") {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        {/* Soft pink-lavender-sky gradient glow */}
        <div
          className="absolute -top-28 right-[8%] h-96 w-96 rounded-full opacity-35 blur-3xl"
          style={{ background: "radial-gradient(circle, #F9A8D4 0%, transparent 70%)" }}
        />
        <div
          className="absolute bottom-[-6rem] left-[12%] h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #93C5FD 0%, transparent 70%)" }}
        />
        {/* Subtle Japanese evening skyline & Mount Fuji dusk silhouette */}
        <svg
          className="absolute bottom-0 inset-x-0 w-full h-40 opacity-35"
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 170L240 165L420 118L510 118L680 165L960 158L1160 136L1440 165V200H0V170Z"
            fill="url(#animeHorizonGrad)"
          />
          <defs>
            <linearGradient id="animeHorizonGrad" x1="0" y1="118" x2="1440" y2="200" gradientUnits="userSpaceOnUse">
              <stop stopColor="#DDD6FE" />
              <stop offset="0.5" stopColor="#FBCFE8" />
              <stop offset="1" stopColor="#BFDBFE" />
            </linearGradient>
          </defs>
        </svg>
        {/* Subtle top-right sakura branch */}
        <svg
          className="absolute top-16 right-0 w-52 h-36 opacity-35 hidden sm:block"
          viewBox="0 0 200 140"
          fill="none"
        >
          <path d="M200 18C160 28 126 42 94 64" stroke="#9333EA" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M148 35C138 48 128 58 118 72" stroke="#9333EA" strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="158" cy="28" r="5" fill="#F9A8D4" />
          <circle cx="134" cy="41" r="6" fill="#F472B6" fillOpacity="0.7" />
          <circle cx="116" cy="54" r="4.5" fill="#F9A8D4" />
          <circle cx="96" cy="64" r="5.5" fill="#FBCFE8" />
          <circle cx="122" cy="70" r="4" fill="#F9A8D4" />
        </svg>
        {/* Lightweight drifting sakura petals (only 6) */}
        {[
          { left: "18%", delay: "0s" },
          { left: "36%", delay: "3.5s" },
          { left: "58%", delay: "1.8s" },
          { left: "74%", delay: "6s" },
          { left: "86%", delay: "4.2s" },
          { left: "92%", delay: "8s" },
        ].map((p, idx) => (
          <span
            key={idx}
            className="absolute top-12 h-2.5 w-3.5 rounded-full bg-[#F9A8D4]/70 animate-sakura-fall hidden lg:block"
            style={{
              left: p.left,
              animationDelay: p.delay,
              borderRadius: "80% 10% 80% 10%",
            }}
          />
        ))}
      </div>
    );
  }

  // Motivation theme — bold sunrise horizon & mountain peaks
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <div
        className="absolute -top-28 right-[14%] h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #F59E0B 0%, transparent 70%)" }}
      />
      <svg
        className="absolute bottom-0 inset-x-0 w-full h-44 opacity-30"
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 175L260 110L480 155L740 86L980 145L1220 98L1440 160V200H0V175Z"
          fill="url(#motivationMountainGrad)"
        />
        <defs>
          <linearGradient id="motivationMountainGrad" x1="720" y1="86" x2="720" y2="200" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F59E0B" stopOpacity="0.45" />
            <stop offset="1" stopColor="#262626" stopOpacity="0.1" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/**
 * Financial Status & Theme Inspiration Card for DashboardPage.
 * Displays live savings/budget health without altering any calculations.
 */
export function FinancialStatusCard({
  summary,
  budgetAlerts,
  goalsCount,
  completedGoalsCount,
}: {
  summary: DashboardSummary;
  budgetAlerts: BudgetAlert[];
  goalsCount: number;
  completedGoalsCount: number;
}) {
  const { theme } = useTheme();
  const cfg = THEME_CONFIG[theme];

  const isHealthySavings = summary.savingsRate >= 20;
  const hasAlerts = budgetAlerts.length > 0;

  let statusTitle = "Balanced Financial Pace";
  let statusTone: "success" | "warning" | "info" = "info";

  if (summary.monthlyIncome === 0 && summary.monthlyExpenses === 0) {
    statusTitle = "Ready to Track This Month";
    statusTone = "info";
  } else if (hasAlerts) {
    statusTitle = `${budgetAlerts.length} Budget ${budgetAlerts.length === 1 ? "Alert" : "Alerts"} Need Attention`;
    statusTone = "warning";
  } else if (isHealthySavings) {
    statusTitle = "Strong Savings Momentum";
    statusTone = "success";
  } else if (summary.monthlySavings >= 0) {
    statusTitle = "Positive Monthly Cash Flow";
    statusTone = "success";
  } else {
    statusTitle = "Spending Exceeded Monthly Income";
    statusTone = "warning";
  }

  // Deterministic message selection based on theme & financial state
  const messageIdx = isHealthySavings ? 0 : hasAlerts ? 1 : summary.savingsRate > 0 ? 2 : 0;
  const themeMessage = cfg.statusMessages[messageIdx % cfg.statusMessages.length];

  const renderIllustration = () => {
    if (!cfg.hasIllustrations) return null;
    if (theme === "ghost") return <CuteGhostIllustration className="h-16 w-16 flex-shrink-0" />;
    if (theme === "ghibli") return <GhibliCompanionIllustration className="h-16 w-20 flex-shrink-0" />;
    if (theme === "anime") return <AnimeSakuraIllustration className="h-16 w-20 flex-shrink-0" />;
    if (theme === "motivation") return <MotivationSummitIllustration className="h-16 w-20 flex-shrink-0" />;
    return null;
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-4 min-w-0">
          {cfg.hasIllustrations ? (
            <div className="hidden xs:flex sm:flex items-center justify-center rounded-2xl bg-surface-subtle/80 p-1.5 border border-border/70">
              {renderIllustration()}
            </div>
          ) : (
            <div
              className={cn(
                "h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0",
                statusTone === "success"
                  ? "bg-success-light text-on-success-light"
                  : statusTone === "warning"
                  ? "bg-warning-light text-on-warning-light"
                  : "bg-primary-light text-primary-ink"
              )}
            >
              {statusTone === "warning" ? (
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
          )}

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={statusTone === "success" ? "success" : statusTone === "warning" ? "warning" : "info"}>
                {theme === "motivation" ? "Momentum Check" : "Financial Status"}
              </Badge>
              {goalsCount > 0 && (
                <Badge variant="default" className="gap-1">
                  <Award className="h-3 w-3 text-primary-ink" aria-hidden="true" />
                  {completedGoalsCount}/{goalsCount} Goals Achieved
                </Badge>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-bold text-text font-heading leading-snug">
              {statusTitle}
            </h3>
            <p className="text-sm text-text-secondary">
              {theme === "motivation" ? (
                <span className="font-semibold text-primary-ink">&ldquo;{themeMessage}&rdquo;</span>
              ) : (
                themeMessage
              )}
            </p>
          </div>
        </div>

        {/* Clean Milestone Readout */}
        <div className="flex items-center gap-4 sm:gap-6 flex-shrink-0 border-t sm:border-t-0 sm:border-l border-border pt-3 sm:pt-0 sm:pl-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted">Savings Rate</p>
            <p className="text-lg font-financial text-text mt-0.5">{summary.savingsRate.toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted">Active Alerts</p>
            <p
              className={cn(
                "text-lg font-financial mt-0.5",
                hasAlerts ? "text-warning" : "text-success"
              )}
            >
              {budgetAlerts.length}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

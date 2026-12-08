import type { ThemeId } from "../types";

export const THEME_IDS: readonly ThemeId[] = [
  "ghost",
  "ghibli",
  "normal",
  "anime",
  "motivation",
] as const;

export const DEFAULT_THEME: ThemeId = "normal";

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  label: string;
  emoji: string;
  tagline: string;
  description: string;
  isDark: boolean;
  hasIllustrations: boolean;
  swatches: {
    bg: string;
    surface: string;
    primary: string;
    accent: string;
    income: string;
    expense: string;
  };
  chartColors: {
    income: string;
    expenses: string;
    savings: string;
  };
  chartPalette: string[];
  statusMessages: string[];
}

export const THEME_CONFIG: Record<ThemeId, ThemeDefinition> = {
  ghost: {
    id: "ghost",
    name: "Ghost",
    label: "Ghost Theme",
    emoji: "👻",
    tagline: "Moonlit & Enchanting",
    description: "Deep midnight purple, glowing lavender accents, and friendly floating spirits.",
    isDark: true,
    hasIllustrations: true,
    swatches: {
      bg: "#17152B",
      surface: "#302957",
      primary: "#8B5CF6",
      accent: "#A78BFA",
      income: "#6EE7B7",
      expense: "#FB7185",
    },
    chartColors: {
      income: "#6EE7B7",
      expenses: "#FB7185",
      savings: "#A78BFA",
    },
    chartPalette: [
      "#A78BFA",
      "#6EE7B7",
      "#FB7185",
      "#C4B5FD",
      "#FCD34D",
      "#818CF8",
      "#34D399",
      "#F472B6",
    ],
    statusMessages: [
      "Quiet midnight clarity for mindful spending.",
      "Every coin tracked under the moonlight adds up.",
      "Steady finances, calm nights ahead.",
    ],
  },
  ghibli: {
    id: "ghibli",
    name: "Ghibli",
    label: "Ghibli Theme",
    emoji: "🌿",
    tagline: "Peaceful Countryside",
    description: "Warm cream paper, sage greens, and serene watercolor countryside calm.",
    isDark: false,
    hasIllustrations: true,
    swatches: {
      bg: "#F5F2E8",
      surface: "#FFFFFF",
      primary: "#416B4B",
      accent: "#EBCB91",
      income: "#3B7A4E",
      expense: "#B86C56",
    },
    chartColors: {
      income: "#416B4B",
      expenses: "#B86C56",
      savings: "#7DA87B",
    },
    chartPalette: [
      "#416B4B",
      "#8DB580",
      "#EBCB91",
      "#B86C56",
      "#5F8D6B",
      "#C99E5C",
      "#718071",
      "#A3C49A",
    ],
    statusMessages: [
      "Tend your savings like a quiet garden—patiently and steadily.",
      "Simple living and thoughtful choices keep your balance thriving.",
      "Peaceful financial rhythm, one day at a time.",
    ],
  },
  normal: {
    id: "normal",
    name: "Normal",
    label: "Normal Theme",
    emoji: "🤍",
    tagline: "Clean Modern SaaS",
    description: "Crisp neutral surfaces, cobalt blue precision, and distraction-free clarity.",
    isDark: false,
    hasIllustrations: false,
    swatches: {
      bg: "#F7F9FC",
      surface: "#FFFFFF",
      primary: "#2563EB",
      accent: "#DBEAFE",
      income: "#16A34A",
      expense: "#DC2626",
    },
    chartColors: {
      income: "#16A34A",
      expenses: "#DC2626",
      savings: "#2563EB",
    },
    chartPalette: [
      "#2563EB",
      "#16A34A",
      "#0EA5E9",
      "#F59E0B",
      "#DC2626",
      "#6366F1",
      "#64748B",
      "#14B8A6",
    ],
    statusMessages: [
      "Real-time cash flow, budget adherence, and goal tracking.",
      "Consistent monthly tracking keeps financial goals predictable.",
      "Review your category velocity and savings ratio below.",
    ],
  },
  anime: {
    id: "anime",
    name: "Anime",
    label: "Anime Theme",
    emoji: "🌸",
    tagline: "Sakura & Twilight",
    description: "Soft lavender skies, sakura pink gradients, and stylish Japanese dusk scenery.",
    isDark: false,
    hasIllustrations: true,
    swatches: {
      bg: "#F3EEFF",
      surface: "#FFFFFF",
      primary: "#A855F7",
      accent: "#F9A8D4",
      income: "#22A06B",
      expense: "#E76F91",
    },
    chartColors: {
      income: "#22A06B",
      expenses: "#E76F91",
      savings: "#A855F7",
    },
    chartPalette: [
      "#A855F7",
      "#EC4899",
      "#22A06B",
      "#38BDF8",
      "#F472B6",
      "#818CF8",
      "#E76F91",
      "#C084FC",
    ],
    statusMessages: [
      "Every season brings fresh milestones—stay aligned with your goals.",
      "Balanced budgets bloom into effortless savings.",
      "Bright clarity across every transaction and savings target.",
    ],
  },
  motivation: {
    id: "motivation",
    name: "Motivation",
    label: "Motivation Theme",
    emoji: "🔥",
    tagline: "Driven & Ambitious",
    description: "Bold charcoal surfaces, golden sunrise horizons, and goal-focused momentum.",
    isDark: true,
    hasIllustrations: true,
    swatches: {
      bg: "#171717",
      surface: "#33302C",
      primary: "#F59E0B",
      accent: "#FBBF24",
      income: "#22C55E",
      expense: "#EF4444",
    },
    chartColors: {
      income: "#22C55E",
      expenses: "#EF4444",
      savings: "#F59E0B",
    },
    chartPalette: [
      "#F59E0B",
      "#22C55E",
      "#FBBF24",
      "#EF4444",
      "#FB923C",
      "#38BDF8",
      "#A3E635",
      "#D4D4D4",
    ],
    statusMessages: [
      "Your Future Starts Today.",
      "Small Steps, Big Results.",
      "Save More. Achieve More.",
      "Discipline Creates Freedom.",
    ],
  },
};

export const THEME_LIST: ThemeDefinition[] = THEME_IDS.map((id) => THEME_CONFIG[id]);

export function isValidThemeId(value: unknown): value is ThemeId {
  return (
    typeof value === "string" &&
    (THEME_IDS as readonly string[]).includes(value)
  );
}

export function normalizeThemeId(value: unknown): ThemeId {
  return isValidThemeId(value) ? value : DEFAULT_THEME;
}

/**
 * Maps any 5-theme ID to a standard 'light' | 'dark' polarity
 * for compatibility with legacy DB constraints.
 */
export function getThemePolarity(themeId: ThemeId): "light" | "dark" {
  return THEME_CONFIG[themeId].isDark ? "dark" : "light";
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  AccentColorPreference,
  DashboardWidgetId,
  DateFormatPreference,
  LandingPagePreference,
  Preferences,
  TimeFormatPreference,
} from "@/types/preference.type";
import { useAuthStore } from "@/stores/auth.store";
import type { AxiosResponse } from "axios";

export type {
  AccentColorPreference,
  DashboardWidgetId,
  DateFormatPreference,
  LandingPagePreference,
  Preferences,
  TimeFormatPreference,
};

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatTime = (time: number) => {
  const hours = Math.floor(time / 3600);
  const minutes = Math.floor((time % 3600) / 60);
  const seconds = time % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
};

type AccentTokenSet = {
  primary: string;
  primaryForeground: string;
  ring: string;
  sidebarPrimary: string;
  sidebarPrimaryForeground: string;
};

const accentTokens: Record<Exclude<AccentColorPreference, "custom">, AccentTokenSet | null> = {
  default: null,
  blue: {
    primary: "oklch(0.58 0.214 259.815)",
    primaryForeground: "oklch(0.985 0 0)",
    ring: "oklch(0.58 0.214 259.815)",
    sidebarPrimary: "oklch(0.58 0.214 259.815)",
    sidebarPrimaryForeground: "oklch(0.985 0 0)",
  },
  emerald: {
    primary: "oklch(0.696 0.17 162.48)",
    primaryForeground: "oklch(0.145 0 0)",
    ring: "oklch(0.696 0.17 162.48)",
    sidebarPrimary: "oklch(0.696 0.17 162.48)",
    sidebarPrimaryForeground: "oklch(0.145 0 0)",
  },
  orange: {
    primary: "oklch(0.646 0.222 41.116)",
    primaryForeground: "oklch(0.145 0 0)",
    ring: "oklch(0.646 0.222 41.116)",
    sidebarPrimary: "oklch(0.646 0.222 41.116)",
    sidebarPrimaryForeground: "oklch(0.145 0 0)",
  },
  red: {
    primary: "oklch(0.646 0.222 41.116)",
    primaryForeground: "oklch(0.985 0 0)",
    ring: "oklch(0.646 0.222 41.116)",
    sidebarPrimary: "oklch(0.646 0.222 41.116)",
    sidebarPrimaryForeground: "oklch(0.985 0 0)",
  },
};

function normalizeHexColor(input: string) {
  const value = input.trim();
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (!match) return null;
  const hex = match[1]!.toLowerCase();
  if (hex.length === 3) {
    return `#${hex[0]!.repeat(2)}${hex[1]!.repeat(2)}${hex[2]!.repeat(2)}`;
  }
  return `#${hex}`;
}

function hexToRgb(hex: string) {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

function getReadableForeground(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const sr = r / 255;
  const sg = g / 255;
  const sb = b / 255;
  const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const rl = toLinear(sr);
  const gl = toLinear(sg);
  const bl = toLinear(sb);
  const luminance = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
  return luminance > 0.5 ? "#000000" : "#ffffff";
}

export const applyAccentColor = (
  accentColor: AccentColorPreference,
  customAccentColor?: string
) => {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  const tokens = accentColor === "custom" ? null : accentTokens[accentColor];

  if (accentColor === "custom") {
    const normalized = customAccentColor ? normalizeHexColor(customAccentColor) : null;
    if (!normalized) {
      root.style.removeProperty("--primary");
      root.style.removeProperty("--primary-foreground");
      root.style.removeProperty("--ring");
      root.style.removeProperty("--sidebar-primary");
      root.style.removeProperty("--sidebar-primary-foreground");
      return;
    }

    const foreground = getReadableForeground(normalized);
    root.style.setProperty("--primary", normalized);
    root.style.setProperty("--primary-foreground", foreground);
    root.style.setProperty("--ring", normalized);
    root.style.setProperty("--sidebar-primary", normalized);
    root.style.setProperty("--sidebar-primary-foreground", foreground);
    return;
  }

  if (!tokens) {
    root.style.removeProperty("--primary");
    root.style.removeProperty("--primary-foreground");
    root.style.removeProperty("--ring");
    root.style.removeProperty("--sidebar-primary");
    root.style.removeProperty("--sidebar-primary-foreground");
    return;
  }

  root.style.setProperty("--primary", tokens.primary);
  root.style.setProperty("--primary-foreground", tokens.primaryForeground);
  root.style.setProperty("--ring", tokens.ring);
  root.style.setProperty("--sidebar-primary", tokens.sidebarPrimary);
  root.style.setProperty(
    "--sidebar-primary-foreground",
    tokens.sidebarPrimaryForeground
  );
};

export const formatTimeOfDay = (date: Date, timeFormat: TimeFormatPreference) => {
  const hours = date.getHours();
  const minutes = date.getMinutes();

  if (timeFormat === "24h") {
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;
  }

  const hour12 = ((hours + 11) % 12) + 1;
  const meridiem = hours >= 12 ? "pm" : "am";
  return `${hour12.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}${meridiem}`;
};

export const formatDate = (date: Date, dateFormat: DateFormatPreference) => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  if (dateFormat === "ymd") {
    return `${year}-${month.toString().padStart(2, "0")}-${day
      .toString()
      .padStart(2, "0")}`;
  }

  const monthName = new Intl.DateTimeFormat(undefined, { month: "short" }).format(
    date
  );

  if (dateFormat === "dmy") {
    return `${day.toString().padStart(2, "0")} ${monthName} ${year}`;
  }

  return `${monthName} ${day.toString().padStart(2, "0")}, ${year}`;
};

/**
 * Extracts the access token from the 'Authorization' header of an Axios response
 * and updates the authentication store.
 *
 * @param response - The Axios response object containing headers.
 * @returns The extracted access token as a string, or undefined if the header is missing.
 *
 * Log a warning if the 'Authorization' header is missing or not a string.
 */
export const extractAndStoreAccessToken = (
  response: AxiosResponse
): string | undefined => {
  const authHeader = response.data.data.accessToken;

  if (!authHeader || typeof authHeader !== 'string') {
    console.warn('No Authorization header returned from login');
    return;
  }

  useAuthStore.setState({ accessToken: authHeader });
  return authHeader;
};

export const getRedirectUrl = (): string | null => {
  if (typeof window === 'undefined') return null;
  // Get the current domain from window.location
  const currentDomain = window.location.hostname;

  // Include the current domain along with any other allowed domains
  const allowedDomains = [currentDomain, 'anotherdomain.com'];

  let redirectPath: string | null = null;

  if (document.referrer) {
    try {
      const prevUrl = new URL(document.referrer);
      if (allowedDomains.includes(prevUrl.hostname)) {
        redirectPath = prevUrl.pathname;
      }
    } catch (error) {
      console.error(
        `Error parsing document.referrer: ${document.referrer}`,
        error
      );
    }
  }

  return redirectPath;
};


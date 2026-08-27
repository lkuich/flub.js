import {
  createContext,
  effect,
  provide,
  signal,
  useContext,
} from "../../src/index.js";
import type { Child, Signal } from "../../src/index.js";

type Theme = "night" | "paper";

interface ThemeService {
  readonly theme: Signal<Theme>;
  readonly toggle: () => void;
}

const ThemeContext = createContext<ThemeService>();
const storageKey = "flub-guide-theme";

function readTheme(): Theme {
  try {
    return localStorage.getItem(storageKey) === "night" ? "night" : "paper";
  } catch {
    return "paper";
  }
}

export function provideTheme(children: () => Child): Child {
  const theme = signal<Theme>(readTheme());
  const service: ThemeService = {
    theme,
    toggle: () => theme.set(theme() === "paper" ? "night" : "paper"),
  };

  effect(() => {
    const nextTheme = theme();
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem(storageKey, nextTheme);
    } catch {
      // Persistence is optional in restricted browsing contexts.
    }
  });

  return provide(ThemeContext, service, children);
}

export function useTheme(): ThemeService {
  const service = useContext(ThemeContext);
  if (!service) throw new Error("ThemeContext requires a provider.");
  return service;
}

"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { cn } from "cn";

const NEXT_THEME = { light: "dark", dark: "system", system: "light" } as const;

const THEME_ICON = {
  light: Sun,
  dark: Moon,
  system: Monitor,
} as const;

const emptySubscribe = () => () => {};

interface ThemeToggleProps {
  /** 词典化 aria 标签（Phase 8B） */
  labels: {
    toDark: string;
    toSystem: string;
    toLight: string;
    fallback: string;
  };
}

export function ThemeToggle({ labels }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  // 服务端快照 false / 客户端快照 true，规避 hydration 不匹配且无 effect
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <span
        aria-hidden
        className="inline-flex size-8 items-center justify-center"
      />
    );
  }

  const current = (theme ?? "system") as keyof typeof NEXT_THEME;
  const Icon = THEME_ICON[current] ?? Monitor;
  const ariaLabel =
    current === "light"
      ? labels.toDark
      : current === "dark"
        ? labels.toSystem
        : labels.toLight;

  // BLOG-THEME-TRANSITION：切换瞬间给 <html> 挂过渡类——色彩属性走 250ms
  // ease 过渡（globals.css .theme-transition），reduced-motion 下被全局守卫降级
  const switchTheme = () => {
    const root = document.documentElement;
    root.classList.add("theme-transition");
    setTheme(NEXT_THEME[current] ?? "light");
    window.setTimeout(() => root.classList.remove("theme-transition"), 350);
  };

  return (
    <button
      type="button"
      onClick={switchTheme}
      aria-label={ariaLabel || labels.fallback}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-sm text-muted-foreground",
        "transition-colors duration-(--duration-fast) hover:bg-accent-subtle hover:text-foreground",
        "focus-visible:outline-2 focus-visible:outline-ring"
      )}
    >
      <Icon className="size-4" />
    </button>
  );
}

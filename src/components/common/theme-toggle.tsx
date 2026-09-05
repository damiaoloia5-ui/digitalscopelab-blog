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

const THEME_LABEL = {
  light: "切换到深色模式",
  dark: "切换到跟随系统",
  system: "切换到浅色模式",
} as const;

const emptySubscribe = () => () => {};

export function ThemeToggle() {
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

  return (
    <button
      type="button"
      onClick={() => setTheme(NEXT_THEME[current] ?? "light")}
      aria-label={THEME_LABEL[current] ?? "切换主题"}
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

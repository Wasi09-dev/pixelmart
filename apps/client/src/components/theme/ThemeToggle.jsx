// Dark/Light theme toggle for the Navbar.
// Choice is stored in localStorage ("pixelmart-theme"); the inline script in
// layout.jsx applies it before first paint, this button flips it afterwards.
"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  // Start as light on server + first client render (no hydration mismatch),
  // then sync from the class the layout script already applied.
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function handleToggle() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.classList.toggle("light", !next);
    try {
      localStorage.setItem("pixelmart-theme", next ? "dark" : "light");
    } catch {
      // storage unavailable (private mode) - theme still applies for this visit
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light theme" : "Dark theme"}
      className="grid h-[42px] w-[42px] flex-none place-items-center rounded-xl border border-border bg-surface hover:border-primary hover:text-primary"
    >
      {isDark ? <Sun className="h-5 w-5 text-amber" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

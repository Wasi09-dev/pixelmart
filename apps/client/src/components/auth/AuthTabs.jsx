// Login / Register switcher at the top of the auth card.
// This is the "have an account / don't have an account" option.
// Keeps the ?redirect=... parameter when switching tabs.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function AuthTabs({ active }) {
  const [redirect, setRedirect] = useState("");

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("redirect");
    if (value && value.startsWith("/") && !value.startsWith("//")) setRedirect(`?redirect=${encodeURIComponent(value)}`);
  }, []);

  return (
    <div className="mb-[22px] grid grid-cols-2 gap-1 rounded-xl bg-surface2 p-1">
      <Link
        href={`/login${redirect}`}
        className={cn(
          "rounded-[9px] py-2.5 text-center font-extrabold text-muted",
          active === "login" && "bg-surface text-foreground shadow-card-sm"
        )}
      >
        Login
      </Link>
      <Link
        href={`/register${redirect}`}
        className={cn(
          "rounded-[9px] py-2.5 text-center font-extrabold text-muted",
          active === "register" && "bg-surface text-foreground shadow-card-sm"
        )}
      >
        Register
      </Link>
    </div>
  );
}

// User avatar with graceful fallback.
// Real image URLs (Google profile photo, imgbb, Unsplash...) load normally -
// referrerPolicy="no-referrer" avoids hotlink blocking some hosts apply.
// If the image is missing or fails to load, initials are shown instead of
// a broken-image icon.
"use client";

import { useEffect, useState } from "react";
import { getInitials } from "@/lib/format";

export default function UserAvatar({ src, name, className = "h-10 w-10 text-sm", bgColor }) {
  const [failed, setFailed] = useState(false);

  // A changed src (different user / updated photo) gets a fresh chance to load
  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${className} flex-none rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      style={bgColor ? { background: bgColor } : undefined}
      className={`${className} ${bgColor ? "" : "bg-primary"} grid flex-none place-items-center rounded-full font-extrabold text-white`}
    >
      {getInitials(name || "User")}
    </span>
  );
}

"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const preference = window.matchMedia(motionQuery);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

export function EventTrailer({ videoId, artwork, title, playLabel, language }: {
  videoId: string;
  artwork: string;
  title: string;
  playLabel: string;
  language: string;
}) {
  const reduced = useSyncExternalStore(subscribeToMotionPreference, () => window.matchMedia(motionQuery).matches, () => true);
  const [requested, setRequested] = useState(false);

  if (reduced && !requested) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-[#070710]">
        {artwork && <Image alt="" src={artwork} fill sizes="(min-width: 1024px) 60vw, 100vw" unoptimized className="object-cover opacity-45" />}
        <Button className="relative h-12 gap-2.5 rounded-full px-5 font-bold" onClick={() => setRequested(true)}>
          <Play aria-hidden="true" /> {playLabel}
        </Button>
      </div>
    );
  }

  const query = new URLSearchParams({ autoplay: "1", mute: "1", playsinline: "1", rel: "0", hl: language });

  return (
    <iframe
      className="absolute inset-0 size-full"
      src={`https://www.youtube-nocookie.com/embed/${videoId}?${query}`}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}

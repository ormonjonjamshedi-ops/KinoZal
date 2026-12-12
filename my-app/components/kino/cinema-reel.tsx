"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CinemaReel({ playLabel, pauseLabel }: { playLabel: string; pauseLabel: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const media = video.current;
    if (!media) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!preference.matches) void media.play().catch(() => {});

    function pauseForMotionPreference(event: MediaQueryListEvent) {
      if (event.matches) media?.pause();
    }

    preference.addEventListener("change", pauseForMotionPreference);
    return () => preference.removeEventListener("change", pauseForMotionPreference);
  }, []);

  function togglePlayback() {
    const media = video.current;
    if (!media) return;
    if (media.paused) void media.play().catch(() => {});
    else media.pause();
  }

  return (
    <>
      <video
        ref={video}
        id="cinema-reel"
        aria-hidden="true"
        className="absolute inset-0 -z-30 size-full object-cover object-[60%_53%] brightness-95 hue-rotate-[172deg] saturate-85"
        src="/kino/cinema-loop.mp4"
        poster="/kino/cinema-poster.jpg"
        loop
        muted
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <Button
        aria-controls="cinema-reel"
        aria-label={playing ? pauseLabel : playLabel}
        variant="outline"
        size="icon-lg"
        className="absolute top-5 right-5 z-10 size-11 rounded-full border-white/25 bg-black/45 text-white backdrop-blur-md sm:top-7 sm:right-8"
        onClick={togglePlayback}
      >
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </Button>
    </>
  );
}

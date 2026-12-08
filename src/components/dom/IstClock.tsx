"use client";

import { useEffect, useState } from "react";

/** Live time in India (IST), ticking every second while `on` */
export default function IstClock({ on = true, seconds = true }: { on?: boolean; seconds?: boolean }) {
  const [now, setNow] = useState("");
  useEffect(() => {
    if (!on) return;
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      ...(seconds ? { second: "2-digit" } : {}),
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [on, seconds]);
  return <span suppressHydrationWarning>{now || (seconds ? "--:--:--" : "--:--")}</span>;
}

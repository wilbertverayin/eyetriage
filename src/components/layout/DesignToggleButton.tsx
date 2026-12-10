"use client";

import * as React from "react";
import { Palette } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CLASSIC_FONTS_HREF, DESIGN_STORAGE_KEY } from "@/lib/design";

function loadClassicFonts() {
  if (document.getElementById("classic-fonts")) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = CLASSIC_FONTS_HREF;
  link.id = "classic-fonts";
  document.head.appendChild(link);
}

export function DesignToggleButton() {
  const [classic, setClassic] = React.useState(false);

  React.useEffect(() => {
    setClassic(document.documentElement.dataset.design === "classic");
  }, []);

  const toggle = () => {
    const next = !classic;
    if (next) {
      loadClassicFonts();
      document.documentElement.dataset.design = "classic";
    } else {
      delete document.documentElement.dataset.design;
    }
    try {
      if (next) localStorage.setItem(DESIGN_STORAGE_KEY, "classic");
      else localStorage.removeItem(DESIGN_STORAGE_KEY);
    } catch {
      // Private mode: the choice lasts until reload.
    }
    setClassic(next);
  };

  const label = classic ? "Use the new design" : "Use the classic design";
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={label} aria-pressed={classic} title={label}>
      <Palette className="h-[1.2rem] w-[1.2rem]" />
      <span className="sr-only">{label}</span>
    </Button>
  );
}

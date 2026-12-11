"use client";

import * as React from "react";
import { Palette } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DESIGN_STORAGE_KEY, DEFAULT_DESIGN, FAVICON, NEW_FONTS_HREF, type Design } from "@/lib/design";

function applyDesign(design: Design) {
  const root = document.documentElement;
  if (design === "classic") {
    root.dataset.design = "classic";
  } else {
    delete root.dataset.design;
    if (!document.getElementById("new-fonts")) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = NEW_FONTS_HREF;
      link.id = "new-fonts";
      document.head.appendChild(link);
    }
  }
  const icon = document.getElementById("app-icon") as HTMLLinkElement | null;
  if (icon) icon.href = FAVICON[design];
}

export function DesignToggleButton() {
  const [design, setDesign] = React.useState<Design>(DEFAULT_DESIGN);

  React.useEffect(() => {
    const current: Design = document.documentElement.dataset.design === "classic" ? "classic" : "new";
    setDesign(current);
    applyDesign(current);
  }, []);

  const toggle = () => {
    const next: Design = design === "classic" ? "new" : "classic";
    applyDesign(next);
    try {
      if (next === DEFAULT_DESIGN) localStorage.removeItem(DESIGN_STORAGE_KEY);
      else localStorage.setItem(DESIGN_STORAGE_KEY, next);
    } catch {
      // Private mode: the choice lasts until reload.
    }
    setDesign(next);
  };

  const label = design === "classic" ? "Use the new design" : "Use the classic design";
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={label} aria-pressed={design === "new"} title={label}>
      <Palette className="h-[1.2rem] w-[1.2rem]" />
      <span className="sr-only">{label}</span>
    </Button>
  );
}

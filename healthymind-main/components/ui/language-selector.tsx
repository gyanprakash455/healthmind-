"use client";

import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export function LanguageSelector() {
  const [lang, setLang] = useState("EN");

  const toggleLang = () => {
    setLang(lang === "EN" ? "ES" : "EN");
  };

  return (
    <Button variant="ghost" size="sm" onClick={toggleLang} className="rounded-full gap-1.5 font-medium">
      <Globe className="size-4" /> {lang}
    </Button>
  );
}

import { useState, useEffect } from "react";
import { HelpCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ModuleHelpProps {
  moduleId: string;
  text: string;
}

export function ModuleHelp({ moduleId, text }: ModuleHelpProps) {
  const storageKey = `help-dismissed-${moduleId}`;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(storageKey);
    setVisible(dismissed !== "true");
  }, [storageKey]);

  function dismiss() {
    localStorage.setItem(storageKey, "true");
    setVisible(false);
  }

  function show() {
    localStorage.removeItem(storageKey);
    setVisible(true);
  }

  if (!visible) {
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={show}
        className="h-8 w-8 text-muted-foreground"
        title="Help"
      >
        <HelpCircle className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <div className="rounded-lg border bg-muted/50 px-4 py-3 text-sm text-muted-foreground flex items-start gap-3">
      <HelpCircle className="h-4 w-4 mt-0.5 shrink-0" />
      <p className="flex-1 whitespace-pre-line">{text}</p>
      <Button
        variant="ghost"
        size="icon"
        onClick={dismiss}
        className="h-6 w-6 shrink-0"
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  );
}

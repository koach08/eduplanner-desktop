import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useTranslations } from "@/hooks/use-translations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { ModuleHelp } from "@/components/shared/module-help";
import { useSetInstitutionType } from "@/hooks/use-institution-type";
import type { PresetId, TermKey, TerminologyConfig } from "@/lib/terminology";
import {
  TERM_KEYS,
  getPresetTerms,
  parseTerminology,
  serializeTerminology,
} from "@/lib/terminology";

const PRESETS: PresetId[] = ["k12", "university", "vocational", "cram_school", "custom"];

export function SettingsPage() {
  const t = useTranslations("nav");
  const st = useTranslations("settings_page");
  const ht = useTranslations("help");
  const { i18n } = useTranslation();
  const setGlobalInstitutionType = useSetInstitutionType();
  const [name, setName] = useState("");
  const [locale, setLocale] = useState("en");
  const [terminologyConfig, setTerminologyConfig] = useState<TerminologyConfig>({
    preset: "k12",
    terms: getPresetTerms("k12", "en"),
  });

  useEffect(() => {
    window.api.settings.getUser().then((user) => {
      if (user) {
        setName(user.name);
        setLocale(user.locale);
        const config = parseTerminology(user.terminology ?? null, user.locale);
        setTerminologyConfig(config);
      }
    });
  }, []);

  function handlePresetChange(preset: PresetId) {
    if (preset === "custom") {
      // Start custom from current terms
      setTerminologyConfig({ preset: "custom", terms: { ...terminologyConfig.terms } });
    } else {
      setTerminologyConfig({
        preset,
        terms: getPresetTerms(preset, locale),
      });
    }
  }

  function handleTermChange(key: TermKey, value: string) {
    setTerminologyConfig((prev) => ({
      ...prev,
      terms: { ...prev.terms, [key]: value },
    }));
  }

  async function handleSave() {
    const terminology = serializeTerminology(terminologyConfig);
    // Map preset to institutionType for backward compat
    const institutionType = terminologyConfig.preset === "custom" ? "k12" : terminologyConfig.preset;
    await window.api.settings.updateUser({ name, locale, institutionType, terminology });
    await i18n.changeLanguage(locale);
    setGlobalInstitutionType(institutionType);
    // Force reload to update terminology context
    window.location.reload();
  }

  async function handleExport() {
    const data = await window.api.settings.exportData();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `eduplanner-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported");
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold flex-1">{t("settings")}</h1>
        <ModuleHelp moduleId="settings" text={ht("settings")} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{st("profile")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Language</Label>
            <select
              value={locale}
              onChange={(e) => {
                const newLocale = e.target.value;
                setLocale(newLocale);
                // Update terms for the new locale if not custom
                if (terminologyConfig.preset !== "custom") {
                  const preset = terminologyConfig.preset as Exclude<PresetId, "custom">;
                  setTerminologyConfig({
                    preset,
                    terms: getPresetTerms(preset, newLocale),
                  });
                }
              }}
              className="w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="en">English</option>
              <option value="ja">日本語</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{st("terminology")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>{st("institutionType")}</Label>
            <div className="grid grid-cols-5 gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handlePresetChange(preset)}
                  className={`rounded-md border px-3 py-2 text-sm transition-colors ${
                    terminologyConfig.preset === preset
                      ? "border-primary bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  {st(preset as "k12")}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {TERM_KEYS.map((key) => (
              <div key={key} className="space-y-1">
                <Label className="text-xs text-muted-foreground">
                  {st(`termLabel_${key}` as "termLabel_learner")}
                </Label>
                <Input
                  value={terminologyConfig.terms[key]}
                  onChange={(e) => handleTermChange(key, e.target.value)}
                  disabled={terminologyConfig.preset !== "custom"}
                  className="h-8 text-sm"
                />
              </div>
            ))}
          </div>

          <Button onClick={handleSave}>{locale === "ja" ? "保存" : "Save"}</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{st("data")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {st("exportDescription")}
          </p>
          <Button variant="outline" onClick={handleExport}>
            Export Data
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

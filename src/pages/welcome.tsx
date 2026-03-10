import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap } from "lucide-react";

export function WelcomePage() {
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const [name, setName] = useState("");
  const [locale, setLocale] = useState("en");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await window.api.settings.updateUser({
      name: name || "Teacher",
      locale,
    });
    await i18n.changeLanguage(locale);
    navigate("/");
  }

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <GraduationCap className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="text-2xl">Welcome to EduPlanner</CardTitle>
          <p className="text-muted-foreground">
            Let's set up your profile
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Your Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Teacher"
              />
            </div>
            <div className="space-y-2">
              <Label>Language</Label>
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="en">English</option>
                <option value="ja">日本語</option>
              </select>
            </div>
            <Button type="submit" className="w-full">
              Get Started
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Globe } from "lucide-react";

export function Header() {
  const { i18n } = useTranslation();
  const [userName, setUserName] = useState("");

  useEffect(() => {
    window.api.settings.getUser().then((user) => {
      if (user) setUserName(user.name);
    });
  }, []);

  const switchLocale = async (newLocale: string) => {
    await i18n.changeLanguage(newLocale);
    await window.api.settings.updateUser({ locale: newLocale });
  };

  const initials = userName
    ? userName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <header className="flex h-14 items-center gap-2 border-b px-4">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-6" />

      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <Globe className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => switchLocale("en")}>
              English {i18n.language === "en" && "•"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => switchLocale("ja")}>
              日本語 {i18n.language === "ja" && "•"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Link to="/settings">
          <Avatar className="h-8 w-8 cursor-pointer">
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
        </Link>
      </div>
    </header>
  );
}

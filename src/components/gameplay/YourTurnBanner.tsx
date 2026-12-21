import { useEffect } from "react";
import { useTranslation } from "react-i18next";

export function YourTurnBanner() {
  const { t } = useTranslation();
  const label = t("coop.your_turn");

  useEffect(() => {
    const title = document.title;
    document.title = `🔴 ${label}`;
    navigator.vibrate?.([150, 80, 150]);
    return () => {
      document.title = title;
    };
  }, [label]);

  return (
    <div className="your-turn" role="status">
      <strong>🎙️ {label}</strong>
      <span>{t("coop.your_turn_hint")}</span>
    </div>
  );
}

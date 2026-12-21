import { useTranslation } from "react-i18next";

export function LongwaveAppTitle() {
  const { t } = useTranslation();
  return <h1 className="title">{t("title.longwave")}</h1>;
}

import { useTranslation } from "react-i18next";

export function CommonFooter() {
  const { t } = useTranslation();

  return (
    <footer className="footer">
      <p>
        <Link href="https://www.wavelength.zone" text="Wavelength" />{" "}
        {t("commonfooter.developed_by")}{" "}
        <Link
          href="https://github.com/cynicaloptimist/longwave"
          text={t("commonfooter.adapted_for_web")}
        />{" "}
        {t("commonfooter.adapted_for_web_by")}
      </p>
      {/* The author's links keep their referrer. */}
      {/* eslint-disable react/jsx-no-target-blank */}
      <a target="_blank" href="https://www.patreon.com/improvedinitiative">
        {t("commonfooter.support_patreon")}
      </a>
      {" · "}
      <a target="_blank" href="https://amzn.to/44WVTuT">
        {t("commonfooter.buy_game")}
      </a>
      {/* eslint-enable react/jsx-no-target-blank */}
    </footer>
  );
}

function Link(props: { href: string; text: string }) {
  return (
    <a href={props.href} target="_blank" rel="noopener noreferrer">
      {props.text}
    </a>
  );
}

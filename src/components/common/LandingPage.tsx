import { useState } from "react";
import { useHistory } from "react-router-dom";
import { RandomFourCharacterString } from "../../state/RandomFourCharacterString";
import { CenteredColumn, CenteredRow } from "./LayoutElements";
import { Spectrum } from "./Spectrum";
import { Button } from "./Button";
import { LongwaveAppTitle } from "./Title";

import { useTranslation } from "react-i18next";
import { allLanguages } from "../../i18n";
import { faLanguage } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Tippy from "@tippyjs/react";

export function LandingPage() {
  const { t } = useTranslation();

  const [position, setPosition] = useState(14);
  const history = useHistory();
  return (
    <CenteredColumn>
      <LongwaveAppTitle />
      <div style={{ width: "100%", maxWidth: 420 }}>
        <Spectrum
          spectrumCard={[t("landingpage.demo_left"), t("landingpage.demo_right")]}
          handleValue={position}
          targetValue={13}
          onChange={setPosition}
        />
      </div>
      <CenteredRow>
        <Button
          text={t("landingpage.create_room")}
          onClick={() => {
            history.push("/" + RandomFourCharacterString());
          }}
        />
        <LanguageMenu />
      </CenteredRow>
      <p className="lead">
        <strong>{t("landingpage.longwave")}</strong>{" "}
        {t("landingpage.adaptation")} <em>{t("landingpage.wavelength")}</em>.{" "}
        {t("landingpage.best_enjoyed")}
      </p>
    </CenteredColumn>
  );
}

const languageNames: { [code: string]: string } = {
  en: "English",
  de: "Deutsch",
  fr: "Français",
  "pt-BR": "Português",
  it: "Italiano",
  es: "Español",
};

function LanguageMenu() {
  const { t, i18n } = useTranslation();
  return (
    <Tippy
      interactive
      placement="bottom"
      trigger="click"
      content={
        <div className="menu">
          {allLanguages.map((language) => (
            <button
              key={language}
              type="button"
              onClick={() => i18n.changeLanguage(language)}
            >
              {languageNames[language] ?? language}
            </button>
          ))}
        </div>
      }
    >
      <button
        type="button"
        className="icon-btn"
        aria-label={t("roomidheader.switch_language_header")}
      >
        <FontAwesomeIcon icon={faLanguage} />
      </button>
    </Tippy>
  );
}

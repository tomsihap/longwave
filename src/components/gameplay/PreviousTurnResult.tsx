import { TurnSummaryModel } from "../../state/GameState";
import { Spectrum } from "../common/Spectrum";
import { Clue } from "../common/Clue";

import { useTranslation } from "react-i18next";

export function PreviousTurnResult(props: TurnSummaryModel) {
  const { t } = useTranslation();
  return (
    <section className="panel previous">
      <div className="team-name">{t("previousturnresult.previous_game")}</div>
      <Spectrum
        spectrumCard={props.spectrumCard}
        handleValue={props.guess}
        targetValue={props.spectrumTarget}
      />
      <Clue
        label={t("previousturnresult.player_clue", {
          givername: props.clueGiverName,
        })}
        clue={props.clue}
      />
    </section>
  );
}

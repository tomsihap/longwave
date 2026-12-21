import { TurnSummaryModel } from "../../state/GameState";
import { RoundDial } from "./RoundDial";
import { Clue } from "../common/Clue";

import { useTranslation } from "react-i18next";

export function PreviousTurnResult(props: TurnSummaryModel) {
  const { t } = useTranslation();
  return (
    <section className="panel previous">
      <div className="team-name">{t("previousturnresult.previous_game")}</div>
      <RoundDial
        spectrumCard={props.spectrumCard}
        target={props.spectrumTarget}
        average={props.guess}
        positions={props.positions}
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

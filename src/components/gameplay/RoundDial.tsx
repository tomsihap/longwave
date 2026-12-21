import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { GameModelContext } from "../../state/GameModelContext";
import { Spectrum } from "../common/Spectrum";

/** A finished round: the target, the average and everyone's own arrow. */
export function RoundDial(props: {
  spectrumCard: [string, string];
  target: number;
  average: number;
  positions?: { [playerId: string]: number };
}) {
  const { t } = useTranslation();
  const { gameState, localPlayer } = useContext(GameModelContext);
  const positions = props.positions ?? {};
  const own = positions[localPlayer.id];
  const others = Object.keys(positions)
    .filter((id) => id !== localPlayer.id && gameState.players[id])
    .map((id) => ({
      id,
      name: gameState.players[id].name,
      value: positions[id],
    }));

  return (
    <>
      <Spectrum
        spectrumCard={props.spectrumCard}
        targetValue={props.target}
        handleValue={own}
        averageValue={props.average}
        otherValues={others}
      />
      <div className="legend">
        {own !== undefined && (
          <span>
            <i className="legend-own" /> {t("round.own_arrow")}
          </span>
        )}
        <span>
          <i className="legend-average" /> {t("round.average")}
        </span>
        {others.length > 0 && (
          <span>
            <i className="legend-other" />{" "}
            {others.map(({ name }) => name).join(", ")}
          </span>
        )}
      </div>
    </>
  );
}

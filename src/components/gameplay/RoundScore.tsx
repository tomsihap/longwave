import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { RoundPoints } from "../../state/CoopGame";
import { GameModelContext } from "../../state/GameModelContext";
import { GameType } from "../../state/GameState";
import { GetScore } from "../../state/GetScore";

/** Without teams: the player's own points first, then the group's. */
export function RoundScore() {
  const { t } = useTranslation();
  const { gameState, localPlayer } = useContext(GameModelContext);
  const isClueGiver = localPlayer.id === gameState.clueGiver;
  const ownPoints = RoundPoints(gameState, localPlayer.id);
  const groupPoints = GetScore(gameState.spectrumTarget, gameState.guess);

  return (
    <>
      {ownPoints === null ? (
        <div className="note">{t("round.not_played")}</div>
      ) : (
        <div className="result">
          {t("round.own_points", { points: ownPoints })}
        </div>
      )}
      {isClueGiver && <div className="note">{t("round.host_rule")}</div>}
      <div className="note">
        {t(
          gameState.gameType === GameType.Cooperative
            ? "round.shared_points"
            : "round.average_points",
          { points: groupPoints }
        )}
      </div>
    </>
  );
}

import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { CardsRemaining, RankPlayers, RoundPoints } from "../../state/CoopGame";
import { GameModelContext } from "../../state/GameModelContext";
import { RoundPhase } from "../../state/GameState";
import { PlayerRow } from "./Scoreboard";

const MEDALS = ["🥇", "🥈", "🥉"];

export function Leaderboard() {
  const { t } = useTranslation();
  const { gameState } = useContext(GameModelContext);
  const cardsRemaining = CardsRemaining(gameState);
  const roundOver = gameState.roundPhase === RoundPhase.ViewScore;
  const gameOver = roundOver && gameState.finished;

  return (
    <section className="panel">
      <strong>
        {gameOver ? t("coop.final_ranking") : t("coop.ranking")}
      </strong>
      {!gameOver && (
        <div className="note">
          {cardsRemaining === 0
            ? t("scoreboard.last_card")
            : t("scoreboard.card_remaining") + ": " + cardsRemaining}
        </div>
      )}
      <div className="ranking-head">
        {roundOver && <span>{t("round.this_round")}</span>}
        <span>{t("round.total")}</span>
      </div>
      <ol className={gameOver ? "ranking ranking--final" : "ranking"}>
        {RankPlayers(gameState).map(({ id, rank, score }) => {
          const gain = roundOver ? RoundPoints(gameState, id) : null;
          return (
            <li
              key={id}
              className={
                id === gameState.clueGiver && !gameOver ? "ranking-active" : ""
              }
            >
              <span className="ranking-rank">
                {(gameOver && MEDALS[rank - 1]) || rank}
              </span>
              <PlayerRow playerId={id} />
              <span className="ranking-gain">
                {gain !== null && `+${gain}`}
              </span>
              <span className="ranking-score">{score}</span>
            </li>
          );
        })}
      </ol>
      <div className="note">
        {t("scoreboard.coop_score")}: {gameState.coopScore}{" "}
        {t("viewscore.points")}
      </div>
    </section>
  );
}

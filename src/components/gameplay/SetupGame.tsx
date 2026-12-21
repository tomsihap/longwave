import React from "react";
import { GameType, RoundPhase } from "../../state/GameState";
import { CenteredColumn } from "../common/LayoutElements";
import { Button } from "../common/Button";
import { LongwaveAppTitle } from "../common/Title";
import { useContext } from "react";
import { GameModelContext } from "../../state/GameModelContext";
import {
  CardsPerPlayer,
  MAX_CARDS_PER_PLAYER,
  TotalTurns,
} from "../../state/CoopGame";
import { NewRound } from "../../state/NewRound";

import { useTranslation } from "react-i18next";

export function SetupGame() {
  const { t } = useTranslation();
  const cardsTranslation = useTranslation("spectrum-cards");
  const { gameState, setGameState, localPlayer } = useContext(GameModelContext);

  const cardsPerPlayer = CardsPerPlayer(gameState);

  const startGame = (gameType: GameType) => {
    if (gameType === GameType.Teams) {
      setGameState({
        roundPhase: RoundPhase.PickTeams,
        gameType,
      });
    } else {
      setGameState({
        ...NewRound(localPlayer.id, gameState, cardsTranslation.t),
        gameType,
      });
    }
  };

  return (
    <CenteredColumn>
      <LongwaveAppTitle />
      <div className="stack">
        <Button
          text={t("setupgame.standard_game")}
          onClick={() => startGame(GameType.Teams)}
        />
        <Button
          text={t("setupgame.coop_game")}
          onClick={() => startGame(GameType.Cooperative)}
        />
        <div className="panel coop-setup">
          <div>{t("coop.cards_per_player")}</div>
          <div className="stepper">
            <button
              type="button"
              className="icon-btn"
              aria-label="−1"
              disabled={cardsPerPlayer <= 1}
              onClick={() => setGameState({ cardsPerPlayer: cardsPerPlayer - 1 })}
            >
              −
            </button>
            <output>{cardsPerPlayer}</output>
            <button
              type="button"
              className="icon-btn"
              aria-label="+1"
              disabled={cardsPerPlayer >= MAX_CARDS_PER_PLAYER}
              onClick={() => setGameState({ cardsPerPlayer: cardsPerPlayer + 1 })}
            >
              +
            </button>
          </div>
          <div className="note">
            {t("coop.total_turns", {
              players: Object.keys(gameState.players).length,
              turns: TotalTurns(gameState),
            })}
          </div>
        </div>
        <Button
          text={t("setupgame.free_game")}
          onClick={() => startGame(GameType.Freeplay)}
        />
      </div>
      <div className="players">
        {Object.keys(gameState.players).map((id) => (
          <span key={id} className="chip">
            {gameState.players[id].name}
          </span>
        ))}
      </div>
    </CenteredColumn>
  );
}

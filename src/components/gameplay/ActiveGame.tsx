import React from "react";
import { RoundPhase, GameType, Team } from "../../state/GameState";
import { GiveClue } from "./GiveClue";
import { MakeGuess } from "./MakeGuess";
import { ViewScore } from "./ViewScore";
import { JoinTeam } from "./JoinTeam";
import { Scoreboard } from "./Scoreboard";
import { SetupGame } from "./SetupGame";
import { CounterGuess } from "./CounterGuess";
import { useContext } from "react";
import { GameModelContext } from "../../state/GameModelContext";
import { PreviousTurnResult } from "./PreviousTurnResult";
import { useTranslation } from "react-i18next";
import { Button } from "../common/Button";
import { CenteredColumn } from "../common/LayoutElements";
import { NewRound } from "../../state/NewRound";
import { NextClueGiver } from "../../state/NextClueGiver";

export function ActiveGame() {
  const { t } = useTranslation();
  const cardsTranslation = useTranslation("spectrum-cards");
  const { gameState, localPlayer, clueGiver, setGameState } = useContext(GameModelContext);

  if (gameState.roundPhase === RoundPhase.SetupGame) {
    return <SetupGame />;
  }

  if (
    gameState.gameType === GameType.Teams &&
    (gameState.roundPhase === RoundPhase.PickTeams ||
      localPlayer.team === Team.Unset)
  ) {
    return <JoinTeam />;
  }

  return (
    <>
      {gameState.roundPhase === RoundPhase.GiveClue && <GiveClue />}
      {gameState.roundPhase === RoundPhase.MakeGuess && <MakeGuess />}
      {gameState.roundPhase === RoundPhase.CounterGuess && <CounterGuess />}
      {gameState.roundPhase === RoundPhase.ViewScore && <ViewScore />}
      {!clueGiver && gameState.roundPhase > RoundPhase.GiveClue && (
        // The clue giver was removed mid-round: start over with someone else.
        <CenteredColumn>
          <Button
            text={t("viewscore.draw_next_card")}
            onClick={() =>
              setGameState(
                NewRound(
                  (gameState.gameType === GameType.Cooperative &&
                    NextClueGiver(gameState)) ||
                    localPlayer.id,
                  gameState,
                  cardsTranslation.t
                )
              )
            }
          />
        </CenteredColumn>
      )}
      <Scoreboard />
      {gameState.previousTurn && (
        <PreviousTurnResult {...gameState.previousTurn} />
      )}
    </>
  );
}

import React, { useContext } from "react";
import { GetScore } from "../../state/GetScore";
import { CenteredColumn, CenteredRow } from "../common/LayoutElements";
import { RoundDial } from "./RoundDial";
import { RoundScore } from "./RoundScore";
import { Clue } from "../common/Clue";
import { Button } from "../common/Button";
import {
  GameType,
  Team,
  InitialGameState,
  TeamName,
  TeamReverse,
} from "../../state/GameState";
import { GameModelContext } from "../../state/GameModelContext";
import { NewRound } from "../../state/NewRound";
import { NextClueGiver } from "../../state/NextClueGiver";
import { AutoNextTurn } from "./AutoNextTurn";
import { RankPlayers } from "../../state/CoopGame";
import { Info } from "../common/Info";

import { useTranslation } from "react-i18next";

export function ViewScore() {
  const { t } = useTranslation();
  const { gameState, clueGiver, spectrumCard } = useContext(GameModelContext);

  if (!clueGiver) {
    return null;
  }

  if (gameState.skipped) {
    return (
      <CenteredColumn>
        <div className="subtitle">
          {t("coop.turn_skipped", { name: clueGiver.name })}
        </div>
        <NextTurnOrEndGame />
      </CenteredColumn>
    );
  }

  const score = GetScore(gameState.spectrumTarget, gameState.guess);

  const wasCounterGuessCorrect =
    (gameState.counterGuess === "left" &&
      gameState.spectrumTarget < gameState.guess) ||
    (gameState.counterGuess === "right" &&
      gameState.spectrumTarget > gameState.guess);

  return (
    <div>
      <RoundDial
        spectrumCard={spectrumCard}
        target={gameState.spectrumTarget}
        average={gameState.guess}
        positions={gameState.lastPositions}
      />
      <CenteredColumn>
        <Clue
          label={t("viewscore.player_clue", { givername: clueGiver.name })}
          clue={gameState.clue}
        />
        {gameState.gameType === GameType.Teams ? (
          <>
            <div className="note">
              {TeamName(clueGiver.team, t)} · {t("round.average")}
            </div>
            <div className="result">
              {t("viewscore.score")}: {score} {t("viewscore.points")}!
            </div>
            <div className="note">
              {TeamName(TeamReverse(clueGiver.team), t)} {t("viewscore.got")}{" "}
              {wasCounterGuessCorrect
                ? t("viewscore.1_point_correct_guess")
                : t("viewscore.0_point_wrong_guess")}
            </div>
          </>
        ) : (
          <RoundScore />
        )}
        <NextTurnOrEndGame />
      </CenteredColumn>
    </div>
  );
}

function NextTurnOrEndGame() {
  const { t, i18n } = useTranslation();
  const cardsTranslation = useTranslation("spectrum-cards");
  const { gameState, localPlayer, clueGiver, setGameState } =
    useContext(GameModelContext);

  if (!clueGiver) {
    return null;
  }

  const resetButton = (
    <Button
      text={t("viewscore.reset_game")}
      onClick={() => {
        setGameState({
          ...InitialGameState(i18n.language),
          deckSeed: gameState.deckSeed,
          deckIndex: gameState.deckIndex,
          cardsPerPlayer: gameState.cardsPerPlayer,
        });
      }}
    />
  );

  if (gameState.leftScore >= 10 && gameState.leftScore > gameState.rightScore) {
    return (
      <>
        <div className="winner">
          {t("viewscore.winning_team", { winnerteam: TeamName(Team.Left, t) })}
        </div>
        {resetButton}
      </>
    );
  }

  if (
    gameState.rightScore >= 10 &&
    gameState.rightScore > gameState.leftScore
  ) {
    return (
      <>
        <div className="winner">
          {t("viewscore.winning_team", { winnerteam: TeamName(Team.Right, t) })}
        </div>
        {resetButton}
      </>
    );
  }

  if (
    gameState.gameType === GameType.Cooperative &&
    gameState.finished
  ) {
    return (
      <>
        <div className="winner">{t("viewscore.game_finished")}</div>
        <div className="subtitle">
          🏆{" "}
          {RankPlayers(gameState)
            .filter(({ rank }) => rank === 1)
            .map(({ name }) => name)
            .join(" & ")}
        </div>
        {resetButton}
      </>
    );
  }

  if (gameState.gameType === GameType.Cooperative) {
    const nextGiver = NextClueGiver(gameState);
    if (nextGiver === null) {
      return resetButton;
    }
    return (
      <>
        <div className="note">
          {t("coop.next_giver", { name: gameState.players[nextGiver].name })}
        </div>
        <AutoNextTurn
          onNext={() =>
            setGameState(NewRound(nextGiver, gameState, cardsTranslation.t))
          }
        />
      </>
    );
  }

  const score = GetScore(gameState.spectrumTarget, gameState.guess);

  const scoringTeamString = TeamName(clueGiver.team, t);

  let bonusTurn = false;

  const nextTeam = (() => {
    if (gameState.gameType !== GameType.Teams) {
      return Team.Unset;
    }

    if (score === 4) {
      if (
        gameState.leftScore < gameState.rightScore &&
        clueGiver.team === Team.Left
      ) {
        bonusTurn = true;
        return Team.Left;
      }
      if (
        gameState.rightScore < gameState.leftScore &&
        clueGiver.team === Team.Right
      ) {
        bonusTurn = true;
        return Team.Right;
      }
    }

    return TeamReverse(clueGiver.team);
  })();

  const eligibleToDraw = (() => {
    if (clueGiver.id === localPlayer.id) {
      return false;
    }

    if (gameState.gameType !== GameType.Teams) {
      return true;
    }

    return localPlayer.team === nextTeam;
  })();

  return (
    <>
      {bonusTurn && (
        <CenteredRow>
          <div>
            {t("viewscore.catching_up", { scoringteam: scoringTeamString })}
          </div>
          <Info>{t("viewscore.catching_up_info") as string}</Info>
        </CenteredRow>
      )}
      {eligibleToDraw && (
        <Button
          text={t("viewscore.draw_next_card")}
          onClick={() =>
            setGameState(
              NewRound(localPlayer.id, gameState, cardsTranslation.t)
            )
          }
        />
      )}
    </>
  );
}

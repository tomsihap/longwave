import React, { useContext } from "react";
import { TeamReverse, TeamName } from "../../state/GameState";
import { Spectrum } from "../common/Spectrum";
import { CenteredColumn, CenteredRow } from "../common/LayoutElements";
import { Button } from "../common/Button";
import { GameModelContext } from "../../state/GameModelContext";
import { SubmitCounterGuess } from "../../state/Votes";
import { VoteStatus } from "./VoteStatus";

import { useTranslation } from "react-i18next";

export function CounterGuess() {
  const { t } = useTranslation();

  const {
    gameState,
    localPlayer,
    clueGiver,
    spectrumCard,
    setGameState,
  } = useContext(GameModelContext);

  if (!clueGiver) {
    return null;
  }

  const notMyTurn = clueGiver.team === localPlayer.team;
  const counterGuessTeamString = TeamName(TeamReverse(clueGiver.team), t);

  const myVote = gameState.votes?.[localPlayer.id];
  const vote = (side: "left" | "right") =>
    setGameState({ votes: { ...gameState.votes, [localPlayer.id]: side } });
  const sideArrow = (side: string | number) => (side === "left" ? " ←" : " →");

  if (notMyTurn) {
    return (
      <div>
        <Spectrum spectrumCard={spectrumCard} guessingValue={gameState.guess} />
        <CenteredColumn>
          <div>
            {t("counterguess.players_clue", { givername: clueGiver.name })}:{" "}
            <strong>{gameState.clue}</strong>
          </div>
          <div>
            {t("counterguess.waiting_guess_team", {
              guessteam: counterGuessTeamString,
            })}
          </div>
          <VoteStatus label={sideArrow} />
        </CenteredColumn>
      </div>
    );
  }

  return (
    <div>
      <Spectrum spectrumCard={spectrumCard} guessingValue={gameState.guess} />
      <CenteredColumn>
        <div>
          {t("counterguess.players_clue", { givername: clueGiver.name })}:{" "}
          <strong>{gameState.clue}</strong>
        </div>
      </CenteredColumn>
      <CenteredRow>
        <Button
          text={t("counterguess.more_left")}
          onClick={() => vote("left")}
          disabled={myVote === "left"}
        />
        <Button
          text={t("counterguess.more_right")}
          onClick={() => vote("right")}
          disabled={myVote === "right"}
        />
      </CenteredRow>
      <VoteStatus
        hint={t("votes.majority") as string}
        label={sideArrow}
        onForce={() => {
          if (myVote === "left" || myVote === "right") {
            setGameState(SubmitCounterGuess(gameState, myVote));
          }
        }}
      />
    </div>
  );
}

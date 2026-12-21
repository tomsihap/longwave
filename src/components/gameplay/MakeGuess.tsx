import React, { useContext, useState } from "react";
import { GameType, TeamName } from "../../state/GameState";
import { Spectrum } from "../common/Spectrum";
import { Clue } from "../common/Clue";
import { CenteredColumn } from "../common/LayoutElements";
import { Button } from "../common/Button";
import { GameModelContext } from "../../state/GameModelContext";
import { SubmitGuess } from "../../state/Votes";
import { VoteStatus } from "./VoteStatus";

import { useTranslation } from "react-i18next";

export function MakeGuess() {
  const { t } = useTranslation();
  const { gameState, localPlayer, clueGiver, spectrumCard, setGameState } =
    useContext(GameModelContext);

  const myVote = gameState.votes?.[localPlayer.id];
  // Private until submitted, so that teammates don't influence each other.
  const [position, setPosition] = useState(
    typeof myVote === "number" ? myVote : 10
  );

  if (!clueGiver) {
    return null;
  }

  const notMyTurn =
    localPlayer.id === clueGiver.id ||
    (gameState.gameType === GameType.Teams &&
      localPlayer.team !== clueGiver.team);

  const guessingTeamString = TeamName(clueGiver.team, t);

  if (notMyTurn) {
    return (
      <div>
        <Spectrum
          spectrumCard={spectrumCard}
          targetValue={
            // Only the clue giver keeps seeing the target.
            localPlayer.id === clueGiver.id
              ? gameState.spectrumTarget
              : undefined
          }
        />
        <CenteredColumn>
          <Clue
          label={t("makeguess.players_clue", { givername: clueGiver.name })}
          clue={gameState.clue}
        />
          <div className="note">
            {t("makeguess.waiting_guessing_team", {
              guessingteam: guessingTeamString,
            })}
          </div>
          <VoteStatus />
          {Object.keys(gameState.players).length < 2 && (
            <div className="invite">
              <p>{t("makeguess.invite_other_players")}</p>
              <p>
                {t("makeguess.share_game_url", {
                  game_url: window.location.href,
                })}
              </p>
            </div>
          )}
        </CenteredColumn>
      </div>
    );
  }

  return (
    <div>
      <Spectrum
        spectrumCard={spectrumCard}
        handleValue={position}
        onChange={setPosition}
      />
      <CenteredColumn>
        <Clue
          label={t("makeguess.players_clue", { givername: clueGiver.name })}
          clue={gameState.clue}
        />
        <div>
          <Button
            text={t("makeguess.guess_for_team", {
              teamname: TeamName(localPlayer.team, t),
            })}
            disabled={myVote === position}
            onClick={() =>
              setGameState({
                votes: {
                  ...gameState.votes,
                  [localPlayer.id]: position,
                },
              })
            }
          />
        </div>
        <VoteStatus
          hint={t("votes.average") as string}
          onForce={() => setGameState(SubmitGuess(gameState))}
        />
      </CenteredColumn>
    </div>
  );
}

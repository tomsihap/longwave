import React from "react";
import { CenteredColumn } from "../common/LayoutElements";
import { RoundPhase, Team, TeamName } from "../../state/GameState";
import { Button } from "../common/Button";
import { LongwaveAppTitle } from "../common/Title";
import { useContext } from "react";
import { GameModelContext } from "../../state/GameModelContext";
import { NewTeamGame } from "../../state/NewGame";

import { useTranslation } from "react-i18next";

export function JoinTeam() {
  const { t } = useTranslation();
  const cardsTranslation = useTranslation("spectrum-cards");
  const { gameState, localPlayer, setGameState } = useContext(GameModelContext);

  const leftTeam = Object.keys(gameState.players).filter(
    (playerId) => gameState.players[playerId].team === Team.Left
  );
  const rightTeam = Object.keys(gameState.players).filter(
    (playerId) => gameState.players[playerId].team === Team.Right
  );

  const joinTeam = (team: Team) => {
    setGameState({
      players: {
        ...gameState.players,
        [localPlayer.id]: {
          ...localPlayer,
          team,
        },
      },
    });
  };

  const startGame = () =>
    setGameState(
      NewTeamGame(
        gameState.players,
        localPlayer.id,
        gameState,
        cardsTranslation.t
      )
    );

  return (
    <CenteredColumn>
      <LongwaveAppTitle />
      <div className="subtitle">{t("jointeam.join_team")}</div>
      <div className="teams">
        <div className="team">
          <div className="team-name">{TeamName(Team.Left, t)}</div>
          {leftTeam.map((playerId) => (
            <div key={playerId} style={{ margin: "6px 0" }}>
              <span className="chip">{gameState.players[playerId].name}</span>
            </div>
          ))}
          <div>
            <Button
              variant="left"
              text={t("jointeam.join_left")}
              onClick={() => joinTeam(Team.Left)}
            />
          </div>
        </div>
        <div className="team team--right">
          <div className="team-name">{TeamName(Team.Right, t)}</div>
          {rightTeam.map((playerId) => (
            <div key={playerId} style={{ margin: "6px 0" }}>
              <span className="chip">{gameState.players[playerId].name}</span>
            </div>
          ))}
          <div>
            <Button
              variant="right"
              text={t("jointeam.join_right")}
              onClick={() => joinTeam(Team.Right)}
            />
          </div>
        </div>
      </div>
      {gameState.roundPhase === RoundPhase.PickTeams && (
        <Button text={t("jointeam.start_game")} onClick={startGame} />
      )}
    </CenteredColumn>
  );
}

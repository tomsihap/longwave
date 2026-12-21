import React, { useState, useContext } from "react";
import { GameType, Team, TeamName } from "../../state/GameState";
import { GameModelContext } from "../../state/GameModelContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimesCircle } from "@fortawesome/free-solid-svg-icons";
import { Animate } from "../common/Animate";
import { useRef } from "react";
import { useEffect } from "react";

import { useTranslation } from "react-i18next";

export function Scoreboard() {
  const { t } = useTranslation();
  const { gameState } = useContext(GameModelContext);

  if (gameState.gameType === GameType.Freeplay) {
    return (
      <section className="panel">
        <strong>{t("scoreboard.free_play")}</strong>
        <div className="players">
          {Object.keys(gameState.players).map(toPlayerRow)}
        </div>
      </section>
    );
  }

  if (gameState.gameType === GameType.Cooperative) {
    const cardsRemaining = 7 + gameState.coopBonusTurns - gameState.turnsTaken;
    return (
      <section className="panel">
        <strong>
          {t("scoreboard.coop_score")}: {gameState.coopScore}{" "}
          {t("scoreboard.points")}
        </strong>
        <div>
          {cardsRemaining === 0
            ? t("scoreboard.last_card")
            : t("scoreboard.card_remaining") + ": " + cardsRemaining}
        </div>
        <div className="players">
          {Object.keys(gameState.players).map(toPlayerRow)}
        </div>
      </section>
    );
  }

  return (
    <div className="teams">
      <TeamColumn team={Team.Left} score={gameState.leftScore} />
      <TeamColumn team={Team.Right} score={gameState.rightScore} />
    </div>
  );
}

function TeamColumn(props: { team: Team; score: number }) {
  const { t } = useTranslation();
  const { gameState } = useContext(GameModelContext);

  const members = Object.keys(gameState.players).filter(
    (playerId) => gameState.players[playerId].team === props.team
  );

  return (
    <div className={props.team === Team.Left ? "team" : "team team--right"}>
      <div className="team-name">{TeamName(props.team, t)}</div>
      <div className="team-score">
        <AnimatableScore score={props.score} />
      </div>
      <div className="players">{members.map(toPlayerRow)}</div>
    </div>
  );
}

function AnimatableScore(props: { score: number }) {
  const lastScore = useRef(props.score);

  useEffect(() => {
    lastScore.current = props.score;
  }, [props.score]);

  if (props.score - lastScore.current === 0) {
    return <span>{props.score}</span>;
  }

  return (
    <span style={{ position: "relative" }}>
      {props.score}
      <Animate
        animation="fade-disappear-up"
        style={{
          position: "absolute",
          fontSize: 22,
          top: -4,
          left: "110%",
          color: "var(--mustard)",
        }}
      >
        +{props.score - lastScore.current}
      </Animate>
    </span>
  );
}

function toPlayerRow(playerId: string) {
  return <PlayerRow key={playerId} playerId={playerId} />;
}

function PlayerRow(props: { playerId: string }) {
  const { gameState, setGameState } = useContext(GameModelContext);
  const player = gameState.players[props.playerId];
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="chip"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {player.name}
      {hovered && (
        <button
          type="button"
          aria-label="×"
          onClick={() => {
            delete gameState.players[props.playerId];
            setGameState(gameState);
          }}
        >
          <FontAwesomeIcon icon={faTimesCircle} />
        </button>
      )}
    </div>
  );
}

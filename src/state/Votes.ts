import { GameState, GameType, RoundPhase, TeamReverse } from "./GameState";
import { EndTurn } from "./CoopGame";
import { GetScore } from "./GetScore";
import { ScoreCoopRound, ScoreTeamRound } from "./ScoreRound";

/** Players whose agreement is needed to leave the current phase. */
export function GetVoters(gameState: GameState): string[] {
  const { players, clueGiver, gameType, roundPhase } = gameState;
  const ids = Object.keys(players);
  const giver = players[clueGiver];
  if (!giver) {
    return [];
  }
  if (roundPhase === RoundPhase.MakeGuess) {
    return ids.filter(
      (id) =>
        id !== clueGiver &&
        (gameType !== GameType.Teams || players[id].team === giver.team)
    );
  }
  if (roundPhase === RoundPhase.CounterGuess) {
    return ids.filter((id) => players[id].team === TeamReverse(giver.team));
  }
  return [];
}

/** The team's guess is the average of the positions its players submitted. */
export function SubmitGuess(gameState: GameState): Partial<GameState> {
  const lastPositions: { [playerId: string]: number } = {};
  GetVoters(gameState).forEach((id) => {
    const vote = gameState.votes?.[id];
    if (typeof vote === "number") {
      lastPositions[id] = vote;
    }
  });
  const positions = Object.values(lastPositions);
  if (positions.length === 0) {
    return {};
  }
  const guess = Math.round(
    positions.reduce((sum, position) => sum + position, 0) / positions.length
  );

  if (gameState.gameType === GameType.Teams) {
    return { guess, lastPositions, roundPhase: RoundPhase.CounterGuess };
  }
  if (gameState.gameType === GameType.Cooperative) {
    return {
      guess,
      lastPositions,
      playerScores: AddPlayerScores(gameState, lastPositions, guess),
      ...ScoreCoopRound({ ...gameState, guess }),
      ...EndTurn(gameState),
    };
  }
  return { guess, lastPositions, roundPhase: RoundPhase.ViewScore };
}

/** Guessers score their own position; the clue giver scores the average. */
function AddPlayerScores(
  gameState: GameState,
  positions: { [playerId: string]: number },
  guess: number
) {
  const scores = { ...gameState.playerScores };
  Object.entries({ ...positions, [gameState.clueGiver]: guess }).forEach(
    ([id, position]) => {
      scores[id] =
        (scores[id] ?? 0) + GetScore(gameState.spectrumTarget, position);
    }
  );
  return scores;
}

export function SubmitCounterGuess(
  gameState: GameState,
  counterGuess: "left" | "right"
): Partial<GameState> {
  return ScoreTeamRound(
    gameState,
    gameState.players[gameState.clueGiver].team,
    counterGuess
  );
}

/** The next state once every voter has voted (null while waiting or tied). */
export function ResolveVotes(gameState: GameState): Partial<GameState> | null {
  const votes = gameState.votes ?? {};
  const voters = GetVoters(gameState);
  if (voters.length === 0 || voters.some((id) => votes[id] === undefined)) {
    return null;
  }
  if (gameState.roundPhase === RoundPhase.MakeGuess) {
    return SubmitGuess(gameState);
  }
  const left = voters.filter((id) => votes[id] === "left").length;
  const right = voters.length - left;
  return left === right
    ? null
    : SubmitCounterGuess(gameState, left > right ? "left" : "right");
}

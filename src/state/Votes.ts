import { GameState, GameType, RoundPhase, TeamReverse } from "./GameState";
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

export function SubmitGuess(gameState: GameState): Partial<GameState> {
  if (gameState.gameType === GameType.Teams) {
    return { roundPhase: RoundPhase.CounterGuess };
  }
  if (gameState.gameType === GameType.Cooperative) {
    return ScoreCoopRound(gameState);
  }
  return { roundPhase: RoundPhase.ViewScore };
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

/** The next state once every voter agrees, or null while they don't. */
export function ResolveVotes(gameState: GameState): Partial<GameState> | null {
  const votes = gameState.votes ?? {};
  const voters = GetVoters(gameState);
  const vote = votes[voters[0]];
  if (vote === undefined || voters.some((id) => votes[id] !== vote)) {
    return null;
  }
  if (gameState.roundPhase === RoundPhase.MakeGuess) {
    return SubmitGuess(gameState);
  }
  return vote === "left" || vote === "right"
    ? SubmitCounterGuess(gameState, vote)
    : null;
}

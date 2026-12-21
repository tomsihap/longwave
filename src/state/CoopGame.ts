import { GameState, RoundPhase } from "./GameState";
import { GetScore } from "./GetScore";

export const MAX_CARDS_PER_PLAYER = 9;

export function CardsPerPlayer(gameState: GameState) {
  const cards = Math.round(gameState.cardsPerPlayer ?? 2);
  return Math.min(MAX_CARDS_PER_PLAYER, Math.max(1, cards));
}

export function TotalTurns(gameState: GameState) {
  return CardsPerPlayer(gameState) * Object.keys(gameState.players).length;
}

/** Clues this player still has to give, the one in progress included. */
export function RemainingClues(gameState: GameState, playerId: string) {
  const given = gameState.cluesGiven?.[playerId] ?? 0;
  return Math.max(0, CardsPerPlayer(gameState) - given);
}

/** Turns left after the current one. */
export function CardsRemaining(gameState: GameState) {
  const total = Object.keys(gameState.players).reduce(
    (sum, id) => sum + RemainingClues(gameState, id),
    0
  );
  const inProgress =
    gameState.roundPhase !== RoundPhase.ViewScore &&
    gameState.players[gameState.clueGiver] !== undefined;
  return Math.max(0, inProgress ? total - 1 : total);
}

/** Counts the clue giver's turn, and ends the game after the last one. */
export function EndTurn(gameState: GameState): Partial<GameState> {
  const { cluesGiven = {}, clueGiver } = gameState;
  const ended: Partial<GameState> = {
    roundPhase: RoundPhase.ViewScore,
    cluesGiven: { ...cluesGiven, [clueGiver]: (cluesGiven[clueGiver] ?? 0) + 1 },
  };
  return {
    ...ended,
    finished: CardsRemaining({ ...gameState, ...ended }) === 0,
  };
}

/** The clue giver is away: the turn counts and nobody scores. */
export function SkipTurn(gameState: GameState): Partial<GameState> {
  return { ...EndTurn(gameState), skipped: true, lastPositions: {} };
}

export type Ranking = {
  id: string;
  name: string;
  score: number;
  rank: number;
}[];

/** Best first; equal scores share the same rank. */
export function RankPlayers(gameState: GameState): Ranking {
  const scores = gameState.playerScores ?? {};
  const all = Object.keys(gameState.players).map((id) => ({
    id,
    name: gameState.players[id].name,
    score: scores[id] ?? 0,
  }));
  return all
    .map((player) => ({
      ...player,
      rank: 1 + all.filter((other) => other.score > player.score).length,
    }))
    .sort((a, b) => a.rank - b.rank);
}

/** What a player earned this round, or null if they did not take part. */
export function RoundPoints(gameState: GameState, playerId: string) {
  if (gameState.skipped) {
    return 0;
  }
  const position =
    playerId === gameState.clueGiver
      ? gameState.guess
      : gameState.lastPositions?.[playerId];
  return position === undefined
    ? null
    : GetScore(gameState.spectrumTarget, position);
}

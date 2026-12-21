import { GameState } from "./GameState";
import { GetScore } from "./GetScore";

export const MAX_CARDS_PER_PLAYER = 9;

export function CardsPerPlayer(gameState: GameState) {
  const cards = Math.round(gameState.cardsPerPlayer ?? 2);
  return Math.min(MAX_CARDS_PER_PLAYER, Math.max(1, cards));
}

/** Follows the player list, so that latecomers get their turns too. */
export function TotalTurns(gameState: GameState) {
  return CardsPerPlayer(gameState) * Object.keys(gameState.players).length;
}

export function CardsRemaining(gameState: GameState) {
  return Math.max(0, TotalTurns(gameState) - gameState.turnsTaken - 1);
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
  const position =
    playerId === gameState.clueGiver
      ? gameState.guess
      : gameState.lastPositions?.[playerId];
  return position === undefined
    ? null
    : GetScore(gameState.spectrumTarget, position);
}

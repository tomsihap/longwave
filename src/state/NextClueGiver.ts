import { RemainingClues } from "./CoopGame";
import { GameState } from "./GameState";

/**
 * Cooperative mode: whoever has given the fewest clues goes next, so that
 * latecomers catch up. Ties follow the player list, starting after the current
 * clue giver, who only plays twice in a row when nobody else has a turn left.
 */
export function NextClueGiver(gameState: GameState): string | null {
  const ids = Object.keys(gameState.players);
  const current = ids.indexOf(gameState.clueGiver);
  const inOrder = [...ids.slice(current + 1), ...ids.slice(0, current + 1)];
  const given = gameState.cluesGiven ?? {};
  const waiting = inOrder.filter((id) => RemainingClues(gameState, id) > 0);
  const others = waiting.filter((id) => id !== gameState.clueGiver);
  const candidates = others.length > 0 ? others : waiting;

  return candidates.reduce<string | null>(
    (best, id) =>
      best === null || (given[id] ?? 0) < (given[best] ?? 0) ? id : best,
    null
  );
}

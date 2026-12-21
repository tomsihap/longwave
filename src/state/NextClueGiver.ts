import { GameState } from "./GameState";

/** Everyone gives a clue in turn, in the order players are listed. */
export function NextClueGiver(gameState: GameState): string {
  const ids = Object.keys(gameState.players);
  return ids[(ids.indexOf(gameState.clueGiver) + 1) % ids.length];
}

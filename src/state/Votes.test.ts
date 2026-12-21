import { GameState, GameType, InitialGameState, RoundPhase } from "./GameState";
import { CardsRemaining, RankPlayers, SkipTurn, TotalTurns } from "./CoopGame";
import { NextClueGiver } from "./NextClueGiver";
import { ResolveVotes } from "./Votes";

const game = (changes: Partial<GameState>): GameState => ({
  ...InitialGameState("fr"),
  players: {
    A: { name: "A", team: 1 },
    B: { name: "B", team: 1 },
    C: { name: "C", team: 1 },
    D: { name: "D", team: 2 },
    E: { name: "E", team: 2 },
  },
  clueGiver: "A",
  roundPhase: RoundPhase.MakeGuess,
  ...changes,
});

test("waits for every teammate, then averages their positions", () => {
  expect(ResolveVotes(game({ votes: { B: 4 } }))).toBeNull();
  expect(ResolveVotes(game({ votes: { B: 4, C: 14 } }))).toMatchObject({
    guess: 9,
    roundPhase: RoundPhase.CounterGuess,
  });
});

test("scores a cooperative round on the average", () => {
  const votes = { B: 8, C: 12, D: 10, E: 10 };
  const next = ResolveVotes(
    game({ gameType: GameType.Cooperative, spectrumTarget: 10, votes })
  );
  expect(next).toMatchObject({ guess: 10, coopScore: 4 });
});

test("shows the average in free play", () => {
  const votes = { B: 0, C: 0, D: 20, E: 20 };
  expect(ResolveVotes(game({ gameType: GameType.Freeplay, votes }))).toMatchObject({
    guess: 10,
    roundPhase: RoundPhase.ViewScore,
  });
});

test("needs a majority to pick a side", () => {
  const counter = { roundPhase: RoundPhase.CounterGuess };
  expect(
    ResolveVotes(game({ ...counter, votes: { D: "left", E: "right" } }))
  ).toBeNull();
  expect(
    ResolveVotes(game({ ...counter, votes: { D: "left", E: "left" } }))
  ).toMatchObject({ counterGuess: "left", roundPhase: RoundPhase.ViewScore });
});

test("adds individual scores in cooperative mode", () => {
  const next = ResolveVotes(
    game({
      gameType: GameType.Cooperative,
      spectrumTarget: 10,
      votes: { B: 10, C: 9, D: 12, E: 2 },
      playerScores: { B: 5 },
    })
  );
  // Average 8.25 -> 8, two steps away: 2 points for the clue giver.
  expect(next?.playerScores).toEqual({ A: 2, B: 9, C: 3, D: 2, E: 0 });
});

test("rotates the clue giver through every player", () => {
  expect(NextClueGiver(game({ clueGiver: "A" }))).toBe("B");
  expect(NextClueGiver(game({ clueGiver: "E" }))).toBe("A");
});

test("gives every player the same number of turns, latecomers included", () => {
  let state = game({ gameType: GameType.Cooperative, turnsTaken: 0 });
  const turns: string[] = [];
  while (!state.finished) {
    turns.push(state.clueGiver);
    if (turns.length === 7) {
      state.players = { ...state.players, Z: { name: "Z", team: 0 } };
    }
    state = { ...state, ...SkipTurn(state) };
    const next = NextClueGiver(state);
    expect(next === null).toBe(state.finished);
    state = { ...state, clueGiver: next ?? "", roundPhase: 2 };
  }
  expect(turns.join("")).toBe("ABCDEABZCDEZ");
});

test("counts a skipped turn without scoring it", () => {
  const next = SkipTurn(
    game({ playerScores: { A: 3 }, cluesGiven: { A: 1 }, coopScore: 5 })
  );
  expect(next).toMatchObject({ skipped: true, cluesGiven: { A: 2 } });
  expect(next.playerScores).toBeUndefined();
  expect(next.coopScore).toBeUndefined();
});

test("counts the cards left after the current turn", () => {
  const coop = game({ cardsPerPlayer: 3 });
  expect(TotalTurns(coop)).toBe(15);
  expect(CardsRemaining(coop)).toBe(14);
  const cluesGiven = { A: 2, B: 3, C: 3, D: 3, E: 3 };
  expect(CardsRemaining({ ...coop, cluesGiven })).toBe(0);
});

test("ranks players, ties included", () => {
  const ranking = RankPlayers(game({ playerScores: { B: 7, C: 9, D: 7 } }));
  expect(ranking.map(({ id, rank }) => id + rank)).toEqual([
    "C1",
    "B2",
    "D2",
    "A4",
    "E4",
  ]);
});

import { RandomSpectrumTarget } from "./RandomSpectrumTarget";
import { RandomFourCharacterString } from "./RandomFourCharacterString";
import { TFunction } from "i18next";

export enum RoundPhase {
  SetupGame,
  PickTeams,
  GiveClue,
  MakeGuess,
  CounterGuess,
  ViewScore,
}

export enum GameType {
  Teams,
  Cooperative,
  Freeplay,
}

export enum Team {
  Unset,
  Left,
  Right,
}

export function TeamReverse(team: Team) {
  if (team === Team.Left) {
    return Team.Right;
  }
  if (team === Team.Right) {
    return Team.Left;
  }
  return Team.Unset;
}

export function TeamName(team: Team, t: TFunction<string>) {
  if (team === Team.Left) {
    return t("gamestate.left_brain");
  }
  if (team === Team.Right) {
    return t("gamestate.right_brain");
  }
  return t("gamestate.the_player");
}

export type PlayersTeams = {
  [playerId: string]: {
    name: string;
    team: Team;
  };
};

export type TurnSummaryModel = {
  spectrumCard: [string, string];
  clueGiverName: string;
  clue: string;
  spectrumTarget: number;
  guess: number;
  positions?: { [playerId: string]: number };
};

export interface GameState {
  gameType: GameType;
  roundPhase: RoundPhase;
  turnsTaken: number;
  deckSeed: string;
  deckIndex: number;
  spectrumTarget: number;
  clue: string;
  guess: number;
  counterGuess: "left" | "right";
  players: PlayersTeams;
  clueGiver: string;
  leftScore: number;
  rightScore: number;
  coopScore: number;
  previousTurn: TurnSummaryModel | null;
  deckLanguage: string | null;
  /** Votes for the current phase: a position on the spectrum, or a side. */
  votes?: { [playerId: string]: number | "left" | "right" };
  /** Cooperative mode: how many clues each player gives. */
  cardsPerPlayer?: number;
  /** Cooperative mode: turns already spent as clue giver. */
  cluesGiven?: { [playerId: string]: number };
  /** Cooperative mode: the last turn was skipped, its clue giver being away. */
  skipped?: boolean;
  /** Cooperative mode: everyone has had their turns. */
  finished?: boolean;
  /** Cooperative mode: each player's own total. */
  playerScores?: { [playerId: string]: number };
  /** Positions behind the last averaged guess, revealed with the score. */
  lastPositions?: { [playerId: string]: number };
}

export function InitialGameState(deckLanguage: string): GameState {
  return {
    gameType: GameType.Teams,
    roundPhase: RoundPhase.SetupGame,
    turnsTaken: -1,
    deckSeed: RandomFourCharacterString(),
    deckIndex: 0,
    spectrumTarget: RandomSpectrumTarget(),
    clue: "",
    guess: 0,
    counterGuess: "left",
    players: {},
    clueGiver: "",
    leftScore: 0,
    rightScore: 0,
    coopScore: 0,
    cardsPerPlayer: 2,
    cluesGiven: {},
    skipped: false,
    finished: false,
    previousTurn: null,
    deckLanguage: deckLanguage,
    votes: {},
    playerScores: {},
    lastPositions: {},
  };
}

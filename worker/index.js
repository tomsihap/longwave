import { DurableObject } from "cloudflare:workers";
import { GetVoters, ResolveVotes } from "../src/state/Votes";
import { RoundPhase } from "../src/state/GameState";

const ROOM_TTL_MS = 7 * 24 * 3600 * 1000;
const MAX_MESSAGE_LENGTH = 16 * 1024;
const MAX_PLAYERS = 60;
const PLAYER_ID = /^[A-Z0-9]{4}$/;

const FIELD_TYPES = {
  gameType: "number",
  roundPhase: "number",
  turnsTaken: "number",
  deckSeed: "string",
  deckIndex: "number",
  spectrumTarget: "number",
  clue: "string",
  guess: "number",
  counterGuess: "string",
  clueGiver: "string",
  leftScore: "number",
  rightScore: "number",
  coopScore: "number",
  cardsPerPlayer: "number",
  previousTurn: "object",
  deckLanguage: "string",
  playerScores: "object",
  cluesGiven: "object",
  skipped: "boolean",
  finished: "boolean",
  lastPositions: "object",
};

function pickFields(source) {
  const result = {};
  for (const [key, type] of Object.entries(FIELD_TYPES)) {
    // eslint-disable-next-line valid-typeof
    if (source && typeof source[key] === type) {
      result[key] = source[key];
    }
  }
  return result;
}

const cleanName = (name) => String(name ?? "").trim().slice(0, 40);

/** One instance per room: the single writer for that room's game state. */
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(
      new WebSocketRequestResponsePair("ping", "pong")
    );
    ctx.blockConcurrencyWhile(async () => {
      this.state = (await ctx.storage.get("state")) ?? null;
    });
  }

  async fetch() {
    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ ack: 0 });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > MAX_MESSAGE_LENGTH) {
      return;
    }
    let message;
    try {
      message = JSON.parse(raw);
    } catch {
      return;
    }

    if (message?.t === "hello") {
      if (!this.state) {
        const initial = pickFields(message.init);
        if (typeof initial.roundPhase !== "number") {
          return;
        }
        await this.save({ previousTurn: null, ...initial, players: {} });
      }
      this.send(ws);
      return;
    }

    if (!this.state) {
      return;
    }

    if (message?.t === "join") {
      const name = cleanName(message.name);
      const existing = this.state.players[message.id];
      if (
        !PLAYER_ID.test(message.id) ||
        !name ||
        existing?.name === name ||
        (!existing && Object.keys(this.state.players).length >= MAX_PLAYERS)
      ) {
        this.send(ws);
        return;
      }
      await this.save({
        ...this.state,
        players: {
          ...this.state.players,
          [message.id]: { name, team: existing?.team ?? 0 },
        },
      });
      this.broadcast();
      return;
    }

    if (message?.t === "patch" && Number.isSafeInteger(message.seq)) {
      ws.serializeAttachment({ ack: message.seq });
      const next = this.applyPatch(message);
      if (!next) {
        // Stale action: resync only its author.
        this.send(ws);
        return;
      }
      await this.save(next);
      this.broadcast();
    }
  }

  applyPatch({ phase, turn, set, players, removed, votes }) {
    const fields = pickFields(set);
    const newVotes = Object.entries(votes ?? {});
    const isStale =
      phase !== this.state.roundPhase || turn !== this.state.turnsTaken;
    if ((Object.keys(fields).length > 0 || newVotes.length > 0) && isStale) {
      return null;
    }
    const nextPlayers = { ...this.state.players };
    for (const id of Array.isArray(removed) ? removed : []) {
      delete nextPlayers[id];
    }
    for (const [id, player] of Object.entries(players ?? {})) {
      // Players are only created by "join".
      if (nextPlayers[id] && [0, 1, 2].includes(player?.team)) {
        nextPlayers[id] = { ...nextPlayers[id], team: player.team };
      }
    }
    // Votes only last for the current phase.
    const clearsVotes = "roundPhase" in fields;
    const next = {
      ...this.state,
      ...fields,
      players: nextPlayers,
      votes: clearsVotes ? {} : { ...this.state.votes },
    };
    const voters = GetVoters(next);
    for (const [id, vote] of newVotes) {
      const isValid =
        next.roundPhase === RoundPhase.MakeGuess
          ? Number.isInteger(vote) && vote >= 0 && vote <= 20
          : vote === "left" || vote === "right";
      if (!isValid || !voters.includes(id)) {
        return null;
      }
      next.votes[id] = vote;
    }
    const resolved = ResolveVotes(next);
    return resolved ? { ...next, ...resolved, votes: {} } : next;
  }

  async save(state) {
    this.state = state;
    await this.ctx.storage.put({ state, updatedAt: Date.now() });
    if ((await this.ctx.storage.getAlarm()) === null) {
      await this.ctx.storage.setAlarm(Date.now() + ROOM_TTL_MS);
    }
  }

  send(ws) {
    try {
      const { ack } = ws.deserializeAttachment();
      ws.send(JSON.stringify({ t: "state", state: this.state, ack }));
    } catch {
      // The socket is closing; the client reconnects by itself.
    }
  }

  broadcast() {
    for (const ws of this.ctx.getWebSockets()) {
      this.send(ws);
    }
  }

  async alarm() {
    const expiresAt =
      ((await this.ctx.storage.get("updatedAt")) ?? 0) + ROOM_TTL_MS;
    if (expiresAt > Date.now()) {
      await this.ctx.storage.setAlarm(expiresAt);
      return;
    }
    await this.ctx.storage.deleteAll();
    this.state = null;
    for (const ws of this.ctx.getWebSockets()) {
      ws.close(1001, "Room expired");
    }
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const match = url.pathname.match(/^\/api\/rooms\/([A-Za-z0-9_-]{1,32})$/);
    if (!match) {
      return new Response("Not found", { status: 404 });
    }
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("Expected a WebSocket", { status: 426 });
    }
    if (request.headers.get("Origin") !== url.origin) {
      return new Response("Forbidden", { status: 403 });
    }
    return env.ROOMS.getByName(match[1].toUpperCase()).fetch(request);
  },
};

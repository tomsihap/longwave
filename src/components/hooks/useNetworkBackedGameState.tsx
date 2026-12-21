import { useCallback, useEffect, useRef, useState } from "react";
import { GameState, InitialGameState } from "../../state/GameState";
import { useTranslation } from "react-i18next";

type Patch = {
  t: "patch";
  seq: number;
  phase: number;
  turn: number;
  set: Partial<GameState>;
  players: GameState["players"];
  removed: string[];
  votes: NonNullable<GameState["votes"]>;
};

const PING_INTERVAL = 15000;
const PONG_TIMEOUT = 5000;

/** Only what changed is sent, so simultaneous actions don't erase each other. */
function buildPatch(
  base: GameState,
  newState: Partial<GameState>,
  seq: number
): Patch {
  const patch: Patch = {
    t: "patch",
    seq,
    phase: base.roundPhase,
    turn: base.turnsTaken,
    set: {},
    players: {},
    removed: [],
    votes: {},
  };
  const { players, votes, ...fields } = newState;
  const differs = (a: unknown, b: unknown) =>
    JSON.stringify(a) !== JSON.stringify(b);

  (Object.keys(fields) as (keyof typeof fields)[]).forEach((key) => {
    if (differs(fields[key], base[key])) {
      Object.assign(patch.set, { [key]: fields[key] });
    }
  });
  if (players) {
    patch.removed = Object.keys(base.players).filter((id) => !players[id]);
    Object.keys(players).forEach((id) => {
      if (differs(players[id], base.players[id])) {
        patch.players[id] = players[id];
      }
    });
  }
  const baseVotes = base.votes ?? {};
  Object.entries(votes ?? {}).forEach(([id, vote]) => {
    if (vote !== baseVotes[id]) {
      patch.votes[id] = vote;
    }
  });
  return patch;
}

function applyPatch(state: GameState, patch: Patch): GameState {
  const players = { ...state.players, ...patch.players };
  patch.removed.forEach((id) => delete players[id]);
  // As on the server: moving the guess or changing phase cancels agreements.
  const clearsVotes =
    patch.set.guess !== undefined || patch.set.roundPhase !== undefined;
  const votes = { ...(clearsVotes ? {} : state.votes), ...patch.votes };
  return { ...state, ...patch.set, players, votes };
}

export function useNetworkBackedGameState(
  roomId: string,
  playerId: string,
  playerName: string
): [GameState, (newState: Partial<GameState>) => void] {
  const { i18n } = useTranslation("spectrum-cards");
  // Kept serialized: some components mutate the game state they are given.
  const [view, setView] = useState(() => {
    const state = InitialGameState(i18n.language);
    return { state, json: JSON.stringify(state) };
  });

  const socket = useRef<WebSocket | null>(null);
  const serverState = useRef<GameState | null>(null);
  const pending = useRef<Patch[]>([]);
  const nextSeq = useRef(1);
  const player = useRef({ id: playerId, name: playerName });
  player.current = { id: playerId, name: playerName };

  const send = useCallback((message: object) => {
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify(message));
    }
  }, []);

  const refreshView = useCallback(() => {
    if (!serverState.current) {
      return;
    }
    const json = JSON.stringify(
      pending.current.reduce(applyPatch, serverState.current)
    );
    setView({ state: JSON.parse(json), json });
  }, []);

  const joinIfNeeded = useCallback(() => {
    const { id, name } = player.current;
    if (name && serverState.current?.players[id]?.name !== name) {
      send({ t: "join", id, name });
    }
  }, [send]);

  useEffect(() => {
    let stopped = false;
    let retries = 0;
    let retryTimer: number | undefined;
    let pongTimer: number | undefined;

    const connect = () => {
      window.clearTimeout(retryTimer);
      window.clearTimeout(pongTimer);
      const scheme = window.location.protocol === "https:" ? "wss" : "ws";
      const ws = new WebSocket(
        `${scheme}://${window.location.host}/api/rooms/${roomId}`
      );
      socket.current = ws;

      ws.onopen = () => {
        send({ t: "hello", init: InitialGameState(i18n.language) });
        pending.current.forEach(send);
      };
      ws.onmessage = (event) => {
        if (socket.current !== ws) {
          return;
        }
        window.clearTimeout(pongTimer);
        pongTimer = undefined;
        if (event.data === "pong") {
          return;
        }
        retries = 0;
        const message = JSON.parse(event.data);
        serverState.current = message.state;
        pending.current = pending.current.filter((p) => p.seq > message.ack);
        refreshView();
        joinIfNeeded();
      };
      ws.onclose = () => {
        if (stopped || socket.current !== ws) {
          return;
        }
        retryTimer = window.setTimeout(
          connect,
          Math.min(500 * 2 ** retries++, 5000)
        );
      };
    };

    // Phones freeze sockets while locked without reporting them as closed.
    const checkConnection = () => {
      const ws = socket.current;
      if (!ws || ws.readyState >= WebSocket.CLOSING) {
        connect();
      } else if (ws.readyState === WebSocket.OPEN && !pongTimer) {
        ws.send("ping");
        pongTimer = window.setTimeout(() => {
          connect();
          ws.close();
        }, PONG_TIMEOUT);
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        checkConnection();
      }
    };

    connect();
    const pingTimer = window.setInterval(checkConnection, PING_INTERVAL);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", checkConnection);

    return () => {
      stopped = true;
      window.clearTimeout(retryTimer);
      window.clearTimeout(pongTimer);
      window.clearInterval(pingTimer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", checkConnection);
      socket.current?.close();
      socket.current = null;
      serverState.current = null;
      pending.current = [];
    };
  }, [roomId, i18n, send, refreshView, joinIfNeeded]);

  useEffect(joinIfNeeded, [playerName, joinIfNeeded]);

  return [
    view.state,
    (newState: Partial<GameState>) => {
      const patch = buildPatch(
        JSON.parse(view.json),
        newState,
        nextSeq.current++
      );
      pending.current.push(patch);
      send(patch);
      refreshView();
    },
  ];
}

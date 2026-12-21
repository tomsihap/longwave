import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { GameModelContext } from "../../state/GameModelContext";
import { GetVoters } from "../../state/Votes";
import { Button } from "../common/Button";
import { CenteredColumn } from "../common/LayoutElements";

export function VoteStatus(props: {
  hint?: string;
  label?: (vote: string | number) => string;
  /** Submits without the missing players; offered once the player has voted. */
  onForce?: () => void;
}) {
  const { t } = useTranslation();
  const { gameState, localPlayer } = useContext(GameModelContext);
  const votes = gameState.votes ?? {};
  const voters = GetVoters(gameState);

  if (voters.length < 2) {
    return null;
  }

  return (
    <CenteredColumn>
      {props.hint && <div className="note">{props.hint}</div>}
      <div className="votes">
        {voters.map((id) => (
          <span
            key={id}
            className={votes[id] === undefined ? "chip" : "chip chip--done"}
          >
            {votes[id] === undefined ? "⏳" : "✅"} {gameState.players[id].name}
            {votes[id] !== undefined && props.label?.(votes[id])}
          </span>
        ))}
      </div>
      {props.onForce && votes[localPlayer.id] !== undefined && (
        <Button
          variant="ghost"
          text={t("votes.force")}
          onClick={() => {
            if (window.confirm(t("votes.force_confirm") as string)) {
              props.onForce?.();
            }
          }}
        />
      )}
    </CenteredColumn>
  );
}

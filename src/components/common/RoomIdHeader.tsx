import { useParams } from "react-router-dom";
import { faCogs, faUserEdit } from "@fortawesome/free-solid-svg-icons";
import { faUndo } from "@fortawesome/free-solid-svg-icons";
import Tippy from "@tippyjs/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useContext } from "react";
import { GameModelContext } from "../../state/GameModelContext";
import { InitialGameState } from "../../state/GameState";

import { useTranslation } from "react-i18next";

export function RoomIdHeader() {
  const { t } = useTranslation();
  const { roomId }: { [k: string]: any } = useParams();

  return (
    <header className="room-header">
      <div>
        {t("roomidheader.roomid")} <strong>{roomId}</strong>
      </div>
      <Tippy
        content={<RoomMenu />}
        interactive
        trigger="click"
        placement="bottom-end"
      >
        <button type="button" className="icon-btn" aria-label="Menu">
          <FontAwesomeIcon icon={faCogs} />
        </button>
      </Tippy>
    </header>
  );
}

function RoomMenu() {
  const { t, i18n } = useTranslation();
  const { setGameState, setPlayerName } = useContext(GameModelContext);

  return (
    <div className="menu">
      <button
        type="button"
        onClick={() => setGameState(InitialGameState(i18n.language))}
      >
        <FontAwesomeIcon icon={faUndo} fixedWidth />{" "}
        {t("roomidheader.reset_room")}
      </button>
      <button type="button" onClick={() => setPlayerName("")}>
        <FontAwesomeIcon icon={faUserEdit} fixedWidth />{" "}
        {t("roomidheader.change_name")}
      </button>
    </div>
  );
}

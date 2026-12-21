import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import Tippy from "@tippyjs/react";
import { ReactElement } from "react";

export function Info(props: { children: string | ReactElement<any> }) {
  return (
    <Tippy
      content={props.children}
      placement="bottom"
      trigger="mouseenter focus click"
    >
      <button type="button" className="icon-btn" aria-label="Info">
        <FontAwesomeIcon icon={faInfoCircle} />
      </button>
    </Tippy>
  );
}

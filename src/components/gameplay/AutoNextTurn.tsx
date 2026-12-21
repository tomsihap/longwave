import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../common/Button";

const DELAY_SECONDS = 10;

/** Every client counts down; the server keeps only the first one's move. */
export function AutoNextTurn(props: { onNext: () => void }) {
  const { t } = useTranslation();
  const [secondsLeft, setSecondsLeft] = useState(DELAY_SECONDS);
  const onNext = useRef(props.onNext);
  onNext.current = props.onNext;

  useEffect(() => {
    if (secondsLeft === 0) {
      onNext.current();
      return;
    }
    const timer = window.setTimeout(
      () => setSecondsLeft(secondsLeft - 1),
      1000
    );
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  return (
    <Button
      text={`${t("coop.next_turn")} (${secondsLeft})`}
      onClick={props.onNext}
    />
  );
}

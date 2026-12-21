import React from "react";
import { useRef } from "react";
import { CenteredColumn } from "../common/LayoutElements";
import { Button } from "../common/Button";
import { LongwaveAppTitle } from "../common/Title";
import { useTranslation } from "react-i18next";

export function InputName(props: { setName: (name: string) => void }) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const submit = () => {
    const name = inputRef.current?.value.trim();
    if (name) {
      props.setName(name);
    }
  };
  return (
    <CenteredColumn>
      <LongwaveAppTitle />
      <label className="subtitle" htmlFor="player-name">
        {t("inputname.your_name")}
      </label>
      <div className="stack">
      <input
        type="text"
        id="player-name"
        className="field"
        autoComplete="nickname"
        ref={inputRef}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            submit();
          }
        }}
        maxLength={40}
      />
      <Button text="OK" onClick={submit} />
      </div>
    </CenteredColumn>
  );
}

import React, { useRef, useContext, useState } from "react";

import { GameType, RoundPhase } from "../../state/GameState";
import { Spectrum } from "../common/Spectrum";
import { CenteredColumn } from "../common/LayoutElements";
import { Button } from "../common/Button";
import { GameModelContext } from "../../state/GameModelContext";
import { SkipTurn } from "../../state/CoopGame";
import { NextClueGiver } from "../../state/NextClueGiver";
import { RandomSpectrumTarget } from "../../state/RandomSpectrumTarget";
import { YourTurnBanner } from "./YourTurnBanner";
import { Info } from "../common/Info";
import { Animate } from "../common/Animate";
import { useTranslation } from "react-i18next";

export function GiveClue() {
  const { t } = useTranslation();
  const {
    gameState,
    localPlayer,
    clueGiver,
    spectrumCard,
    setGameState,
  } = useContext(GameModelContext);
  const inputElement = useRef<HTMLInputElement>(null);
  const [disableSubmit, setDisableSubmit] = useState(
    !inputElement.current?.value?.length
  );

  if (!clueGiver) {
    setGameState({
      clueGiver:
        (gameState.gameType === GameType.Cooperative &&
          NextClueGiver(gameState)) ||
        localPlayer.id,
    });
    return null;
  }

  if (localPlayer.id !== clueGiver.id) {
    return (
      <div>
        <Animate animation="wipe-reveal-right">
          <Spectrum spectrumCard={spectrumCard} />
        </Animate>
        <CenteredColumn>
          <div className="subtitle">
            {t("giveclue.waiting_for_clue", { givername: clueGiver.name })}
          </div>
          {gameState.gameType === GameType.Cooperative && (
            <Button
              variant="link"
              text={t("coop.skip")}
              onClick={() => {
                const question = t("coop.skip_confirm", {
                  name: clueGiver.name,
                });
                if (window.confirm(question)) {
                  setGameState(SkipTurn(gameState));
                }
              }}
            />
          )}
        </CenteredColumn>
      </div>
    );
  }

  const submit = () => {
    if (!inputElement.current?.value?.length) {
      return false;
    }

    setGameState({
      clue: inputElement.current.value,
      guess: 10,
      roundPhase: RoundPhase.MakeGuess,
    });
  };

  const redrawCard = () =>
    setGameState({
      deckIndex: gameState.deckIndex + 1,
      spectrumTarget: RandomSpectrumTarget(),
    });

  return (
    <div>
      <YourTurnBanner />
      {gameState.gameType !== GameType.Cooperative && (
        <CenteredColumn style={{ alignItems: "flex-end" }}>
          <Button
            variant="ghost"
            text={t("giveclue.draw_other_hand")}
            onClick={redrawCard}
          />
        </CenteredColumn>
      )}
      <Animate animation="wipe-reveal-right">
        <Spectrum
          targetValue={gameState.spectrumTarget}
          spectrumCard={spectrumCard}
        />
      </Animate>
      <CenteredColumn>
        <div className="field-row">
          <input
            className="field"
            enterKeyHint="send"
            type="text"
            placeholder={t("giveclue.clue")}
            ref={inputElement}
            onKeyDown={(event) => {
              if (event.key !== "Enter") {
                return true;
              }
              submit();
            }}
            onChange={() =>
              setDisableSubmit(!inputElement.current?.value?.length)
            }
          />
          <Info>
            <div>
              {t("giveclue.instructions")}
              <ul>
                <li>{t("giveclue.focus1")}</li>
                <li>{t("giveclue.focus2")}</li>
                <li>{t("giveclue.focus3")}</li>
                <li>{t("giveclue.focus4")}</li>
              </ul>
            </div>
          </Info>
        </div>
        <Button
          text={t("giveclue.give_clue")}
          onClick={submit}
          disabled={disableSubmit}
        />
      </CenteredColumn>
    </div>
  );
}

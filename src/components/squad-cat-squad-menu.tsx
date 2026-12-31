import { useId, useRef } from "react";
import type { SubmitEvent } from "react";
import { createPortal } from "react-dom";
import SQUAD_CAT_SQUAD from "../config/squad-cats/squad-cat-squad";
import type { SquadCatSquadMenuProps } from "../types/squad-cats/squad-cat-squad";
import UiUtils from "../utils/ui-utils";
import { useAppContext } from "./app-context-provider";
import SquadCatIcon from "./squad-cat-icon";
import SquadCatPortrait from "./squad-cat-portrait";

export default function SquadCatSquadMenu(props: SquadCatSquadMenuProps) {
    const { target } = props;
    const { squad, catStars, equippedSkins, skinImageVersions, equipment, setEquipment, removeSquadCat } =
        useAppContext();
    const id = useId();
    const panel = useRef<HTMLDivElement>(null);

    function applyEquipment(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setEquipment({
            attackPercent: Number(UiUtils.readFormValue(data, "attackPercent")),
            attackSpeedPercent: Number(UiUtils.readFormValue(data, "attackSpeedPercent"))
        });
        panel.current?.hidePopover();
    }

    if (!target) {
        return null;
    }

    return createPortal(
        <div className="squad-cat-squad">
            <button
                type="button"
                className="app-menu-toggle squad-cat-squad-toggle"
                popoverTarget={id}
                aria-label="Escuadrón"
                title="Escuadrón"
                data-active={squad.length > 0 || equipment !== null}
            >
                <SquadCatIcon name="squad" />
                <span>Escuadrón</span>
                {squad.length > 0 && <span className="squad-cat-squad-count">{squad.length}</span>}
            </button>
            <div className="squad-cat-squad-panel" id={id} ref={panel} popover="auto">
                <section className="squad-cat-squad-roster" aria-label="Gatos del escuadrón">
                    <h2>
                        Escuadrón{" "}
                        <span>
                            {squad.length}/{SQUAD_CAT_SQUAD.MAX_MEMBERS}
                        </span>
                    </h2>
                    {squad.length === 0 ? (
                        <p className="form-notice">Añade gatos desde sus tarjetas para formar tu escuadrón.</p>
                    ) : (
                        <ul className="squad-cat-squad-list">
                            {squad.map(function renderMember({ cat, imageVersion }) {
                                const { id: catId, rarity, skins } = cat;
                                const name = UiUtils.formatEventName(cat);
                                const selectedSkin = skins.find(({ id: skinId }) => skinId === equippedSkins[catId]);
                                const stars = catStars[catId] ?? 0;
                                return (
                                    <li
                                        className="squad-cat-squad-member"
                                        key={catId}
                                        data-rarity={rarity}
                                        title={name}
                                    >
                                        <button
                                            className="squad-cat-squad-remove"
                                            type="button"
                                            aria-label={`Quitar a ${name} del escuadrón`}
                                            title={`Quitar a ${name} del escuadrón`}
                                            onClick={() => removeSquadCat({ id: catId })}
                                        >
                                            ×
                                        </button>
                                        <SquadCatPortrait
                                            key={selectedSkin?.id ?? catId}
                                            id={selectedSkin?.id ?? catId}
                                            name={name}
                                            imageVersion={
                                                selectedSkin ? (skinImageVersions[selectedSkin.id] ?? 0) : imageVersion
                                            }
                                            kind={selectedSkin ? "skin" : "cat"}
                                        />
                                        <span className="squad-cat-squad-stars" aria-label={`${stars} estrellas`}>
                                            {stars}★
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
                <form
                    key={equipment ? `${equipment.attackPercent}:${equipment.attackSpeedPercent}` : "empty"}
                    className="form-panel"
                    noValidate
                    onSubmit={applyEquipment}
                >
                    <h2>Equipamiento del escuadrón</h2>
                    <p className="form-notice">
                        Se aplica a los gatos del escuadrón. El ataque incluye las estrellas y la skin seleccionada; la
                        cadencia utiliza su valor base.
                    </p>
                    <div className="form-field">
                        <label htmlFor={`${id}-attack`} className="squad-cat-equipment-attack">
                            <SquadCatIcon name="arm" /> Bonificación de ataque (%)
                        </label>
                        <input
                            id={`${id}-attack`}
                            name="attackPercent"
                            type="number"
                            step="any"
                            defaultValue={equipment?.attackPercent ?? 0}
                        />
                    </div>
                    <div className="form-field">
                        <label htmlFor={`${id}-speed`} className="squad-cat-equipment-speed">
                            <SquadCatIcon name="speed" /> Bonificación de cadencia (%)
                        </label>
                        <input
                            id={`${id}-speed`}
                            name="attackSpeedPercent"
                            type="number"
                            step="any"
                            defaultValue={equipment?.attackSpeedPercent ?? 0}
                        />
                    </div>
                    <div className="form-actions">
                        <button className="form-action" type="submit">
                            Aplicar equipamiento
                        </button>
                        {equipment && (
                            <button
                                className="form-action-secondary"
                                type="button"
                                onClick={() => {
                                    setEquipment(null);
                                    panel.current?.hidePopover();
                                }}
                            >
                                Quitar equipamiento
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>,
        target
    );
}

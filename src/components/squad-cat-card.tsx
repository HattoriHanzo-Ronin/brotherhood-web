/* eslint eqeqeq: ["warn", "always", { "null": "ignore" }] */

import { useEffect, useState } from "react";
import type { SquadCatCalculationRequest, SquadCatCalculationResult } from "../types/squad-cats/squad-cat-calculation";
import { useAppContext } from "./app-context-provider";
import SQUAD_CAT_SQUAD from "../config/squad-cats/squad-cat-squad";
import SQUAD_CAT_EFFECTS from "../config/squad-cats/squad-cat-effects";
import SQUAD_CAT_RARITIES from "../config/squad-cats/squad-cat-rarities";
import SQUAD_CAT_STARS from "../config/squad-cats/squad-cat-stars";
import SQUAD_CAT_STATS from "../config/squad-cats/squad-cat-stats";
import type {
    SquadCatCardProps,
    SquadCatEffectDisplay,
    SquadCatSkillPresentationRequest,
    SquadCatSkillProps
} from "../types/squad-cats/squad-cat-presentation";
import SquadCatIcon from "./squad-cat-icon";
import UiUtils from "../utils/ui-utils";
import SquadCatPortrait from "./squad-cat-portrait";

const NUMBER_FORMAT = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });
const STAR_LEVELS = Object.freeze([1, 2, 3, 4, 5] as const);
const DAMAGE_MULTIPLIER_FORMAT = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function formatNumber(value: number): string {
    return NUMBER_FORMAT.format(value);
}

function formatDuration(value: number): string {
    return value === 0 ? "Instantáneo" : `${formatNumber(value)} s`;
}

function formatSkillPercentage(value: number, stars: number): string {
    const scaled = value * SQUAD_CAT_STARS[stars].power;
    return formatNumber(stars > 0 ? Math.round(scaled) : scaled);
}

/**
 * Returns derived combat statistics
 *
 * @param {SquadCat} params.cat Complete base cat
 * @param {number} params.stars Selected star count
 * @param {NestedSquadCatSkin|null} params.skin Selected skin record
 * @param {SquadCatEquipment|null} params.equipment Squad equipment
 * @returns {SquadCatCalculationResult} Derived statistics
 */
export function calculateSquadCat({
    cat,
    stars,
    skin,
    equipment
}: SquadCatCalculationRequest): SquadCatCalculationResult {
    const { attack, attack_speed, critical_chance, attack_range } = cat;
    const { attackMultiplier } = SQUAD_CAT_STARS[stars];
    const { attackPercent = 0, attackSpeedPercent = 0 } = equipment ?? {};
    const baseAttack = attack * attackMultiplier;
    const skinBonus = skin ? Math.floor((baseAttack * skin.attack_percentage) / 100) : 0;
    const attackWithSkin = baseAttack + skinBonus;
    const attackEquipmentBonus = (attackWithSkin * attackPercent) / 100;
    const speedEquipmentBonus = (attack_speed * attackSpeedPercent) / 100;

    return {
        stats: {
            attack: {
                base: baseAttack,
                skinBonus,
                equipmentBonus: attackEquipmentBonus,
                total: attackWithSkin + attackEquipmentBonus
            },
            attack_speed: {
                base: attack_speed,
                skinBonus: 0,
                equipmentBonus: speedEquipmentBonus,
                total: attack_speed + speedEquipmentBonus
            },
            critical_chance: { base: critical_chance, skinBonus: 0, equipmentBonus: 0, total: critical_chance },
            attack_range: { base: attack_range, skinBonus: 0, equipmentBonus: 0, total: attack_range }
        }
    };
}

function getSkillEffects({ skill, stars }: SquadCatSkillPresentationRequest): SquadCatEffectDisplay[] {
    const { power } = SQUAD_CAT_STARS[stars];
    const attached = new Set(
        SQUAD_CAT_EFFECTS.flatMap(function getAttached({ field, duration, maximum }) {
            const fields = maximum ? [maximum] : [];
            if (duration && (skill[field] != null || (maximum && skill[maximum] != null))) {
                fields.push(duration);
            }

            return fields;
        })
    );
    return SQUAD_CAT_EFFECTS.flatMap(function describeEffect({ field, label, icon, tone, unit, duration, maximum }) {
        const value = skill[field];
        if (attached.has(field) || (value == null && (!maximum || skill[maximum] == null))) {
            return [];
        }

        let text = "";
        if (value != null) {
            text =
                unit === "duration"
                    ? formatDuration(value)
                    : unit === "percent"
                      ? `${formatSkillPercentage(value, stars)} %`
                      : `${DAMAGE_MULTIPLIER_FORMAT.format(Math.round((value * power + Number.EPSILON) * 10) / 10)}× el ataque`;
        }

        if (duration && skill[duration] != null) {
            text += `${text ? " · " : ""}${formatDuration(skill[duration])}`;
        }

        if (maximum && skill[maximum] != null) {
            text += `${text ? " · " : ""}Máximo: ${formatSkillPercentage(skill[maximum], stars)} %`;
        }

        return [{ field, label, icon, tone, text }];
    });
}
function SquadCatSkill(props: SquadCatSkillProps) {
    const { skill, stars } = props;
    const { name, cooldown } = skill;
    const { cooldownReduction } = SQUAD_CAT_STARS[stars];
    const effects = getSkillEffects({ skill, stars });
    return (
        <section className="squad-cat-skill">
            <div className="squad-cat-skill-heading">
                <h3>{name}</h3>
                <span className="squad-cat-cooldown">
                    <SquadCatIcon name="clock" /> Enfriamiento: {formatNumber(cooldown * (1 - cooldownReduction))} s
                </span>
            </div>
            {effects.length > 0 && (
                <ul className="squad-cat-effects">
                    {effects.map(function renderEffect({ field, label, icon, tone, text }) {
                        return (
                            <li key={field} data-tone={tone}>
                                <span className="squad-cat-effect-icon" aria-hidden="true">
                                    <SquadCatIcon name={icon} />
                                </span>
                                <span>
                                    <strong className="squad-cat-effect-label">{label}</strong>
                                    <span className="squad-cat-effect-value">{text}</span>
                                </span>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

export default function SquadCatCard(props: SquadCatCardProps) {
    const {
        cat,
        imageVersion,
        canManage,
        disabled,
        onEdit,
        onDelete,
        skinImageVersions,
        onAddSkin,
        onEditSkin,
        onDeleteSkin
    } = props;
    const { id, rarity, skills, skins } = cat;
    const name = UiUtils.formatEventName(cat);
    const { costs, label: rarityLabel } = SQUAD_CAT_RARITIES[rarity];
    const { squad, catStars, equippedSkins, equipment, toggleSquadCat, setCatStars, setCatSkin } = useAppContext();
    const isInSquad = squad.some(({ cat: { id: memberId } }) => memberId === id);
    const stars = catStars[id] ?? 0;
    const [fusionStart, setFusionStart] = useState<number>(0);
    const startingStars = Math.min(fusionStart, stars);
    const totalFusionCost = costs.slice(startingStars, stars).reduce((total, cost) => total + cost, 0);
    const selectedSkinId = equippedSkins[id] ?? null;
    const selectedSkin = skins.find(({ id: currentId }) => currentId === selectedSkinId) ?? null;
    const { attackMultiplier, power } = SQUAD_CAT_STARS[stars];
    const { stats } = calculateSquadCat({ cat, stars, skin: selectedSkin, equipment: isInSquad ? equipment : null });

    useEffect(() => {
        if (selectedSkinId && !selectedSkin) {
            setCatSkin({ id, skinId: null });
        }
    }, [id, selectedSkinId, selectedSkin, setCatSkin]);

    return (
        <li className="squad-cat-card" data-rarity={rarity}>
            <div className="squad-cat-layout">
                <div className="squad-cat-overview">
                    <div className="squad-cat-heading">
                        <button
                            className="form-action-secondary squad-cat-squad-action"
                            type="button"
                            aria-pressed={isInSquad}
                            aria-label={`${isInSquad ? "Quitar a" : "Añadir a"} ${name} ${isInSquad ? "del" : "al"} escuadrón`}
                            disabled={!isInSquad && squad.length >= SQUAD_CAT_SQUAD.MAX_MEMBERS}
                            onClick={() => toggleSquadCat({ cat, imageVersion })}
                        >
                            {isInSquad ? "Quitar del escuadrón" : "Añadir al escuadrón"}
                        </button>
                        <div className="squad-cat-visual">
                            <SquadCatPortrait
                                key={selectedSkin?.id ?? id}
                                id={selectedSkin?.id ?? id}
                                name={selectedSkin?.name ?? name}
                                imageVersion={selectedSkin ? (skinImageVersions[selectedSkin.id] ?? 0) : imageVersion}
                                kind={selectedSkin ? "skin" : "cat"}
                            />
                            <div className="squad-cat-stars" role="group" aria-label={`Estrellas de ${name}`}>
                                {STAR_LEVELS.map(function renderStar(level) {
                                    return (
                                        <button
                                            key={level}
                                            type="button"
                                            className="squad-cat-star"
                                            aria-label={`${level} ${level === 1 ? "estrella" : "estrellas"}`}
                                            aria-pressed={stars === level}
                                            data-filled={level <= stars}
                                            title={stars === level ? "Volver a estadísticas base" : `${level} ★`}
                                            onClick={() => setCatStars({ id, stars: stars === level ? 0 : level })}
                                        >
                                            <span aria-hidden="true">{level <= stars ? "★" : "☆"}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="squad-cat-identity">
                            <h2>{name}</h2>
                            <span className="squad-cat-rarity">{rarityLabel}</span>
                        </div>
                    </div>
                    <div className="squad-cat-content squad-cat-summary">
                        <div className="squad-cat-stat-panel">
                            <dl className="squad-cat-stats" aria-live="polite">
                                {SQUAD_CAT_STATS.map(function renderStat({ field, label, icon, integer, percent }) {
                                    const { base, skinBonus, equipmentBonus, total } = stats[field];
                                    const hasEquipment =
                                        isInSquad &&
                                        equipment !== null &&
                                        (field === "attack" || field === "attack_speed");
                                    const showSkin = selectedSkin !== null && field === "attack";
                                    const displayedBase = integer ? Math.round(base) : base;
                                    const displayedTotal = integer ? Math.round(total) : total;
                                    const displayedEquipmentBonus = integer
                                        ? displayedTotal - displayedBase - skinBonus
                                        : equipmentBonus;
                                    return (
                                        <div key={field} data-stat={field}>
                                            <dt>
                                                <span aria-hidden="true">
                                                    <SquadCatIcon name={icon} />
                                                </span>{" "}
                                                {label}
                                            </dt>
                                            <dd>
                                                <span className="squad-cat-stat-total">
                                                    {formatNumber(displayedTotal)}
                                                    {percent ? " %" : ""}
                                                </span>
                                                {(showSkin || hasEquipment) && (
                                                    <span className="squad-cat-stat-breakdown">
                                                        <span>
                                                            Base: <span>{formatNumber(displayedBase)}</span>
                                                        </span>
                                                        {showSkin && (
                                                            <span>
                                                                Skin: <span>+{formatNumber(skinBonus)}</span>
                                                            </span>
                                                        )}
                                                        {hasEquipment && (
                                                            <span>
                                                                Equipo:{" "}
                                                                <span>
                                                                    {displayedEquipmentBonus >= 0 ? "+" : ""}
                                                                    {formatNumber(displayedEquipmentBonus)}
                                                                </span>
                                                            </span>
                                                        )}
                                                    </span>
                                                )}
                                            </dd>
                                        </div>
                                    );
                                })}
                            </dl>
                        </div>

                        {stars > 0 && (
                            <div className="squad-cat-fusion">
                                <p>
                                    Fusión a {stars} ★: <strong>{formatNumber(costs[stars - 1])} de oro</strong>
                                </p>
                                <div className="squad-cat-fusion-total">
                                    <div>
                                        <span>Desde {startingStars} ★</span>
                                        <div
                                            className="squad-cat-stars squad-cat-fusion-stars"
                                            role="group"
                                            aria-label={`Estrellas de partida de ${name}`}
                                        >
                                            {STAR_LEVELS.map(function renderStartingStar(level) {
                                                return (
                                                    <button
                                                        key={level}
                                                        type="button"
                                                        className="squad-cat-star"
                                                        aria-label={`Partir de ${level} ${level === 1 ? "estrella" : "estrellas"}`}
                                                        aria-pressed={startingStars === level}
                                                        data-filled={level <= startingStars}
                                                        disabled={level > stars}
                                                        title={
                                                            startingStars === level
                                                                ? "Partir de cero estrellas"
                                                                : `Partir de ${level} ★`
                                                        }
                                                        onClick={() => {
                                                            setFusionStart(startingStars === level ? 0 : level);
                                                        }}
                                                    >
                                                        <span aria-hidden="true">
                                                            {level <= startingStars ? "★" : "☆"}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    <p aria-live="polite">
                                        Total de {startingStars} a {stars} ★:{" "}
                                        <strong>{formatNumber(totalFusionCost)} de oro</strong>
                                    </p>
                                </div>
                            </div>
                        )}
                        <p className="squad-cat-tier">
                            {stars
                                ? `${stars} ★ · Ataque ×${formatNumber(attackMultiplier)} · Habilidad +${formatNumber((power - 1) * 100)} %`
                                : "Estadísticas base · Selecciona estrellas para comparar"}
                        </p>
                    </div>
                </div>
                <div className="squad-cat-content squad-cat-skills">
                    {skills.map(function renderSkill(skill) {
                        return <SquadCatSkill key={skill.id} skill={skill} stars={stars} />;
                    })}
                    {!skills.length && <p className="squad-cat-empty">Sin habilidades registradas.</p>}
                </div>
                <div className="squad-cat-content squad-cat-footer">
                    {(skins.length > 0 || canManage) && (
                        <section className="squad-cat-skins">
                            <div className="squad-cat-skins-heading">
                                <h3>Skins</h3>
                                {selectedSkin && (
                                    <button
                                        className="squad-cat-skin-reset"
                                        type="button"
                                        aria-label={`Quitar skin de ${name}`}
                                        title="Quitar skin equipada"
                                        onClick={() => setCatSkin({ id, skinId: null })}
                                    >
                                        <svg
                                            viewBox="0 0 16 16"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.7"
                                            strokeLinecap="round"
                                            aria-hidden="true"
                                        >
                                            <path d="m4 4 8 8m0-8-8 8" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                            {skins.length > 0 ? (
                                <ul className="squad-cat-skin-list" aria-label={`Skins de ${name}`}>
                                    {skins.map(function renderSkin(skin) {
                                        const { id: skinId, name: skinName, attack_percentage } = skin;
                                        return (
                                            <li className="squad-cat-skin" key={skinId}>
                                                <button
                                                    className="squad-cat-skin-option"
                                                    type="button"
                                                    aria-label={`Skin ${skinName}`}
                                                    aria-pressed={selectedSkin?.id === skinId}
                                                    onClick={() => {
                                                        setCatSkin({
                                                            id,
                                                            skinId: selectedSkin?.id === skinId ? null : skinId
                                                        });
                                                    }}
                                                >
                                                    <SquadCatPortrait
                                                        id={skinId}
                                                        name={skinName}
                                                        imageVersion={skinImageVersions[skinId] ?? 0}
                                                        kind="skin"
                                                    />
                                                    <span>
                                                        <strong>{skinName}</strong>
                                                        <span className="squad-cat-skin-bonus">
                                                            +{formatNumber(attack_percentage)} % de ataque
                                                        </span>
                                                    </span>
                                                </button>
                                                {canManage && (
                                                    <div className="squad-cat-skin-actions">
                                                        <button
                                                            type="button"
                                                            className="form-action-secondary"
                                                            disabled={disabled}
                                                            onClick={() => onEditSkin(skin)}
                                                            aria-label={`Editar skin ${skinName}`}
                                                        >
                                                            Editar
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="form-action-secondary form-action-danger"
                                                            disabled={disabled}
                                                            onClick={() => onDeleteSkin(skin)}
                                                            aria-label={`Eliminar skin ${skinName}`}
                                                        >
                                                            Eliminar
                                                        </button>
                                                    </div>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            ) : (
                                <p className="squad-cat-empty">Sin skins registradas.</p>
                            )}
                            {canManage && (
                                <button
                                    className="form-action-secondary"
                                    type="button"
                                    disabled={disabled}
                                    onClick={onAddSkin}
                                >
                                    Añadir skin
                                </button>
                            )}
                        </section>
                    )}
                    {canManage && (
                        <div className="form-actions">
                            <button
                                type="button"
                                className="form-action-secondary"
                                disabled={disabled}
                                onClick={onEdit}
                                aria-label={`Editar ${name}`}
                            >
                                Editar gato
                            </button>
                            <button
                                type="button"
                                className="form-action-secondary form-action-danger"
                                disabled={disabled}
                                onClick={onDelete}
                                aria-label={`Eliminar ${name}`}
                            >
                                Eliminar gato
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </li>
    );
}

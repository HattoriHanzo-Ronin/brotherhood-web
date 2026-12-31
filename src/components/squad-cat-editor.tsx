import { useRef, useState } from "react";
import type { SubmitEvent } from "react";
import SQUAD_CAT_EFFECTS from "../config/squad-cats/squad-cat-effects";
import SQUAD_CAT_RARITIES from "../config/squad-cats/squad-cat-rarities";
import SQUAD_CAT_STATS from "../config/squad-cats/squad-cat-stats";
import useFormSubmission from "../hooks/use-form-submission";
import type { ApiResponse } from "../types/api/api-response";
import type {
    SquadCat,
    SquadCatSaveResult,
    SquadCatSkillInput,
    SquadCatSkill,
    SquadCatRarity,
    CreateSquadCatRequest,
    UpdateSquadCatRequest
} from "../types/squad-cats/squad-cat";
import type {
    SquadCatEditorProps,
    SquadCatFormValues,
    SquadCatSkillFieldsProps,
    SquadCatSkillRow
} from "../types/squad-cats/squad-cat-presentation";
import UiUtils from "../utils/ui-utils";
import EventField from "./event-field";
import ApiFeedback from "./api-feedback";
import { useOperationContext } from "./operation-provider";

const EFFECT_GROUPS = SQUAD_CAT_EFFECTS.filter(function isMainEffect({ field }) {
    return !SQUAD_CAT_EFFECTS.some(({ duration, maximum }) => field === duration || field === maximum);
}).map(function groupFields({ field, label, duration, maximum }) {
    return {
        field,
        label,
        fields: SQUAD_CAT_EFFECTS.filter(
            ({ field: relatedField }) => relatedField === field || relatedField === duration || relatedField === maximum
        )
    };
});

function readSkills(data: FormData, count: number): SquadCatSkillInput[] {
    return Array.from({ length: count }, function readSkill(_, index) {
        const path = `skills.${index}`;
        const skill: SquadCatSkillInput = {
            name: UiUtils.readFormValue(data, `${path}.name`).trim(),
            cooldown: Number.parseFloat(UiUtils.readFormValue(data, `${path}.cooldown`))
        };
        for (const { field } of SQUAD_CAT_EFFECTS) {
            const value = UiUtils.readFormValue(data, `${path}.${field}`);
            if (value !== "") {
                skill[field] = Number.parseFloat(value);
            }
        }

        return skill;
    });
}

function skillsChanged(current: SquadCatSkillInput[], original: readonly SquadCatSkill[]): boolean {
    return (
        current.length !== original.length ||
        current.some(function changed(skill, index) {
            const previous = original[index];
            const { name, cooldown } = skill;
            return (
                name !== previous.name ||
                cooldown !== previous.cooldown ||
                SQUAD_CAT_EFFECTS.some(function changedEffect({ field }) {
                    return (skill[field] ?? null) !== (previous[field] ?? null);
                })
            );
        })
    );
}

function readDetails(data: FormData): SquadCatFormValues {
    return {
        name: UiUtils.readFormValue(data, "name").trim(),
        rarity: UiUtils.readFormValue(data, "rarity") as SquadCatRarity | "",
        attack: Number.parseFloat(UiUtils.readFormValue(data, "attack")),
        attack_speed: Number.parseFloat(UiUtils.readFormValue(data, "attack_speed")),
        critical_chance: Number.parseFloat(UiUtils.readFormValue(data, "critical_chance")),
        attack_range: Number.parseFloat(UiUtils.readFormValue(data, "attack_range"))
    };
}

function SkillFields(props: SquadCatSkillFieldsProps) {
    const { skill, index, error, onRemove } = props;
    const path = `skills.${index}`;
    return (
        <fieldset className="squad-cat-skill-fields">
            <legend>Habilidad {index + 1}</legend>
            <div className="squad-cat-form-grid">
                <div className="form-field">
                    <label htmlFor={`${path}.name`}>Nombre de la habilidad</label>
                    <input id={`${path}.name`} name={`${path}.name`} defaultValue={skill?.name} />
                    <ApiFeedback error={error} field={`${path}.name`} />
                </div>
                <div className="form-field">
                    <label htmlFor={`${path}.cooldown`}>Enfriamiento (s)</label>
                    <input
                        id={`${path}.cooldown`}
                        name={`${path}.cooldown`}
                        type="number"
                        step="any"
                        defaultValue={skill?.cooldown}
                    />
                    <ApiFeedback error={error} field={`${path}.cooldown`} />
                </div>
            </div>
            <details className="squad-cat-effect-editor">
                <summary>Efectos de la habilidad</summary>
                <p className="form-notice">Deja vacíos los efectos que no corresponden. El cero es un valor válido.</p>
                <div className="squad-cat-form-grid">
                    {EFFECT_GROUPS.map(function renderEffectGroup({ field, label, fields }) {
                        return (
                            <fieldset className="squad-cat-effect-group" key={field}>
                                <legend>{label}</legend>
                                {fields.map(function renderEffectField({
                                    field: effectField,
                                    label: fieldLabel,
                                    unit
                                }) {
                                    const id = `${path}.${effectField}`;
                                    const suffix = unit === "percent" ? " (%)" : unit === "duration" ? " (s)" : " (×)";
                                    return (
                                        <div className="form-field" key={effectField}>
                                            <label htmlFor={id}>
                                                {fieldLabel}
                                                {suffix}
                                            </label>
                                            <input
                                                id={id}
                                                name={id}
                                                type="number"
                                                step="any"
                                                defaultValue={skill?.[effectField] ?? undefined}
                                            />
                                            <ApiFeedback error={error} field={id} />
                                        </div>
                                    );
                                })}
                            </fieldset>
                        );
                    })}
                </div>
            </details>
            <ApiFeedback error={error} field={path} exact />
            <button type="button" className="form-action-secondary" onClick={onRemove}>
                Quitar habilidad
            </button>
        </fieldset>
    );
}

export default function SquadCatEditor(props: SquadCatEditorProps) {
    const { cat, isEditing, onSaved, onCancel, onMissing, onEventSaved } = props;
    const { executeApiRequest } = useOperationContext();
    const { error, isSubmitting, submit } = useFormSubmission();
    const [rows, setRows] = useState<SquadCatSkillRow[]>(function createRows() {
        return cat?.skills.map((skill) => ({ key: skill.id, skill })) ?? [];
    });
    const [replaceSkills, setReplaceSkills] = useState<boolean>(false);
    const [image, setImage] = useState<File | null>(null);
    const [savedCat, setSavedCat] = useState<SquadCat | null>(null);
    const nextRow = useRef(0);
    const manual = isEditing && !cat;
    const editSkills = !manual || replaceSkills;

    function closeEditor() {
        if (savedCat) {
            onSaved({ cat: savedCat });
            return;
        }

        onCancel();
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const id = savedCat?.id ?? cat?.id ?? UiUtils.readFormValue(data, "id").trim();
        const values = readDetails(data);
        const { rarity, ...stats } = values;
        const selectedEvent = UiUtils.readFormValue(data, "event_id");
        const event_id = selectedEvent === "unchanged" ? undefined : selectedEvent || null;
        const details: Partial<CreateSquadCatRequest> = { ...stats };
        if (event_id !== undefined && (!cat || event_id !== cat.event_id)) {
            details.event_id = event_id;
        }

        if (rarity !== "") {
            details.rarity = rarity;
        }

        if (manual) {
            for (const fieldName of ["name", "rarity", ...SQUAD_CAT_STATS.map(({ field }) => field)] as const) {
                if (UiUtils.readFormValue(data, fieldName) === "") {
                    delete details[fieldName];
                }
            }
        }

        const skills = editSkills ? readSkills(data, rows.length) : [];
        if (editSkills && (!cat || skillsChanged(skills, cat.skills))) {
            details.skills = skills;
        }

        if (cat) {
            if (details.name === cat.name) {
                delete details.name;
            }

            if (details.rarity === cat.rarity) {
                delete details.rarity;
            }

            for (const { field } of SQUAD_CAT_STATS) {
                if (details[field] === cat[field]) {
                    delete details[field];
                }
            }
        }

        if (!savedCat && Object.keys(details).length === 0 && !image) {
            onCancel();
            return;
        }

        const result = await submit(async function save(): Promise<ApiResponse<SquadCatSaveResult>> {
            let saved = savedCat ?? undefined;
            if (!saved && Object.keys(details).length > 0) {
                const response = await executeApiRequest(function saveDetails(api) {
                    if (isEditing) {
                        const update: UpdateSquadCatRequest = { id, ...details };
                        return api.updateSquadCat(update);
                    }

                    return api.createSquadCat({ ...values, rarity: rarity as SquadCatRarity, skills, event_id });
                });
                if (!response.success) {
                    return response;
                }

                saved = response.data;
                if (image) {
                    setSavedCat(saved);
                }
            }

            if (!image) {
                return { success: true, data: { cat: saved } };
            }

            const imageId = saved?.id ?? id;
            const uploaded = await executeApiRequest((api) => api.saveSquadCatImage({ id: imageId, file: image }));
            if (!uploaded.success) {
                return uploaded;
            }

            return { success: true, data: { cat: saved, imageId } };
        });

        if (result.success) {
            onSaved(result.data);
            return;
        }

        if (result.error.code === "SQUAD_CAT_NOT_FOUND") {
            onMissing();
        }
    }

    return (
        <form className="form-panel squad-cat-editor" noValidate onSubmit={(event) => void handleSubmit(event)}>
            <h2>{isEditing ? "Editar gato del escuadrón" : "Añadir gato del escuadrón"}</h2>
            <fieldset className="squad-cat-editor-fields" disabled={isSubmitting || savedCat !== null}>
                {manual && (
                    <div className="form-field">
                        <label htmlFor="squad-cat-id">Identificador del gato (UUID)</label>
                        <input id="squad-cat-id" name="id" autoFocus />
                        <ApiFeedback error={error} field="id" />
                    </div>
                )}
                <div className="squad-cat-form-grid">
                    <div className="form-field">
                        <label htmlFor="squad-cat-name">Nombre</label>
                        <input id="squad-cat-name" name="name" defaultValue={cat?.name} autoFocus={!manual} />
                        <ApiFeedback error={error} field="name" />
                    </div>
                    <div className="form-field">
                        <label htmlFor="squad-cat-rarity">Rareza</label>
                        <select
                            id="squad-cat-rarity"
                            name="rarity"
                            defaultValue={cat?.rarity ?? (manual ? "" : "COMMON")}
                        >
                            {manual && <option value="">Sin cambios</option>}
                            {Object.entries(SQUAD_CAT_RARITIES).map(function renderRarity([value, { label }]) {
                                return (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                );
                            })}
                        </select>
                        <ApiFeedback error={error} field="rarity" />
                    </div>
                    {SQUAD_CAT_STATS.map(function renderStat({ field, label }) {
                        return (
                            <div className="form-field" key={field}>
                                <label htmlFor={`squad-cat-${field}`}>{label}</label>
                                <input
                                    id={`squad-cat-${field}`}
                                    name={field}
                                    type="number"
                                    step="any"
                                    defaultValue={cat?.[field]}
                                />
                                <ApiFeedback error={error} field={field} />
                            </div>
                        );
                    })}
                </div>
                <EventField event={cat?.event} manual={manual} error={error} onEventSaved={onEventSaved} />
                {manual && (
                    <label className="squad-cat-skills-toggle">
                        <input
                            type="checkbox"
                            checked={replaceSkills}
                            onChange={({ currentTarget: { checked } }) => setReplaceSkills(checked)}
                        />
                        Reemplazar la lista completa de habilidades
                    </label>
                )}
                <fieldset className="squad-cat-skills-editor" hidden={!editSkills} disabled={!editSkills}>
                    <legend>Habilidades</legend>
                    <ApiFeedback error={error} field="skills" exact />
                    {rows.map(function renderSkill({ key, skill }, index) {
                        return (
                            <SkillFields
                                key={key}
                                skill={skill}
                                index={index}
                                error={error}
                                onRemove={() => {
                                    setRows((current) => current.filter(({ key: rowKey }) => rowKey !== key));
                                }}
                            />
                        );
                    })}
                    <button
                        className="form-action-secondary"
                        type="button"
                        onClick={() => {
                            const key = `new-${nextRow.current++}`;
                            setRows((current) => [...current, { key }]);
                        }}
                    >
                        Añadir habilidad
                    </button>
                </fieldset>
            </fieldset>
            <div className="form-field">
                <label htmlFor="squad-cat-image">Imagen JPEG, PNG o WebP (hasta 5 MiB)</label>
                <input
                    id="squad-cat-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isSubmitting}
                    onChange={({ currentTarget: { files } }) => setImage(files?.[0] ?? null)}
                />
            </div>
            <ApiFeedback error={error} field="file" />
            {savedCat && (
                <p className="form-notice" role="status">
                    Los datos ya están guardados. Puedes reintentar la imagen o terminar.
                </p>
            )}
            <ApiFeedback
                error={error}
                fields={[
                    "id",
                    "file",
                    "name",
                    "rarity",
                    "event_id",
                    ...SQUAD_CAT_STATS.map(({ field }) => field),
                    ...(editSkills ? ["skills"] : [])
                ]}
            />
            <div className="form-actions">
                <button className="form-action" type="submit" disabled={isSubmitting}>
                    {savedCat ? "Reintentar imagen" : "Guardar gato"}
                </button>
                <button className="form-action-secondary" type="button" disabled={isSubmitting} onClick={closeEditor}>
                    {savedCat ? "Terminar sin subir imagen" : "Cancelar"}
                </button>
            </div>
        </form>
    );
}

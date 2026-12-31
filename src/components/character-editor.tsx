import { useRef, useState } from "react";
import type { SubmitEvent } from "react";
import INT32_RANGE from "../config/cat-vs-zombies/int32-range";
import useFormSubmission from "../hooks/use-form-submission";
import type { ApiResponse } from "../types/api/api-response";
import type { Character, CharacterGiftInput, CharacterSaveResult } from "../types/cat-vs-zombies/character";
import type {
    CharacterEditorProps,
    GiftAction,
    GiftFieldsProps,
    GiftRow
} from "../types/cat-vs-zombies/character-editor";
import type { Gift } from "../types/cat-vs-zombies/gift";
import UiUtils from "../utils/ui-utils";
import ApiFeedback from "./api-feedback";
import EventField from "./event-field";
import GiftEditor from "./gift-editor";
import { useOperationContext } from "./operation-provider";

function readGifts(data: FormData, rows: readonly GiftRow[]): CharacterGiftInput[] {
    return rows.map(function readRelation({ gift_id }, index) {
        return { gift_id, friendship_points: Number(UiUtils.readFormValue(data, `gifts.${index}.friendship_points`)) };
    });
}

function giftsChanged(current: readonly CharacterGiftInput[], original: readonly CharacterGiftInput[]): boolean {
    return (
        current.length !== original.length ||
        current.some(function changed({ gift_id, friendship_points }, index) {
            return gift_id !== original[index].gift_id || friendship_points !== original[index].friendship_points;
        })
    );
}

function GiftFields(props: GiftFieldsProps) {
    const { row, gifts, index, error, disabled, onSelect, onCreate, onEdit, onRemove } = props;
    const { MIN, MAX } = INT32_RANGE;
    const { gift_id, friendship_points } = row;
    const path = `gifts.${index}`;
    const giftId = `${path}.gift_id`;
    const pointsId = `${path}.friendship_points`;
    const selected = gifts.find(({ id }) => id === gift_id);

    return (
        <fieldset className="character-gift-fields" disabled={disabled}>
            <legend>Regalo {index + 1}</legend>
            <div className="form-field">
                <label htmlFor={giftId}>Regalo existente</label>
                <select
                    id={giftId}
                    name={giftId}
                    value={gift_id}
                    required
                    onChange={({ currentTarget: { value } }) => onSelect(value)}
                >
                    <option value="">Selecciona un regalo</option>
                    {gift_id && !selected && <option value={gift_id}>Regalo no disponible</option>}
                    {gifts.map(function renderGift({ id, name }) {
                        return (
                            <option key={id} value={id}>
                                {name}
                            </option>
                        );
                    })}
                </select>
                <ApiFeedback error={error} field={giftId} />
            </div>
            <div className="form-field">
                <label htmlFor={pointsId}>Puntos de amistad</label>
                <input
                    id={pointsId}
                    name={pointsId}
                    type="number"
                    min={MIN}
                    max={MAX}
                    step={1}
                    required
                    defaultValue={friendship_points}
                />
                <ApiFeedback error={error} field={pointsId} />
            </div>
            <ApiFeedback error={error} field={path} exact />
            <div className="form-actions">
                <button type="button" className="form-action-secondary" onClick={onCreate}>
                    Nuevo regalo
                </button>
                <button
                    type="button"
                    className="form-action-secondary"
                    disabled={!selected}
                    onClick={() => {
                        if (selected) {
                            onEdit(selected);
                        }
                    }}
                >
                    Editar regalo compartido
                </button>
                <button
                    type="button"
                    className="form-action-secondary"
                    onClick={onRemove}
                    aria-label={`Quitar regalo ${index + 1}`}
                >
                    Quitar regalo
                </button>
            </div>
        </fieldset>
    );
}

export default function CharacterEditor(props: CharacterEditorProps) {
    const { isEditing, character, giftCatalog, onRefreshGifts, onSaved, onGiftSaved, onEventSaved, onCancel } = props;
    const { executeApiRequest } = useOperationContext();
    const { error, isSubmitting, submit } = useFormSubmission();
    const [replaceExistingGifts, setReplaceExistingGifts] = useState<boolean>(false);
    const [rows, setRows] = useState<GiftRow[]>(function createRows() {
        return character?.gifts.map(({ id, friendship_points }) => ({ key: id, gift_id: id, friendship_points })) ?? [];
    });
    const [giftAction, setGiftAction] = useState<GiftAction | null>(null);
    const [image, setImage] = useState<File | null>(null);
    const [savedCharacter, setSavedCharacter] = useState<Character | null>(null);
    const nextRow = useRef(0);
    const usesManualId = isEditing && !character;
    const editGifts = !usesManualId || replaceExistingGifts;
    const isBusy = isSubmitting || !!giftAction;
    const gifts = giftCatalog?.success ? giftCatalog.data : (character?.gifts ?? []);

    function addGift() {
        const key = `new-${nextRow.current++}`;
        setRows((current) => [...current, { key, gift_id: "" }]);
    }

    function saveGift(gift: Gift) {
        setRows(function selectSavedGift(current) {
            return current.map(function updateRow(row) {
                return row.key === giftAction?.rowKey ? { ...row, gift_id: gift.id } : row;
            });
        });
        onGiftSaved(gift);
        setGiftAction(null);
    }

    function closeEditor() {
        if (savedCharacter) {
            onSaved({ character: savedCharacter });
            return;
        }

        onCancel();
    }

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const id = character?.id ?? UiUtils.readFormValue(data, "id").trim();
        const name = UiUtils.readFormValue(data, "name").trim();
        const selectedEvent = UiUtils.readFormValue(data, "event_id");
        const event_id = selectedEvent === "unchanged" ? undefined : selectedEvent || null;
        const changedEvent = event_id !== undefined && (!character || event_id !== character.event_id);
        const selection = editGifts ? readGifts(data, rows) : [];
        const original =
            character?.gifts.map(({ id: gift_id, friendship_points }) => ({ gift_id, friendship_points })) ?? [];
        const changedName = character ? name !== character.name : !!name;
        const replaceGifts = character ? giftsChanged(selection, original) : replaceExistingGifts;
        const saveDetails = !savedCharacter && (!isEditing || changedName || replaceGifts || changedEvent);
        if (!saveDetails && !image) {
            closeEditor();
            return;
        }

        const result = await submit(async function save(): Promise<ApiResponse<CharacterSaveResult>> {
            let saved = savedCharacter ?? undefined;
            if (saveDetails) {
                const details = await executeApiRequest(function saveCharacter(api) {
                    if (!isEditing) {
                        return api.createCharacter({ name, gifts: selection, event_id });
                    }

                    return api.updateCharacter({
                        id,
                        ...(changedName ? { name } : {}),
                        ...(replaceGifts ? { gifts: selection } : {}),
                        ...(changedEvent ? { event_id } : {})
                    });
                });
                if (!details.success) {
                    return details;
                }

                saved = details.data;
                if (image) {
                    setSavedCharacter(saved);
                }
            }

            if (!image) {
                return { success: true, data: { character: saved } };
            }

            const imageId = saved?.id ?? id;
            const uploaded = await executeApiRequest((api) => api.saveCharacterImage({ id: imageId, file: image }));
            if (!uploaded.success) {
                return uploaded;
            }

            return { success: true, data: { character: saved, imageId } };
        });
        if (result.success) {
            onSaved(result.data);
        }
    }

    return (
        <div className="character-editors">
            <form className="form-panel character-editor" method="post" onSubmit={(event) => void handleSubmit(event)}>
                <h2>{isEditing ? "Editar personaje" : "Añadir personaje"}</h2>
                <fieldset className="character-editor-fields" disabled={isBusy || savedCharacter !== null}>
                    {usesManualId && (
                        <div className="form-field">
                            <label htmlFor="character-editor-id">Identificador del personaje (UUID)</label>
                            <input id="character-editor-id" name="id" autoFocus required />
                            <ApiFeedback error={error} field="id" />
                        </div>
                    )}
                    <div className="form-field">
                        <label htmlFor="character-editor-name">Nombre</label>
                        <input
                            id="character-editor-name"
                            name="name"
                            defaultValue={character?.name}
                            autoFocus={!usesManualId}
                            required={!usesManualId}
                        />
                        <ApiFeedback error={error} field="name" />
                    </div>
                    <EventField
                        event={character?.event}
                        manual={usesManualId}
                        error={error}
                        onEventSaved={onEventSaved}
                    />
                    {usesManualId && (
                        <label className="character-gift-toggle">
                            <input
                                type="checkbox"
                                checked={replaceExistingGifts}
                                onChange={({ currentTarget: { checked } }) => setReplaceExistingGifts(checked)}
                            />
                            Reemplazar la lista completa de regalos
                        </label>
                    )}
                    <section className="character-gift-editor" aria-label="Regalos" hidden={!editGifts}>
                        <h3>Regalos</h3>
                        <p className="character-empty">
                            Selecciona los regalos y sus puntos para este personaje. Quitarlos de aquí no los borra del
                            catálogo.
                        </p>
                        {!giftCatalog && <p role="status">Cargando regalos…</p>}
                        {giftCatalog?.success === false && (
                            <>
                                <ApiFeedback error={giftCatalog.error} />
                                <button className="form-action-secondary" type="button" onClick={onRefreshGifts}>
                                    Reintentar regalos
                                </button>
                            </>
                        )}
                        <ApiFeedback error={error} field="gifts" exact />
                        <div className="character-gift-rows">
                            {rows.map(function renderGift(row, index) {
                                const { key } = row;
                                return (
                                    <GiftFields
                                        key={key}
                                        row={row}
                                        gifts={gifts}
                                        index={index}
                                        error={error}
                                        disabled={!editGifts || isBusy}
                                        onSelect={(gift_id) => {
                                            setRows(function selectGift(current) {
                                                return current.map(function updateRow(candidate) {
                                                    return candidate.key === key
                                                        ? { ...candidate, gift_id }
                                                        : candidate;
                                                });
                                            });
                                        }}
                                        onCreate={() => setGiftAction({ rowKey: key })}
                                        onEdit={(gift) => setGiftAction({ rowKey: key, gift })}
                                        onRemove={() => {
                                            setRows((current) => current.filter(({ key: rowKey }) => rowKey !== key));
                                        }}
                                    />
                                );
                            })}
                        </div>
                        <button
                            className="form-action-secondary"
                            type="button"
                            onClick={addGift}
                            disabled={!editGifts || isBusy}
                        >
                            Añadir regalo
                        </button>
                    </section>
                </fieldset>
                <div className="form-field">
                    <label htmlFor="character-editor-image">Imagen</label>
                    <input
                        id="character-editor-image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        aria-describedby="character-image-format"
                        onChange={({ currentTarget: { files } }) => setImage(files?.[0] ?? null)}
                        disabled={isBusy}
                    />
                    <span id="character-image-format" className="form-notice">
                        JPEG, PNG o WebP, hasta 5 MiB.
                    </span>
                </div>
                {savedCharacter && !isSubmitting && (
                    <p className="form-notice" role="status">
                        Los datos del personaje ya están guardados. Puedes reintentar la subida o terminar.
                    </p>
                )}
                <ApiFeedback error={error} fields={["id", "name", "event_id", ...(editGifts ? ["gifts"] : [])]} />
                <div className="form-actions">
                    <button className="form-action" type="submit" disabled={isBusy}>
                        {savedCharacter ? "Reintentar imagen" : "Guardar personaje"}
                    </button>
                    <button className="form-action-secondary" type="button" onClick={closeEditor} disabled={isBusy}>
                        {savedCharacter ? "Terminar sin subir imagen" : "Cancelar"}
                    </button>
                </div>
            </form>
            {giftAction && (
                <GiftEditor
                    key={giftAction.gift?.id ?? giftAction.rowKey}
                    gift={giftAction.gift}
                    onSaved={saveGift}
                    onCancel={() => setGiftAction(null)}
                />
            )}
        </div>
    );
}

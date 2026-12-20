import { useEffect, useId, useState } from "react";
import type { SubmitEvent } from "react";
import { useOutletContext } from "react-router";
import ApiFeedback from "../components/api-feedback";
import NameSearch from "../components/name-search";
import CharacterEditor from "../components/character-editor";
import { useOperationContext } from "../components/operation-provider";
import SOCKET_ENTITY from "../config/socket/socket-entity";
import type { Gift } from "../types/cat-vs-zombies/gift";
import DEFAULT_CHARACTER_IMAGE from "../config/cat-vs-zombies/default-character-image";
import USER_ROLE from "../config/auth/user-role";
import INTERACTION_FILTER from "../config/cat-vs-zombies/interaction-filter";
import useApiList from "../hooks/use-api-list";
import useFormSubmission from "../hooks/use-form-submission";
import type {
    CharacterGift,
    CharacterListItem,
    CharacterSaveResult,
    InteractionResponse
} from "../types/cat-vs-zombies/character";
import type {
    CharacterAction,
    CharacterCardProps,
    CharacterCatalogProps,
    CharacterDeleteFormProps,
    CharacterDeleteTarget,
    CharacterFiltersMenuProps,
    CharacterInteractionFilters,
    CharacterInteractionStatus,
    CharacterPortraitProps,
    InteractionDateField,
    InteractionFilter
} from "../types/cat-vs-zombies/character-catalog";
import type ApiUtils from "../utils/api-utils";
import UiUtils from "../utils/ui-utils";
import "../styles/pages/cat-vs-zombies-page.css";

function getCharacters(api: ApiUtils) {
    return api.getCharacters();
}

function getGifts(api: ApiUtils) {
    return api.getGifts();
}

function getCharacterName({ name }: CharacterListItem): string {
    return name;
}
function getUtcDate(): string {
    return new Date().toISOString().slice(0, 10);
}

function useUtcDate(): string {
    const [date, setDate] = useState<string>(getUtcDate);

    useEffect(() => {
        const midnight = new Date();
        midnight.setUTCHours(24, 0, 0, 0);
        const timer = setTimeout(() => setDate(getUtcDate()), midnight.getTime() - Date.now());
        return () => clearTimeout(timer);
    }, [date]);

    return date;
}

function getCharacterInteractionStatus({ interaction }: CharacterListItem, date: string): CharacterInteractionStatus {
    return { talked: interaction?.last_talk_date === date, gifted: interaction?.last_gift_date === date };
}

function readInteractionFilter(value: string): InteractionFilter {
    const { ALL, DONE, PENDING } = INTERACTION_FILTER;
    return value === DONE || value === PENDING ? value : ALL;
}

function matchesInteractionFilter(filter: InteractionFilter, isDone: boolean): boolean {
    const { ALL, DONE } = INTERACTION_FILTER;
    return filter === ALL || isDone === (filter === DONE);
}

function compareGiftCosts(
    { gems: leftGems, gold: leftGold }: CharacterGift,
    { gems: rightGems, gold: rightGold }: CharacterGift
): number {
    return (leftGems ?? 0) - (rightGems ?? 0) || (leftGold ?? 0) - (rightGold ?? 0);
}

function CharacterFiltersMenu(props: CharacterFiltersMenuProps) {
    const { ALL, DONE, PENDING } = INTERACTION_FILTER;
    const {
        filters: { conversation, gift, giftName },
        giftNames,
        canInteract,
        onChange
    } = props;
    const id = useId();

    return (
        <div className="character-filters">
            <button
                className="form-action character-filters-toggle"
                type="button"
                popoverTarget={id}
                data-active={!!giftName || (canInteract && (conversation !== ALL || gift !== ALL))}
            >
                <span className="character-filters-icon" aria-hidden="true" />
                Filtros
            </button>
            <div
                className="character-filters-panel"
                id={id}
                popover="auto"
                role="group"
                aria-label="Filtros de personajes"
            >
                <div className="form-field">
                    <label htmlFor={`${id}-gift-name`}>Tipo de regalo</label>
                    <select
                        id={`${id}-gift-name`}
                        value={giftName}
                        onChange={({ currentTarget: { value } }) => onChange({ conversation, gift, giftName: value })}
                    >
                        <option value="">Todos los regalos</option>
                        {giftNames.map(function renderGiftName(name) {
                            return (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            );
                        })}
                    </select>
                </div>
                {canInteract && (
                    <>
                        <div className="form-field">
                            <label htmlFor={`${id}-conversation`}>Conversación de hoy</label>
                            <select
                                id={`${id}-conversation`}
                                value={conversation}
                                onChange={({ currentTarget: { value } }) => {
                                    onChange({ conversation: readInteractionFilter(value), gift, giftName });
                                }}
                            >
                                <option value={ALL}>Todas</option>
                                <option value={DONE}>Registradas</option>
                                <option value={PENDING}>Sin registrar</option>
                            </select>
                        </div>
                        <div className="form-field">
                            <label htmlFor={`${id}-gift`}>Regalo de hoy</label>
                            <select
                                id={`${id}-gift`}
                                value={gift}
                                onChange={({ currentTarget: { value } }) => {
                                    onChange({ conversation, gift: readInteractionFilter(value), giftName });
                                }}
                            >
                                <option value={ALL}>Todos</option>
                                <option value={DONE}>Enviados</option>
                                <option value={PENDING}>Sin enviar</option>
                            </select>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function CharacterPortrait(props: CharacterPortraitProps) {
    const { id, name } = props;
    const { executeApiRequest } = useOperationContext();
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        let objectUrl: string | undefined;
        void executeApiRequest((api) => api.getCharacterImage({ id })).then((result) => {
            if (active && result.success) {
                objectUrl = URL.createObjectURL(result.data);
                setImageUrl(objectUrl);
            }
        });

        return () => {
            active = false;
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [executeApiRequest, id]);

    return (
        <img
            className="character-portrait"
            src={imageUrl ?? DEFAULT_CHARACTER_IMAGE}
            alt={imageUrl ? name : ""}
            decoding="async"
            onError={imageUrl ? () => setImageUrl(null) : undefined}
        />
    );
}
function CharacterCard(props: CharacterCardProps) {
    const {
        character: { id, name: characterName, gifts, interaction },
        imageVersion,
        interactionStatus,
        onInteractionSaved,
        management
    } = props;
    const { executeApiRequest } = useOperationContext();
    const { error, isSubmitting, submit } = useFormSubmission();

    const canRegisterTalk = !!onInteractionSaved && !interactionStatus?.talked;
    const canRegisterGift = !!onInteractionSaved && !interactionStatus?.gifted;

    async function registerInteraction(field: InteractionDateField) {
        if (!onInteractionSaved) {
            return;
        }

        const today = getUtcDate();
        const update = field === "last_talk_date" ? { last_talk_date: today } : { last_gift_date: today };
        const result = await submit(() => executeApiRequest((api) => api.updateInteraction({ id, ...update })));
        if (result.success) {
            onInteractionSaved(result.data);
        }
    }

    return (
        <li className="character-card" data-talked={interactionStatus?.talked} data-gifted={interactionStatus?.gifted}>
            <div className="character-card-layout">
                <div className="character-card-heading">
                    <CharacterPortrait id={id} name={characterName} key={imageVersion} />
                    <h2>{characterName}</h2>
                </div>
                <div className="character-card-content">
                    {interactionStatus && (
                        <dl className="character-details">
                            <div>
                                <dt>Última conversación</dt>
                                <dd>{interaction?.last_talk_date ?? "Sin registro"}</dd>
                            </div>
                            <div>
                                <dt>Último regalo</dt>
                                <dd>{interaction?.last_gift_date ?? "Sin registro"}</dd>
                            </div>
                        </dl>
                    )}
                    <h3>Regalos</h3>
                    {gifts.length ? (
                        <ul className="character-gifts">
                            {gifts.toSorted(compareGiftCosts).map(function renderGift({
                                id: giftId,
                                name,
                                friendship_points,
                                gems,
                                gold
                            }) {
                                return (
                                    <li className="character-gift" key={giftId}>
                                        <strong>{name}</strong>
                                        <span className="character-gift-points">
                                            {friendship_points} puntos de amistad
                                        </span>
                                        {(gems !== null || gold !== null) && (
                                            <div className="character-gift-cost">
                                                {gems !== null && (
                                                    <span className="character-gift-gems">{gems} gemas</span>
                                                )}
                                                {gold !== null && (
                                                    <span className="character-gift-gold">{gold} de oro</span>
                                                )}
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className="character-empty">Sin regalos registrados.</p>
                    )}
                    <ApiFeedback error={error} />
                    {(canRegisterTalk || canRegisterGift || management) && (
                        <div className="form-actions character-card-actions">
                            {canRegisterTalk && (
                                <button
                                    className="form-action-secondary character-talk-action"
                                    type="button"
                                    onClick={() => void registerInteraction("last_talk_date")}
                                    disabled={isSubmitting}
                                >
                                    Registrar conversación
                                </button>
                            )}
                            {canRegisterGift && (
                                <button
                                    className="form-action-secondary character-gift-action"
                                    type="button"
                                    onClick={() => void registerInteraction("last_gift_date")}
                                    disabled={isSubmitting}
                                >
                                    Registrar regalo
                                </button>
                            )}
                            {management && (
                                <>
                                    <button
                                        className="form-action-secondary"
                                        type="button"
                                        onClick={management.onEdit}
                                        disabled={management.disabled || isSubmitting}
                                        aria-label={`Editar ${characterName}`}
                                    >
                                        Editar
                                    </button>
                                    <button
                                        className="form-action-secondary form-action-danger"
                                        type="button"
                                        onClick={management.onDelete}
                                        disabled={management.disabled || isSubmitting}
                                        aria-label={`Eliminar ${characterName}`}
                                    >
                                        Eliminar
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </li>
    );
}

function CharacterDeleteForm(props: CharacterDeleteFormProps) {
    const { error, isDeleting, onDelete, onCancel } = props;

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const id = UiUtils.readFormValue(new FormData(event.currentTarget), "id").trim();
        if (id) {
            onDelete({ id });
        }
    }

    return (
        <form className="form-panel character-editor" method="post" onSubmit={handleSubmit}>
            <h2>Eliminar personaje</h2>
            <div className="form-field">
                <label htmlFor="character-delete-id">Identificador del personaje (UUID)</label>
                <input id="character-delete-id" name="id" autoFocus required disabled={isDeleting} />
                <ApiFeedback error={error} field="id" />
            </div>
            <ApiFeedback error={error} fields={["id"]} />
            <div className="form-actions">
                <button className="form-action-secondary form-action-danger" type="submit" disabled={isDeleting}>
                    Eliminar personaje
                </button>
                <button className="form-action-secondary" type="button" onClick={onCancel} disabled={isDeleting}>
                    Cancelar
                </button>
            </div>
        </form>
    );
}

function CharacterCatalog(props: CharacterCatalogProps) {
    const { canInteract, canManage } = props;
    const { ALL } = INTERACTION_FILTER;
    const today = useUtcDate();
    const searchTarget = useOutletContext<HTMLDivElement | null>();
    const { executeApiRequest, user } = useOperationContext();
    const { error: deleteError, isSubmitting: isDeleting, submit } = useFormSubmission();
    const { result, updateItems, refreshItems } = useApiList<CharacterListItem>(
        null,
        canInteract ? getCharacters : null
    );
    const [action, setAction] = useState<CharacterAction | null>(null);
    const [notice, setNotice] = useState<string>("");
    const [characters, setCharacters] = useState<readonly CharacterListItem[]>([]);
    const [filters, setFilters] = useState<CharacterInteractionFilters>({ conversation: ALL, gift: ALL, giftName: "" });
    const [imageVersions, setImageVersions] = useState<Partial<Record<string, number>>>({});
    const isBusy = isDeleting || !!action;
    const hasAdminRole = user?.roles.includes(USER_ROLE.admin) ?? false;

    const {
        result: giftCatalog,
        updateItems: updateGifts,
        refreshItems: refreshGifts
    } = useApiList<Gift>(SOCKET_ENTITY.gifts, canInteract && hasAdminRole ? getGifts : null);
    const giftVersion = giftCatalog?.success ? giftCatalog.version : undefined;

    useEffect(() => {
        if (giftVersion !== undefined) {
            refreshItems();
        }
    }, [giftVersion, refreshItems]);

    function saveGift(gift: Gift) {
        updateGifts(function updateCatalog(items) {
            const updated = [...items.filter(({ id }) => id !== gift.id), gift];
            return updated.toSorted(({ name: leftName }, { name: rightName }) => leftName.localeCompare(rightName));
        });
        updateItems(function updateCharacters(items) {
            return items.map(function updateCharacter(character) {
                const gifts = character.gifts.map(function updateGift(current) {
                    return current.id === gift.id ? { ...current, ...gift } : current;
                });
                return { ...character, gifts };
            });
        });
    }
    const { conversation, gift } = filters;
    const matchingCharacters = characters
        .map(function getCardStatus(character) {
            return { character, status: canInteract ? getCharacterInteractionStatus(character, today) : undefined };
        })
        .filter(function matchesFilters({ status }) {
            return (
                !status ||
                (matchesInteractionFilter(conversation, status.talked) && matchesInteractionFilter(gift, status.gifted))
            );
        });
    const giftNames = [
        ...new Set(matchingCharacters.flatMap(({ character: { gifts } }) => gifts.map(({ name }) => name)))
    ].toSorted();
    const giftName = giftNames.includes(filters.giftName) ? filters.giftName : "";
    if (giftName !== filters.giftName) {
        setFilters({ ...filters, giftName });
    }

    const visibleCharacters = matchingCharacters.filter(function matchesGift({ character: { gifts } }) {
        return !giftName || gifts.some(({ name }) => name === giftName);
    });

    function selectAction(selection: CharacterAction) {
        setNotice("");
        setAction(selection);
    }
    function saveCharacter({ character, imageId }: CharacterSaveResult) {
        if (character) {
            updateItems((items) => {
                const previous = items.find(({ id }) => id === character.id);
                const updated = items.filter(({ id }) => id !== character.id);
                updated.push({ ...character, interaction: previous?.interaction ?? null });
                return updated.toSorted((left, right) => left.name.localeCompare(right.name));
            });
            const message = action?.kind === "edit" ? "Personaje actualizado." : "Personaje añadido.";
            setNotice(imageId ? `${message} Imagen guardada.` : message);
        }

        if (imageId) {
            setImageVersions((current) => ({ ...current, [imageId]: (current[imageId] ?? 0) + 1 }));
            if (!character) {
                setNotice("Imagen guardada.");
            }
        }

        setAction(null);
    }

    async function deleteCharacter({ id, name }: CharacterDeleteTarget) {
        const label = name ?? id;
        if (
            !window.confirm(
                `¿Eliminar definitivamente a ${label}? Se borrarán sus asociaciones e interacciones, pero se conservarán los regalos compartidos.`
            )
        ) {
            return;
        }

        setNotice("");
        const response = await submit(() => executeApiRequest((api) => api.deleteCharacter({ id })));
        if (response.success) {
            updateItems((items) => items.filter(({ id: itemId }) => itemId !== response.data.id));
            setAction(null);
            setNotice("Personaje eliminado.");
        }
    }

    function saveInteraction({ character_id, ...interaction }: InteractionResponse) {
        updateItems(function updateInteractions(items) {
            return items.map(function updateCharacter(character) {
                return character.id === character_id ? { ...character, interaction } : character;
            });
        });
    }

    return (
        <>
            {canInteract && (
                <NameSearch
                    items={result?.success ? result.data : undefined}
                    getName={getCharacterName}
                    onResultsChange={setCharacters}
                    target={searchTarget}
                />
            )}
            {canManage && (
                <div className="form-actions character-admin-actions">
                    <button
                        className="form-action form-action-add"
                        type="button"
                        aria-label="Añadir personaje"
                        title="Añadir personaje"
                        onClick={() => selectAction({ kind: "create" })}
                        disabled={isBusy || (canInteract && !result)}
                    >
                        <span aria-hidden="true">+</span>
                    </button>
                    {(!canInteract || result?.success === false) && (
                        <>
                            <button
                                className="form-action-secondary"
                                type="button"
                                onClick={() => selectAction({ kind: "edit" })}
                                disabled={isBusy}
                            >
                                Editar por identificador
                            </button>
                            <button
                                className="form-action-secondary form-action-danger"
                                type="button"
                                onClick={() => selectAction({ kind: "delete" })}
                                disabled={isBusy}
                            >
                                Eliminar por identificador
                            </button>
                        </>
                    )}
                </div>
            )}
            <p className="form-notice" role="status">
                {notice}
            </p>
            {canManage && action?.kind === "delete" ? (
                <CharacterDeleteForm
                    error={deleteError}
                    isDeleting={isDeleting}
                    onDelete={(target) => void deleteCharacter(target)}
                    onCancel={() => setAction(null)}
                />
            ) : (
                <ApiFeedback error={deleteError} />
            )}
            {canManage && action && action.kind !== "delete" && (
                <CharacterEditor
                    key={action.kind === "edit" ? (action.character?.id ?? "edit") : "create"}
                    isEditing={action.kind === "edit"}
                    character={action.kind === "edit" ? action.character : undefined}
                    giftCatalog={giftCatalog}
                    onRefreshGifts={refreshGifts}
                    onSaved={saveCharacter}
                    onGiftSaved={saveGift}
                    onCancel={() => setAction(null)}
                />
            )}
            {canInteract && !result && (
                <p className="character-catalog-status" role="status">
                    Cargando personajes…
                </p>
            )}
            {result?.success === false && <ApiFeedback error={result.error} />}
            {result?.success &&
                (visibleCharacters.length ? (
                    <ul className="character-grid" role="list">
                        {visibleCharacters.map(function renderCharacter({ character, status }) {
                            return (
                                <CharacterCard
                                    key={character.id}
                                    character={character}
                                    imageVersion={imageVersions[character.id] ?? 0}
                                    interactionStatus={status}
                                    onInteractionSaved={canInteract && !canManage ? saveInteraction : undefined}
                                    management={
                                        canManage
                                            ? {
                                                  onEdit: () => selectAction({ kind: "edit", character }),
                                                  onDelete: () => void deleteCharacter(character),
                                                  disabled: isBusy
                                              }
                                            : undefined
                                    }
                                />
                            );
                        })}
                    </ul>
                ) : (
                    <p className="character-catalog-status" role="status">
                        {result.data.length ? "No hay personajes que coincidan." : "No hay personajes en el pueblo."}
                    </p>
                ))}
            {result?.success && (
                <CharacterFiltersMenu
                    filters={filters}
                    giftNames={giftNames}
                    canInteract={canInteract}
                    onChange={setFilters}
                />
            )}
        </>
    );
}

export default function CatVsZombiesPage() {
    const { user, isRestoringSession, isAdministrationMode } = useOperationContext();
    const { admin, cvz } = USER_ROLE;
    const canInteract = user?.roles.includes(cvz) ?? false;
    const canReadGifts = canInteract && (user?.roles.includes(admin) ?? false);
    const canManage = isAdministrationMode && canReadGifts;

    return (
        <section className="cat-vs-zombies-page">
            <h1 className="visually-hidden">Personajes del pueblo</h1>
            {!isRestoringSession && !canInteract && (
                <p className="character-catalog-status">Debes iniciar sesión para ver el contenido.</p>
            )}
            {isRestoringSession ? (
                <p className="character-catalog-status" role="status">
                    Comprobando sesión…
                </p>
            ) : (
                user &&
                (canInteract || canManage) && (
                    <CharacterCatalog
                        key={`${user.id}:${canInteract}:${canReadGifts}:${canManage}`}
                        canInteract={canInteract}
                        canManage={canManage}
                    />
                )
            )}
        </section>
    );
}

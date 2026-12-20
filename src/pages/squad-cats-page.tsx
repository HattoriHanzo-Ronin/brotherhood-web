import type { GameEvent } from "../types/events/event";
import { useEffect, useId, useState } from "react";
import { useOutletContext } from "react-router";
import SquadCatSquadMenu from "../components/squad-cat-squad-menu";
import { useAppContext } from "../components/app-context-provider";
import ApiFeedback from "../components/api-feedback";
import SquadCatCard from "../components/squad-cat-card";
import SquadCatEditor from "../components/squad-cat-editor";
import SquadCatSkinEditor from "../components/squad-cat-skin-editor";

import NameSearch from "../components/name-search";
import { useOperationContext } from "../components/operation-provider";
import USER_ROLE from "../config/auth/user-role";
import SQUAD_CAT_RARITIES from "../config/squad-cats/squad-cat-rarities";
import useApiList from "../hooks/use-api-list";
import useFormSubmission from "../hooks/use-form-submission";
import type {
    SquadCat,
    SquadCatRarity,
    SquadCatSaveResult,
    SquadCatSkin,
    SquadCatSkinSaveResult
} from "../types/squad-cats/squad-cat";
import type {
    SquadCatAction,
    SquadCatCatalogProps,
    SquadCatFiltersProps,
    SquadCatSkinAction
} from "../types/squad-cats/squad-cat-presentation";
import UiUtils from "../utils/ui-utils";
import type ApiUtils from "../utils/api-utils";
import "../styles/pages/squad-cats-page.css";

function getSquadCats(api: ApiUtils) {
    return api.getSquadCats();
}

function getCatName(cat: SquadCat): string {
    return UiUtils.formatEventName(cat);
}

function SquadCatFilters(props: SquadCatFiltersProps) {
    const { rarity, onChange } = props;
    const id = useId();
    return (
        <div className="squad-cat-filters">
            <button
                type="button"
                className="form-action squad-cat-filters-toggle"
                popoverTarget={id}
                data-active={!!rarity}
            >
                <span className="squad-cat-filters-icon" aria-hidden="true" />
                Filtros
            </button>
            <div
                className="form-panel squad-cat-filters-panel"
                id={id}
                popover="auto"
                role="group"
                aria-label="Filtros de gatos del escuadrón"
            >
                <div className="form-field">
                    <label htmlFor={`${id}-rarity`}>Rareza</label>
                    <select
                        id={`${id}-rarity`}
                        value={rarity}
                        onChange={({ currentTarget: { value } }) => onChange(value as SquadCatRarity | "")}
                    >
                        <option value="">Todas las rarezas</option>
                        {Object.entries(SQUAD_CAT_RARITIES).map(function renderRarity([value, { label }]) {
                            return (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            );
                        })}
                    </select>
                </div>
            </div>
        </div>
    );
}

function SquadCatCatalog(props: SquadCatCatalogProps) {
    const { canList, canManage } = props;
    const { syncSquadCat, syncSquadCats, removeSquadCat, skinImageVersions, refreshSkinImage } = useAppContext();
    const searchTarget = useOutletContext<HTMLDivElement | null>();
    const { executeApiRequest } = useOperationContext();
    const { result, updateItems, refreshItems } = useApiList<SquadCat>(null, canList ? getSquadCats : null);
    const { error, isSubmitting, submit } = useFormSubmission();
    const [cats, setCats] = useState<readonly SquadCat[]>([]);
    const [rarity, setRarity] = useState<SquadCatRarity | "">("");
    const [action, setAction] = useState<SquadCatAction | null>(null);
    const [notice, setNotice] = useState<string>("");
    const [imageVersions, setImageVersions] = useState<Partial<Record<string, number>>>({});
    const [skinAction, setSkinAction] = useState<SquadCatSkinAction | null>(null);
    const busy = !!action || !!skinAction || isSubmitting;
    const visibleCats = cats.filter(function matchesRarity({ rarity: catRarity }) {
        return !rarity || catRarity === rarity;
    });

    useEffect(() => {
        if (result?.success) {
            syncSquadCats(result.data);
        }
    }, [result, syncSquadCats]);

    function saveEvent(event: GameEvent) {
        updateItems(function updateEventMetadata(items) {
            return items.map(function updateResource(resource) {
                return resource.event_id === event.id ? { ...resource, event } : resource;
            });
        });
    }

    function saveCat(saved: SquadCatSaveResult) {
        const { cat, imageId } = saved;
        syncSquadCat(saved);
        if (cat) {
            updateItems(function updateCats(items) {
                return [...items.filter(({ id }) => id !== cat.id), cat].toSorted(function compareNames(
                    { name: leftName },
                    { name: rightName }
                ) {
                    return leftName.localeCompare(rightName);
                });
            });
        }

        if (imageId) {
            setImageVersions((current) => ({ ...current, [imageId]: (current[imageId] ?? 0) + 1 }));
        }

        setNotice("Gato guardado.");
        setAction(null);
    }

    async function deleteCat({ id, name }: SquadCat) {
        if (
            !window.confirm(
                `¿Eliminar definitivamente a ${name}? También se borrarán sus habilidades, skins y todas sus imágenes.`
            )
        ) {
            return;
        }

        setNotice("");
        const response = await submit(() => executeApiRequest((api) => api.deleteSquadCat({ id })));
        if (response.success) {
            updateItems((items) => items.filter(({ id: itemId }) => itemId !== response.data.id));
            removeSquadCat({ id: response.data.id });
            setNotice("Gato eliminado.");
            return;
        }

        if (response.error.code === "SQUAD_CAT_NOT_FOUND") {
            handleMissing();
        }
    }

    function handleMissing() {
        setAction(null);
        setSkinAction(null);
        refreshItems();
        setNotice("El registro ya no existe. Se ha actualizado el listado.");
    }

    function editSkin(selection: SquadCatSkinAction) {
        setNotice("");
        setSkinAction(selection);
    }

    function saveSkin({ skin, imageId }: SquadCatSkinSaveResult) {
        const { cat_id, ...nestedSkin } = skin;
        updateItems(function updateCats(items) {
            return items.map(function updateCat(cat) {
                if (cat.id !== cat_id) {
                    return cat;
                }

                const skins = [...cat.skins.filter(({ id }) => id !== skin.id), nestedSkin];
                return {
                    ...cat,
                    skins: skins.toSorted(({ name: left }, { name: right }) => left.localeCompare(right))
                };
            });
        });

        if (imageId) {
            refreshSkinImage({ id: imageId });
        }

        setSkinAction(null);
        setNotice("Skin guardada.");
    }

    async function deleteSkin(skin: SquadCatSkin) {
        const { id, cat_id, name } = skin;
        if (!window.confirm(`¿Eliminar la skin ${name} y su imagen? El gato y las demás skins se conservarán.`)) {
            return;
        }

        setNotice("");
        const response = await submit(() => executeApiRequest((api) => api.deleteSquadCatSkin({ id })));
        if (response.success) {
            updateItems(function updateCats(items) {
                return items.map(function updateCat(cat) {
                    return cat.id === cat_id
                        ? { ...cat, skins: cat.skins.filter(({ id: skinId }) => skinId !== response.data.id) }
                        : cat;
                });
            });
            setNotice("Skin eliminada.");
            return;
        }

        if (response.error.code === "SQUAD_CAT_SKIN_NOT_FOUND" || response.error.code === "SQUAD_CAT_NOT_FOUND") {
            handleMissing();
        }
    }

    return (
        <>
            {canList && (
                <NameSearch
                    items={result?.success ? result.data : undefined}
                    getName={getCatName}
                    onResultsChange={setCats}
                    target={searchTarget}
                />
            )}

            {canList && <SquadCatSquadMenu target={searchTarget} />}
            {canManage && (
                <div className="form-actions squad-cat-admin-actions">
                    <button
                        className="form-action form-action-add"
                        type="button"
                        aria-label="Añadir gato del escuadrón"
                        title="Añadir gato del escuadrón"
                        disabled={busy || (canList && !result)}
                        onClick={() => {
                            setNotice("");
                            setAction({ kind: "create" });
                        }}
                    >
                        <span aria-hidden="true">+</span>
                    </button>
                    {(!canList || result?.success === false) && (
                        <button
                            className="form-action-secondary"
                            type="button"
                            disabled={busy}
                            onClick={() => {
                                setNotice("");
                                setAction({ kind: "edit" });
                            }}
                        >
                            Editar por identificador
                        </button>
                    )}
                </div>
            )}
            {canManage && action && (
                <SquadCatEditor
                    cat={action.cat}
                    isEditing={action.kind === "edit"}
                    key={action.cat?.id ?? action.kind}
                    onSaved={saveCat}
                    onEventSaved={saveEvent}
                    onCancel={() => setAction(null)}
                    onMissing={handleMissing}
                />
            )}
            {canManage && skinAction && (
                <SquadCatSkinEditor
                    key={skinAction.skin?.id ?? skinAction.catId}
                    catId={skinAction.catId}
                    skin={skinAction.skin}
                    onSaved={saveSkin}
                    onCancel={() => setSkinAction(null)}
                    onMissing={handleMissing}
                />
            )}
            {notice && (
                <p className="squad-cat-status" role="status">
                    {notice}
                </p>
            )}
            <ApiFeedback error={error} />
            {canList && !result && (
                <p className="squad-cat-status" role="status">
                    Cargando gatos del escuadrón…
                </p>
            )}
            {result?.success === false && <ApiFeedback error={result.error} />}
            {result?.success && visibleCats.length === 0 && (
                <p className="squad-cat-status" role="status">
                    No hay gatos del escuadrón que coincidan.
                </p>
            )}
            {visibleCats.length > 0 && (
                <ul className="squad-cat-grid">
                    {visibleCats.map(function renderCat(cat) {
                        return (
                            <SquadCatCard
                                key={cat.id}
                                cat={cat}
                                canManage={canManage}
                                disabled={busy}
                                imageVersion={imageVersions[cat.id] ?? 0}
                                onEdit={() => {
                                    setNotice("");
                                    setAction({ kind: "edit", cat });
                                }}
                                onDelete={() => void deleteCat(cat)}
                                skinImageVersions={skinImageVersions}
                                onAddSkin={() => editSkin({ catId: cat.id })}
                                onEditSkin={(skin) => editSkin({ catId: cat.id, skin: { ...skin, cat_id: cat.id } })}
                                onDeleteSkin={(skin) => void deleteSkin({ ...skin, cat_id: cat.id })}
                            />
                        );
                    })}
                </ul>
            )}
            {result?.success && <SquadCatFilters rarity={rarity} onChange={setRarity} />}
        </>
    );
}

export default function SquadCatsPage() {
    const { user, isRestoringSession, isAdministrationMode } = useOperationContext();
    const { cvz, admin } = USER_ROLE;
    const canList = user?.roles.includes(cvz) ?? false;
    const canManage = canList && (user?.roles.includes(admin) ?? false) && isAdministrationMode;
    return (
        <section className="squad-cats-page">
            <h1 className="visually-hidden">Gatos del escuadrón</h1>
            {!isRestoringSession && !canList && (
                <p className="squad-cat-status">Debes iniciar sesión para ver el contenido.</p>
            )}
            {isRestoringSession ? (
                <p className="squad-cat-status" role="status">
                    Comprobando sesión…
                </p>
            ) : (
                user &&
                canList && (
                    <SquadCatCatalog
                        key={`${user.id}:${canList}:${canManage}`}
                        canList={canList}
                        canManage={canManage}
                    />
                )
            )}
        </section>
    );
}

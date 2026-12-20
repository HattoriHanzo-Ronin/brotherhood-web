import { useId, useState } from "react";
import { useOutletContext } from "react-router";
import ApiFeedback from "../components/api-feedback";
import SquadCatCard from "../components/squad-cat-card";
import NameSearch from "../components/name-search";
import { useOperationContext } from "../components/operation-provider";
import USER_ROLE from "../config/auth/user-role";
import SQUAD_CAT_RARITIES from "../config/squad-cats/squad-cat-rarities";
import useApiList from "../hooks/use-api-list";
import type { SquadCat, SquadCatRarity } from "../types/squad-cats/squad-cat";
import type { SquadCatCatalogProps, SquadCatFiltersProps } from "../types/squad-cats/squad-cat-presentation";
import type ApiUtils from "../utils/api-utils";
import "../styles/pages/squad-cats-page.css";

function getSquadCats(api: ApiUtils) {
    return api.getSquadCats();
}

function getCatName({ name }: SquadCat): string {
    return name;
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
    const { canList } = props;
    const searchTarget = useOutletContext<HTMLDivElement | null>();
    const { result } = useApiList<SquadCat>(null, canList ? getSquadCats : null);
    const [cats, setCats] = useState<readonly SquadCat[]>([]);
    const [rarity, setRarity] = useState<SquadCatRarity | "">("");
    const visibleCats = cats.filter(function matchesRarity({ rarity: catRarity }) {
        return !rarity || catRarity === rarity;
    });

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
                        return <SquadCatCard key={cat.id} cat={cat} imageVersion={0} />;
                    })}
                </ul>
            )}
            {result?.success && <SquadCatFilters rarity={rarity} onChange={setRarity} />}
        </>
    );
}

export default function SquadCatsPage() {
    const { user, isRestoringSession } = useOperationContext();
    const canList = user?.roles.includes(USER_ROLE.cvz) ?? false;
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
                user && canList && <SquadCatCatalog key={`${user.id}:${canList}`} canList={canList} />
            )}
        </section>
    );
}

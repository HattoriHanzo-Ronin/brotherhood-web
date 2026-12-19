import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { NameFilterParams, NameSearchProps } from "../types/search/name-search";
import "../styles/components/name-search.css";

const DIACRITICS_REGEX = /\p{M}/gu;
const EMPTY_ITEMS: readonly never[] = [];

function normalizeName(value: string): string {
    return value.normalize("NFD").replace(DIACRITICS_REGEX, "").toLowerCase();
}

function filterByName<T>({ items, query, getName }: NameFilterParams<T>): readonly T[] {
    const search = normalizeName(query.trim());
    return search ? items.filter((item) => normalizeName(getName(item)).includes(search)) : items;
}

export default function NameSearch<T>(props: NameSearchProps<T>) {
    const { items = EMPTY_ITEMS, getName, onResultsChange, target } = props;
    const [query, setQuery] = useState<string>("");
    const results = useMemo(() => filterByName({ items, query, getName }), [items, query, getName]);

    useEffect(() => {
        onResultsChange(results);
    }, [onResultsChange, results]);
    const id = useId();
    const input = useRef<HTMLInputElement>(null);

    if (!target) {
        return null;
    }

    return createPortal(
        <div className="name-search">
            <button
                className="app-menu-toggle name-search-toggle"
                type="button"
                aria-label="Buscar por nombre"
                title="Buscar por nombre"
                data-active={!!query.trim()}
                popoverTarget={id}
            >
                <span className="name-search-icon" aria-hidden="true" />
            </button>
            <div
                className="name-search-panel"
                id={id}
                popover="auto"
                role="search"
                aria-label="Buscar por nombre"
                onToggle={({ newState }) => {
                    if (newState === "open") {
                        input.current?.focus();
                    }
                }}
            >
                <div className="form-field">
                    <label htmlFor={`${id}-query`}>Buscar por nombre</label>
                    <div className="name-search-field">
                        <input
                            id={`${id}-query`}
                            ref={input}
                            type="search"
                            value={query}
                            onChange={({ currentTarget: { value } }) => setQuery(value)}
                        />
                        {query && (
                            <button
                                className="name-search-clear"
                                type="button"
                                aria-label="Limpiar búsqueda"
                                title="Limpiar búsqueda"
                                onClick={() => {
                                    setQuery("");
                                    input.current?.focus();
                                }}
                            >
                                <span aria-hidden="true">×</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>,
        target
    );
}

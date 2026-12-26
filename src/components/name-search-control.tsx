import { useId, useRef } from "react";
import { createPortal } from "react-dom";
import type { NameSearchControlProps } from "../types/search/name-search";
import "../styles/components/name-search.css";

export default function NameSearchControl(props: NameSearchControlProps) {
    const { target, query, onQueryChange, label } = props;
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
                aria-label={label}
                title={label}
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
                aria-label={label}
                onToggle={({ newState }) => {
                    if (newState === "open") {
                        input.current?.focus();
                    }
                }}
            >
                <div className="form-field">
                    <label htmlFor={`${id}-query`}>{label}</label>
                    <div className="name-search-field">
                        <input
                            id={`${id}-query`}
                            ref={input}
                            type="search"
                            value={query}
                            onChange={({ currentTarget: { value } }) => onQueryChange(value)}
                        />
                        {query && (
                            <button
                                className="name-search-clear"
                                type="button"
                                aria-label="Limpiar búsqueda"
                                title="Limpiar búsqueda"
                                onClick={() => {
                                    onQueryChange("");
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

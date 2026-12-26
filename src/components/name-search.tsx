import { useEffect, useMemo, useState } from "react";
import type { NameFilterParams, NameSearchProps } from "../types/search/name-search";
import NameSearchControl from "./name-search-control";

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
    return <NameSearchControl target={target} query={query} onQueryChange={setQuery} label="Buscar por nombre" />;
}

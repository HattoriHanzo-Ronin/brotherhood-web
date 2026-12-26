import type { Dispatch, SetStateAction } from "react";

export type NameSearchProps<T> = {
    readonly items?: readonly T[];
    readonly getName: (item: T) => string;
    readonly onResultsChange: Dispatch<SetStateAction<readonly T[]>>;
    readonly target: HTMLElement | null;
};

export type NameFilterParams<T> = {
    readonly items: readonly T[];
    readonly query: string;
    readonly getName: (item: T) => string;
};

export type NameSearchControlProps = {
    readonly target: HTMLElement | null;
    readonly query: string;
    readonly label: string;
    readonly onQueryChange: (query: string) => void;
};

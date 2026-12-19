import type { CharacterListItem } from "./character";
export type CharacterCatalogProps = {
    readonly canInteract: boolean;
};

export type CharacterCardProps = {
    readonly character: CharacterListItem;
};

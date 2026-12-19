type CharacterIdentity = { readonly id: string; readonly name: string };

export type Gift = CharacterIdentity & {
    readonly friendship_points: number;
    readonly gems: number | null;
    readonly gold: number | null;
};
export type Character = CharacterIdentity & { readonly gifts: Gift[] };

type CharacterInteraction = { readonly last_gift_date: string | null; readonly last_talk_date: string | null };

export type CharacterListItem = Character & { readonly interaction: CharacterInteraction | null };

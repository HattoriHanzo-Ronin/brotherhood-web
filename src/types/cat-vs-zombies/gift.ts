export type Gift = {
    readonly id: string;
    readonly name: string;
    readonly gems: number | null;
    readonly gold: number | null;
};

/** Shared gift data and the version read from the same API snapshot */
export type GiftsResponse = { readonly version: string; readonly data: Gift[] };

export type CreateGiftRequest = Pick<Gift, "name"> & Partial<Pick<Gift, "gems" | "gold">>;
export type UpdateGiftRequest = Pick<Gift, "id"> & Partial<CreateGiftRequest>;

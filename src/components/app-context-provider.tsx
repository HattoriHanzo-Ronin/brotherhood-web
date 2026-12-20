import { createContext, useCallback, useContext, useState } from "react";
import type { PropsWithChildren } from "react";
import type { AppContextValue } from "../types/app/app-context";
import type { SquadCatSkinRequest, SquadCatStarsRequest } from "../types/squad-cats/squad-cat-squad";

const APP_CONTEXT = createContext<AppContextValue | undefined>(undefined);

export function useAppContext(): AppContextValue {
    const context = useContext(APP_CONTEXT);
    if (!context) {
        throw new Error("useAppContext requires its provider");
    }

    return context;
}

export default function AppContextProvider(props: PropsWithChildren) {
    const [catStars, setStars] = useState<Partial<Record<string, number>>>({});
    const [equippedSkins, setSkins] = useState<Partial<Record<string, string | null>>>({});

    const setCatStars = useCallback(({ id, stars }: SquadCatStarsRequest): void => {
        setStars((current) => ({ ...current, [id]: stars }));
    }, []);

    const setCatSkin = useCallback(({ id, skinId }: SquadCatSkinRequest): void => {
        setSkins((current) => ({ ...current, [id]: skinId }));
    }, []);

    const contextValue: AppContextValue = {
        catStars,
        equippedSkins,
        setCatSkin,
        setCatStars
    };

    return <APP_CONTEXT.Provider value={contextValue}>{props.children}</APP_CONTEXT.Provider>;
}

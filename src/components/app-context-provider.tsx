import { createContext, useCallback, useContext, useState } from "react";
import type { PropsWithChildren } from "react";
import SQUAD_CAT_SQUAD from "../config/squad-cats/squad-cat-squad";
import type { AppContextValue } from "../types/app/app-context";
import type {
    SquadCat,
    SquadCatIdRequest,
    SquadCatSaveResult,
    SquadCatSkinIdRequest
} from "../types/squad-cats/squad-cat";
import type {
    SquadCatEquipment,
    SquadCatSkinRequest,
    SquadCatSquadMember,
    SquadCatStarsRequest
} from "../types/squad-cats/squad-cat-squad";

const APP_CONTEXT = createContext<AppContextValue | undefined>(undefined);

export function useAppContext(): AppContextValue {
    const context = useContext(APP_CONTEXT);
    if (!context) {
        throw new Error("useAppContext requires its provider");
    }

    return context;
}

export default function AppContextProvider(props: PropsWithChildren) {
    const [squad, setSquad] = useState<SquadCatSquadMember[]>([]);
    const [catStars, setStars] = useState<Partial<Record<string, number>>>({});
    const [equippedSkins, setSkins] = useState<Partial<Record<string, string | null>>>({});
    const [skinImageVersions, setSkinImageVersions] = useState<Partial<Record<string, number>>>({});
    const [equipment, setEquipment] = useState<SquadCatEquipment | null>(null);

    const toggleSquadCat = useCallback((member: SquadCatSquadMember): void => {
        const {
            cat: { id }
        } = member;
        setSquad((current) => {
            if (current.some(({ cat: { id: memberId } }) => memberId === id)) {
                return current.filter(({ cat: { id: memberId } }) => memberId !== id);
            }

            return current.length < SQUAD_CAT_SQUAD.MAX_MEMBERS ? [...current, member] : current;
        });
    }, []);

    const removeSquadCat = useCallback(({ id }: SquadCatIdRequest): void => {
        setSquad((current) => current.filter(({ cat: { id: memberId } }) => memberId !== id));
    }, []);

    const setCatStars = useCallback(({ id, stars }: SquadCatStarsRequest): void => {
        setStars((current) => ({ ...current, [id]: stars }));
    }, []);

    const setCatSkin = useCallback(({ id, skinId }: SquadCatSkinRequest): void => {
        setSkins((current) => ({ ...current, [id]: skinId }));
    }, []);

    const refreshSkinImage = useCallback(({ id }: SquadCatSkinIdRequest): void => {
        setSkinImageVersions((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
    }, []);

    const syncSquadCat = useCallback(({ cat, imageId }: SquadCatSaveResult): void => {
        setSquad(function updateMembers(current) {
            return current.map(function syncMember(member) {
                const {
                    cat: { id },
                    imageVersion
                } = member;
                if (id !== cat?.id && id !== imageId) {
                    return member;
                }

                return {
                    cat: cat?.id === id ? cat : member.cat,
                    imageVersion: imageVersion + (imageId === id ? 1 : 0)
                };
            });
        });
    }, []);

    const syncSquadCats = useCallback((cats: readonly SquadCat[]): void => {
        setSquad(function updateMembers(current) {
            return current.flatMap(function syncMember(member) {
                const {
                    cat: { id }
                } = member;
                const cat = cats.find(({ id: catId }) => catId === id);
                return cat ? [{ ...member, cat }] : [];
            });
        });
    }, []);

    const contextValue: AppContextValue = {
        squad,
        catStars,
        equippedSkins,
        setCatSkin,
        equipment,
        setEquipment,
        toggleSquadCat,
        removeSquadCat,
        setCatStars,
        syncSquadCat,
        syncSquadCats,
        skinImageVersions,
        refreshSkinImage
    };

    return <APP_CONTEXT.Provider value={contextValue}>{props.children}</APP_CONTEXT.Provider>;
}

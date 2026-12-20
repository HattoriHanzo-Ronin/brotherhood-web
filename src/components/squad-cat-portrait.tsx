import { useEffect, useState } from "react";
import DEFAULT_CHARACTER_IMAGE from "../config/cat-vs-zombies/default-character-image";
import type { SquadCatPortraitProps } from "../types/squad-cats/squad-cat-squad";
import { useOperationContext } from "./operation-provider";

export default function SquadCatPortrait(props: SquadCatPortraitProps) {
    const { id, name, imageVersion } = props;
    const { executeApiRequest } = useOperationContext();
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        let objectUrl: string | undefined;
        setImageUrl(null);
        void executeApiRequest((api) => api.getSquadCatImage({ id })).then((result) => {
            if (active && result.success) {
                objectUrl = URL.createObjectURL(result.data);
                setImageUrl(objectUrl);
            }
        });
        return () => {
            active = false;
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [executeApiRequest, id, imageVersion]);

    return (
        <img
            className="squad-cat-portrait"
            src={imageUrl ?? DEFAULT_CHARACTER_IMAGE}
            alt={name}
            onError={() => setImageUrl(DEFAULT_CHARACTER_IMAGE)}
        />
    );
}

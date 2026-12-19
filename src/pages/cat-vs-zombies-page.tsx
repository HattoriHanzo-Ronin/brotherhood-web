import { useState } from "react";
import { useOutletContext } from "react-router";
import ApiFeedback from "../components/api-feedback";
import NameSearch from "../components/name-search";
import { useOperationContext } from "../components/operation-provider";
import USER_ROLE from "../config/auth/user-role";
import useApiList from "../hooks/use-api-list";
import type { CharacterListItem } from "../types/cat-vs-zombies/character";
import type { CharacterCardProps, CharacterCatalogProps } from "../types/cat-vs-zombies/character-catalog";
import type ApiUtils from "../utils/api-utils";
import "../styles/pages/cat-vs-zombies-page.css";

function getCharacters(api: ApiUtils) {
    return api.getCharacters();
}

function getCharacterName({ name }: CharacterListItem): string {
    return name;
}
function CharacterCard(props: CharacterCardProps) {
    const {
        character: { name: characterName, gifts }
    } = props;

    return (
        <li className="character-card">
            <div className="character-card-layout">
                <div className="character-card-heading">
                    <h2>{characterName}</h2>
                </div>
                <div className="character-card-content">
                    <h3>Regalos</h3>
                    {gifts.length ? (
                        <ul className="character-gifts">
                            {gifts.map(function renderGift({ id: giftId, name, friendship_points, gems, gold }) {
                                return (
                                    <li className="character-gift" key={giftId}>
                                        <strong>{name}</strong>
                                        <span className="character-gift-points">
                                            {friendship_points} puntos de amistad
                                        </span>
                                        {(gems !== null || gold !== null) && (
                                            <div className="character-gift-cost">
                                                {gems !== null && (
                                                    <span className="character-gift-gems">{gems} gemas</span>
                                                )}
                                                {gold !== null && (
                                                    <span className="character-gift-gold">{gold} de oro</span>
                                                )}
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className="character-empty">Sin regalos registrados.</p>
                    )}
                </div>
            </div>
        </li>
    );
}

function CharacterCatalog(props: CharacterCatalogProps) {
    const { canInteract } = props;
    const searchTarget = useOutletContext<HTMLDivElement | null>();
    const { result } = useApiList<CharacterListItem>(null, canInteract ? getCharacters : null);
    const [characters, setCharacters] = useState<readonly CharacterListItem[]>([]);

    return (
        <>
            {canInteract && (
                <NameSearch
                    items={result?.success ? result.data : undefined}
                    getName={getCharacterName}
                    onResultsChange={setCharacters}
                    target={searchTarget}
                />
            )}

            {canInteract && !result && (
                <p className="character-catalog-status" role="status">
                    Cargando personajes…
                </p>
            )}
            {result?.success === false && <ApiFeedback error={result.error} />}
            {result?.success &&
                (characters.length ? (
                    <ul className="character-grid" role="list">
                        {characters.map(function renderCharacter(character) {
                            return <CharacterCard key={character.id} character={character} />;
                        })}
                    </ul>
                ) : (
                    <p className="character-catalog-status" role="status">
                        {result.data.length ? "No hay personajes que coincidan." : "No hay personajes en el pueblo."}
                    </p>
                ))}
        </>
    );
}

export default function CatVsZombiesPage() {
    const { user, isRestoringSession } = useOperationContext();
    const canInteract = user?.roles.includes(USER_ROLE.cvz) ?? false;

    return (
        <section className="cat-vs-zombies-page">
            <h1 className="visually-hidden">Personajes del pueblo</h1>
            {!isRestoringSession && !canInteract && (
                <p className="character-catalog-status">Debes iniciar sesión para ver el contenido.</p>
            )}
            {isRestoringSession ? (
                <p className="character-catalog-status" role="status">
                    Comprobando sesión…
                </p>
            ) : (
                user && canInteract && <CharacterCatalog key={`${user.id}:${canInteract}`} canInteract={canInteract} />
            )}
        </section>
    );
}

import { useId, useState } from "react";
import type { CharacterGiftsProps } from "../types/cat-vs-zombies/character-catalog";
import type { CharacterGift } from "../types/cat-vs-zombies/character";

const GIFTS_PER_PAGE = 4;

function compareGiftCosts(
    { gems: leftGems, gold: leftGold }: CharacterGift,
    { gems: rightGems, gold: rightGold }: CharacterGift
): number {
    return (leftGems ?? 0) - (rightGems ?? 0) || (leftGold ?? 0) - (rightGold ?? 0);
}

function CharacterGifts(props: CharacterGiftsProps) {
    const { gifts } = props;
    const id = useId();
    const [page, setPage] = useState<number>(0);
    const pageCount = Math.ceil(gifts.length / GIFTS_PER_PAGE);
    const currentPage = Math.min(page, Math.max(0, pageCount - 1));
    if (page !== currentPage) {
        setPage(currentPage);
    }

    if (!gifts.length) {
        return <p className="character-empty">Sin regalos registrados.</p>;
    }

    const visibleGifts = gifts
        .toSorted(compareGiftCosts)
        .slice(currentPage * GIFTS_PER_PAGE, (currentPage + 1) * GIFTS_PER_PAGE);
    const hasPages = pageCount > 1;

    return (
        <div className="character-gift-pages">
            <div className="character-gift-frame" data-paginated={hasPages}>
                {hasPages && (
                    <button
                        className="character-gift-arrow"
                        type="button"
                        aria-label="Regalos anteriores"
                        aria-controls={id}
                        disabled={currentPage === 0}
                        onClick={() => setPage(currentPage - 1)}
                    >
                        <span aria-hidden="true">‹</span>
                    </button>
                )}
                <ul className="character-gifts" id={id}>
                    {visibleGifts.map(function renderGift({ id: giftId, name, friendship_points, gems, gold }) {
                        return (
                            <li className="character-gift" key={giftId}>
                                <strong>{name}</strong>
                                <span className="character-gift-points">{friendship_points} puntos de amistad</span>
                                {(gems !== null || gold !== null) && (
                                    <div className="character-gift-cost">
                                        {gems !== null && <span className="character-gift-gems">{gems} gemas</span>}
                                        {gold !== null && <span className="character-gift-gold">{gold} de oro</span>}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
                {hasPages && (
                    <button
                        className="character-gift-arrow"
                        type="button"
                        aria-label="Regalos siguientes"
                        aria-controls={id}
                        disabled={currentPage === pageCount - 1}
                        onClick={() => setPage(currentPage + 1)}
                    >
                        <span aria-hidden="true">›</span>
                    </button>
                )}
            </div>
            {hasPages && (
                <div className="character-gift-pagination" role="group" aria-label="Páginas de regalos">
                    {Array.from({ length: pageCount }, function renderPage(_, index) {
                        return (
                            <button
                                className="character-gift-dot"
                                key={index}
                                type="button"
                                aria-label={`Página ${index + 1} de ${pageCount}`}
                                aria-current={currentPage === index ? "page" : undefined}
                                aria-controls={id}
                                onClick={() => setPage(index)}
                            />
                        );
                    })}
                    <span className="character-gift-page-status" role="status">
                        Página {currentPage + 1} de {pageCount}
                    </span>
                </div>
            )}
        </div>
    );
}

export default CharacterGifts;

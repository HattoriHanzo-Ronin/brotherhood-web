import SQUAD_CAT_ICONS from "../config/squad-cats/squad-cat-icons";
import type { SquadCatIconProps } from "../types/squad-cats/squad-cat-presentation";

export default function SquadCatIcon(props: SquadCatIconProps) {
    return (
        <svg
            className="squad-cat-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={SQUAD_CAT_ICONS[props.name]} />
        </svg>
    );
}

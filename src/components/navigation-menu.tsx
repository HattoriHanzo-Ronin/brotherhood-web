import type { PropsWithChildren } from "react";
import "../styles/components/navigation-menu.css";
export default function NavigationMenu(props: PropsWithChildren) {
    return <header className="app-header">{props.children}</header>;
}

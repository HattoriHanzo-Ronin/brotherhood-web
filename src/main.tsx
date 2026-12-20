import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App";
import AppContextProvider from "./components/app-context-provider";
import OperationProvider from "./components/operation-provider";
import ThemeProvider from "./components/theme-provider";
import ROUTER_BASE_PATH from "./config/navigation/router-base-path";
import "./styles/app/shell.css";
import "./styles/components/forms.css";

const ROOT_ELEMENT = document.getElementById("root");

if (!ROOT_ELEMENT) {
    throw new Error("Missing root element");
}

createRoot(ROOT_ELEMENT).render(
    <StrictMode>
        <BrowserRouter basename={ROUTER_BASE_PATH}>
            <ThemeProvider>
                <OperationProvider>
                    <AppContextProvider>
                        <App />
                    </AppContextProvider>
                </OperationProvider>
            </ThemeProvider>
        </BrowserRouter>
    </StrictMode>
);

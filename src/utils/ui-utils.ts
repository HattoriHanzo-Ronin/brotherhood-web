import type { EventResource } from "../types/events/event";

/**
 * UI utilities
 *
 * @author HattoriHanzo-Ronin
 */
export default class UiUtils {
    /**
     * Returns a resource name including its associated event
     * @param {EventResource} resource Complete character or squad cat
     * @returns {string} Display name
     */
    static formatEventName({ name, event }: EventResource): string {
        return event ? `${name} - ${event.name}` : name;
    }

    /**
     * Returns the first form value as text
     *
     * @param {FormData} data Submitted form data
     * @param {string} name Field name
     * @returns {string} Field value as text or an empty string when absent
     */
    static readFormValue(data: FormData, name: string): string {
        return String(data.get(name) ?? "");
    }
}

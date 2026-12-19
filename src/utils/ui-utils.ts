/**
 * UI utilities
 *
 * @author HattoriHanzo-Ronin
 */
export default class UiUtils {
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

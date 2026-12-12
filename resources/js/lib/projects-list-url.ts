import { useEffect, useState } from 'react';

/**
 * "Back to projects" returns to the list exactly as the investor left it:
 * the list remembers its own URL (status tab, search, category, page) for
 * this browser tab, and the project page links back to it.
 */
const KEY = 'rem:projects-list-url';

/** Call on the projects list with the current URL (usePage().url). */
export function useRememberProjectsListUrl(url: string): void {
    useEffect(() => {
        try {
            sessionStorage.setItem(KEY, url);
        } catch {
            // Storage unavailable (e.g. private mode): back goes to the plain list.
        }
    }, [url]);
}

/**
 * Where "back" goes from a project page. Falls back to the plain list when
 * nothing was remembered (direct link, new tab).
 *
 * @param listUrl The list's own URL, e.g. projectsIndex.url() → "/projects".
 */
export function useProjectsListUrl(listUrl: string): string {
    const [href, setHref] = useState(listUrl);

    useEffect(() => {
        try {
            const stored = sessionStorage.getItem(KEY);

            if (
                stored !== null &&
                (stored === listUrl || stored.startsWith(`${listUrl}?`))
            ) {
                setHref(stored);
            }
        } catch {
            // Keep the plain list.
        }
    }, [listUrl]);

    return href;
}

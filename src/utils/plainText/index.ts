const ENTITIES: Readonly<Record<string, string>> = {
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": "\"",
    "&apos;": "'",
    "&#39;": "'",
    "&nbsp;": " ",
    "&amp;": "&",
}

/** Apps send small pieces of HTML; keep only the text. */
export const plainText = (markup: string): string =>
    markup
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/?[a-z][^>]*>/gi, "")
        .replace(/&(?:lt|gt|quot|apos|nbsp|amp|#39);/g, (entity) => ENTITIES[entity])
        .trim()

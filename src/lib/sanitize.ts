import sanitizeHtml from "sanitize-html";

const MEDIA_TAGS = ["img", "figure", "figcaption"];

// Text-only variant for fields whose pictures live in a structured field instead
// (e.g. SpotHighlight.imageId) — an inline <img> there would bypass the gallery.
export function cleanTextHtml(dirty: string): string {
  return cleanHtml(dirty, { media: false });
}

export function cleanHtml(dirty: string, { media = true } = {}): string {
  if (!dirty) return "";
  return sanitizeHtml(dirty, {
    allowedTags: sanitizeHtml.defaults.allowedTags
      .concat(["h1", "h2", "u", "s", "span"])
      .concat(media ? MEDIA_TAGS : []),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "style"],
      td: ["colspan", "rowspan", "style"],
      th: ["colspan", "rowspan", "style"],
      "*": ["style"],
    },
    allowedStyles: {
      "*": {
        "text-align": [/^(left|right|center|justify)$/],
        width: [/^\d+(?:px|%)$/],
        height: [/^\d+(?:px|%)$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
    },
  });
}

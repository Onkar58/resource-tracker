export interface PreviewMetadata {
  title: string
  description: string
  image: string
}

// Lightweight client-side trigger: we don't have a dedicated metadata-preview
// endpoint, so for LINK resources the title/description are fetched server-side
// at creation time (see POST /api/resources). This helper is reserved for a
// future "preview before save" endpoint if one is added.
export const metadataApi = {
  isLikelyUrl(value: string): boolean {
    try {
      const u = new URL(value)
      return u.protocol === "http:" || u.protocol === "https:"
    } catch {
      return false
    }
  },
}

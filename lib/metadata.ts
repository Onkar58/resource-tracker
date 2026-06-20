import * as cheerio from "cheerio";

export interface UrlMetadata {
  title: string;
  description: string;
  image: string;
}

export async function fetchUrlMetadata(url: string): Promise<UrlMetadata> {
  const result: UrlMetadata = { title: "", description: "", image: "" };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; ResourceTracker/1.0; +http://localhost)",
      },
    });

    clearTimeout(timeout);

    if (!response.ok) return result;

    const html = await response.text();
    const $ = cheerio.load(html);

    // Title: og:title > twitter:title > <title>
    result.title =
      $('meta[property="og:title"]').attr("content") ||
      $('meta[name="twitter:title"]').attr("content") ||
      $("title").text() ||
      "";

    // Description: og:description > twitter:description > meta description
    result.description =
      $('meta[property="og:description"]').attr("content") ||
      $('meta[name="twitter:description"]').attr("content") ||
      $('meta[name="description"]').attr("content") ||
      "";

    // Image: og:image > twitter:image
    result.image =
      $('meta[property="og:image"]').attr("content") ||
      $('meta[name="twitter:image"]').attr("content") ||
      "";

    // Resolve relative image URLs
    if (result.image && !result.image.startsWith("http")) {
      const base = new URL(url);
      result.image = new URL(result.image, base).href;
    }

    result.title = result.title.trim().slice(0, 200);
    result.description = result.description.trim().slice(0, 500);
  } catch {
    // Silently return empty metadata on fetch failure
  }

  return result;
}

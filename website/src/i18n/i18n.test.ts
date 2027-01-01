import { describe, it, expect } from "bun:test"
import {
  locales,
  defaultLocale,
  getLocaleFromUrl,
  getLocalizedPath,
  getAlternateLinks,
  stripLocaleFromUrl,
  normalizeAnalyticsPayload,
} from "./index"

describe("i18n config & types", () => {
  it("defines pt as default locale and includes en", () => {
    expect(defaultLocale).toBe("pt")
    expect(locales).toEqual(["pt", "en"])
  })
})

describe("getLocaleFromUrl", () => {
  it("extracts locale from pathname, URL object, and paths with queries/hashes", () => {
    expect(getLocaleFromUrl("/")).toBe("pt")
    expect(getLocaleFromUrl("/projects")).toBe("pt")
    expect(getLocaleFromUrl("/en")).toBe("en")
    expect(getLocaleFromUrl("/en/projects")).toBe("en")
    expect(getLocaleFromUrl("/en?search=test")).toBe("en")
    expect(getLocaleFromUrl("/en#about")).toBe("en")
    expect(getLocaleFromUrl(new URL("https://joaomanaia.dev/en/projects"))).toBe("en")
    expect(getLocaleFromUrl(new URL("https://joaomanaia.dev/projects"))).toBe("pt")
  })
})

describe("normalizeAnalyticsPayload", () => {
  it("normalizes English URLs and attaches locale tag", () => {
    const payload = normalizeAnalyticsPayload({
      url: "/en/projects/fega",
      data: { custom: 123 },
    })

    expect(payload).toEqual({
      url: "/projects/fega",
      data: {
        custom: 123,
        locale: "en",
      },
    })
  })

  it("normalizes English root URL and attaches locale tag", () => {
    const payload = normalizeAnalyticsPayload({
      url: "/en",
    })

    expect(payload).toEqual({
      url: "/",
      data: {
        locale: "en",
      },
    })
  })

  it("retains Portuguese URL and tags locale as pt", () => {
    const payload = normalizeAnalyticsPayload({
      url: "/projects/fega",
    })

    expect(payload).toEqual({
      url: "/projects/fega",
      data: {
        locale: "pt",
      },
    })
  })
})

describe("getLocalizedPath", () => {
  it("returns un-prefixed paths for default locale with trailing slashes", () => {
    expect(getLocalizedPath("/", "pt")).toBe("/")
    expect(getLocalizedPath("/projects", "pt")).toBe("/projects/")
    expect(getLocalizedPath("/projects/fega", "pt")).toBe("/projects/fega/")
    expect(getLocalizedPath("/#about", "pt")).toBe("/#about")
    expect(getLocalizedPath("/404", "pt")).toBe("/404/")
  })

  it("returns /en prefixed paths for secondary locale with trailing slashes", () => {
    expect(getLocalizedPath("/", "en")).toBe("/en/")
    expect(getLocalizedPath("/projects", "en")).toBe("/en/projects/")
    expect(getLocalizedPath("/projects/fega", "en")).toBe("/en/projects/fega/")
    expect(getLocalizedPath("/#about", "en")).toBe("/en/#about")
    expect(getLocalizedPath("/404", "en")).toBe("/en/404/")
  })
})

describe("stripLocaleFromUrl", () => {
  it("strips en prefix from root and subpages for Umami analytics", () => {
    expect(stripLocaleFromUrl("/en")).toBe("/")
    expect(stripLocaleFromUrl("/en/")).toBe("/")
    expect(stripLocaleFromUrl("/en/projects/fega")).toBe("/projects/fega")
    expect(stripLocaleFromUrl("/en/timeline/masters")).toBe("/timeline/masters")
    expect(stripLocaleFromUrl("/en/404")).toBe("/404")
    expect(stripLocaleFromUrl("/en?search=test")).toBe("/?search=test")
    expect(stripLocaleFromUrl("/en#about")).toBe("/#about")
    expect(stripLocaleFromUrl("/projects/fega")).toBe("/projects/fega")
    expect(stripLocaleFromUrl("/")).toBe("/")
  })
})

describe("getAlternateLinks", () => {
  it("generates correct hreflang alternate links for pt root page", () => {
    const links = getAlternateLinks("/", "https://joaomanaia.dev")
    expect(links).toEqual([
      { rel: "alternate", hreflang: "pt", href: "https://joaomanaia.dev/" },
      { rel: "alternate", hreflang: "en", href: "https://joaomanaia.dev/en/" },
      { rel: "alternate", hreflang: "x-default", href: "https://joaomanaia.dev/" },
    ])
  })

  it("generates correct hreflang alternate links for en subpage", () => {
    const links = getAlternateLinks("/en/projects/fega", "https://joaomanaia.dev")
    expect(links).toEqual([
      { rel: "alternate", hreflang: "pt", href: "https://joaomanaia.dev/projects/fega/" },
      { rel: "alternate", hreflang: "en", href: "https://joaomanaia.dev/en/projects/fega/" },
      { rel: "alternate", hreflang: "x-default", href: "https://joaomanaia.dev/projects/fega/" },
    ])
  })
})

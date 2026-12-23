import { describe, expect, it } from "vitest"
import { association, enJsonLd, filAriane, production, siteWeb, video } from "../../src/lib/seo.ts"
import { textes } from "../../src/lib/textes.ts"
import { donnees } from "../donnees.ts"

const SITE = new URL("https://rvandco.fr")
const serie = donnees()

describe("données structurées", () => {
	it("décrit l'association et relie le site à elle", () => {
		const noeud = association(SITE, "https://rvandco.fr/logo.png")
		expect(noeud).toMatchObject({ "@type": "Organization", url: "https://rvandco.fr/", logo: "https://rvandco.fr/logo.png" })
		expect(noeud["sameAs"]).toEqual(expect.arrayContaining([expect.stringContaining("bsky.app")]))
		expect(siteWeb(SITE)["publisher"]).toEqual({ "@id": noeud["@id"] })
	})

	it("numérote le fil d'Ariane", () => {
		expect(filAriane(SITE, [["Accueil", "/"], ["Catalogue", "/catalogue/"]])["itemListElement"]).toEqual([
			{ "@type": "ListItem", position: 1, name: "Accueil", item: "https://rvandco.fr/" },
			{ "@type": "ListItem", position: 2, name: "Catalogue", item: "https://rvandco.fr/catalogue/" }
		])
	})

	it("choisit le type de chaque production", () => {
		expect(production(SITE, "serie", serie, "fr", "i.jpg")).toMatchObject({ "@type": "TVSeries", numberOfEpisodes: 2, name: "Titre" })
		const film = production(SITE, "film", donnees({ categorie: "courts", videos: [] }), "en", "i.jpg")
		expect(film).toMatchObject({ "@type": "Movie", name: "Titre (en)" })
		expect(film).not.toHaveProperty("numberOfEpisodes")
		expect(production(SITE, "live", donnees({ categorie: "live" }), "fr", "i.jpg")["@type"]).toBe("CreativeWork")
	})

	it("décrit une vidéo", () => {
		expect(video(SITE, "serie", serie, serie.videos[0]!, { titre: "T", description: "D", image: "i.jpg" })).toMatchObject({
			"@type": "VideoObject",
			duration: "PT7M12S",
			embedUrl: "https://www.youtube-nocookie.com/embed/abcdefghijk",
			url: "https://rvandco.fr/productions/serie/regarder/un/"
		})
	})

	it("ne laisse pas un texte fermer la balise script", () => {
		const json = enJsonLd([{ name: "</script><script>alert(1)" }])
		expect(json).not.toContain("<")
		expect(JSON.parse(json)["@graph"][0].name).toBe("</script><script>alert(1)")
	})
})

describe("textes de l'interface", () => {
	/** Remplace chaque texte par son type, pour comparer la forme des deux langues */
	const forme = (valeur: unknown): unknown =>
		valeur && typeof valeur === "object" && !Array.isArray(valeur)
			? Object.fromEntries(Object.entries(valeur).map(([cle, v]) => [cle, forme(v)]))
			: typeof valeur

	it("sont tous traduits", () => {
		expect(forme(textes("en"))).toEqual(forme(textes("fr")))
		expect(JSON.stringify([textes("fr"), textes("en")])).not.toContain('""')
	})

	it("accordent les textes variables", () => {
		for (const langue of ["fr", "en"] as const) {
			const t = textes(langue)
			expect(t.production.nbEpisodes(5)).toMatch(/^5 [eé]pisodes$/)
			expect(t.production.nbEmissions(18)).toMatch(/^18 /)
			expect(t.lecture.lire("X")).toContain("X")
			expect(t.lecture.episode(3)).toContain("3")
			expect(t.lecture.morceau(17)).toContain("17")
			expect(t.lecture.description("X", "Y")).toMatch(/X.*Y/)
		}
	})
})

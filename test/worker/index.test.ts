import { describe, expect, it, vi } from "vitest"
import worker from "../../src/worker/index.ts"
import { creerEnvironnement } from "./faux.ts"

const demander = (chemin: string, options?: RequestInit, env = creerEnvironnement().env) =>
	worker.fetch(new Request(`https://rvandco.fr${chemin}`, options), env)

describe("pages", () => {
	it("sert le français par défaut", async () => {
		const reponse = await demander("/catalogue/")
		expect(await reponse.text()).toBe("/catalogue/")
		expect(reponse.headers.get("Content-Language")).toBe("fr")
	})

	it("sert l'anglais à la même adresse quand le cookie le demande", async () => {
		const reponse = await demander("/catalogue/", { headers: { Cookie: "langue=en" } })
		expect(await reponse.text()).toBe("/en/catalogue/")
		expect(reponse.headers.get("Content-Language")).toBe("en")
	})

	it("ne laisse aucun cache mélanger les langues", async () => {
		const { headers } = await demander("/")
		expect(headers.get("Vary")).toBe("Cookie")
		expect(headers.get("Cache-Control")).toBe("private, no-cache")
	})

	it("ajoute les en-têtes de sécurité, sans bloquer le lecteur YouTube", async () => {
		const { headers } = await demander("/")
		expect(headers.get("X-Content-Type-Options")).toBe("nosniff")
		expect(headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin")
	})

	it("retire la langue des redirections de Cloudflare", async () => {
		const { env } = creerEnvironnement()
		env.ASSETS.fetch = vi.fn(async () => new Response(null, { status: 307, headers: { Location: "/en/catalogue/" } }))
		const reponse = await demander("/catalogue", { headers: { Cookie: "langue=en" } }, env)
		expect(reponse.status).toBe(307)
		expect(reponse.headers.get("Location")).toBe("/catalogue/")
	})

	it("garde le statut d'une page introuvable", async () => {
		const { env } = creerEnvironnement()
		env.ASSETS.fetch = vi.fn(async () => new Response("erreur", { status: 404 }))
		expect((await demander("/nulle-part/", {}, env)).status).toBe(404)
	})

	it("sert un fichier sans tenir compte de la langue", async () => {
		const reponse = await demander("/image.png", { headers: { Cookie: "langue=en" } })
		expect(await reponse.text()).toBe("/image.png")
		expect(reponse.headers.has("Content-Language")).toBe(false)
	})
})

describe("langue", () => {
	it("enregistre le choix du formulaire", async () => {
		const reponse = await demander("/langue/", { method: "POST", body: new URLSearchParams({ langue: "en", retour: "/contact/" }) })
		expect(reponse.status).toBe(303)
		expect(reponse.headers.get("Location")).toBe("/contact/")
		expect(reponse.headers.get("Set-Cookie")).toContain("langue=en")
	})

	it("renvoie à l'accueil quand on ouvre /langue/ directement", async () => {
		const reponse = await demander("/langue/")
		expect(reponse.status).toBe(303)
		expect(reponse.headers.get("Location")).toBe("https://rvandco.fr/")
	})

	it("redirige les anciennes adresses anglaises", async () => {
		const reponse = await demander("/en/catalogue/")
		expect(reponse.status).toBe(301)
		expect(reponse.headers.get("Location")).toBe("/catalogue/")
	})
})

describe("/api/direct", () => {
	const lire = async (contenu: Record<string, unknown>) => {
		const { env } = creerEnvironnement(Object.fromEntries(Object.entries(contenu).map(([cle, valeur]) => [cle, JSON.stringify(valeur)])))
		const reponse = await demander("/api/direct", {}, env)
		expect(reponse.headers.get("Cache-Control")).toBe("public, max-age=60")
		return reponse.json()
	}
	const youtube = { viewCount: "61234", subscriberCount: "321", hiddenSubscriberCount: false, videoCount: "70" }

	it("donne le direct en cours et les chiffres", async () => {
		expect(await lire({ TWITCH_LIVESTREAM: { id: "42", title: "En direct" }, YOUTUBE_STATISTICS: youtube })).toEqual({
			direct: { id: "42", titre: "En direct" },
			vues: 61234,
			abonnes: 321
		})
	})

	it("ne signale rien hors antenne ou sans données", async () => {
		expect(await lire({ TWITCH_LIVESTREAM: {} })).toEqual({ direct: null, vues: null, abonnes: null })
		expect(await lire({})).toEqual({ direct: null, vues: null, abonnes: null })
	})

	it("respecte un nombre d'abonnés masqué et écarte une valeur illisible", async () => {
		expect(await lire({ YOUTUBE_STATISTICS: { ...youtube, viewCount: "abc", hiddenSubscriberCount: true } })).toMatchObject({
			vues: null,
			abonnes: null
		})
	})
})

it("transmet /api/sync, avec ou sans barre finale", async () => {
	for (const chemin of ["/api/sync", "/api/sync/"]) expect((await demander(chemin)).status).toBe(301)
})

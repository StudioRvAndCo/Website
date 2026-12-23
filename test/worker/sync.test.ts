import { beforeEach, describe, expect, it, vi } from "vitest"
import { repondreSync } from "../../src/worker/sync.ts"
import { creerEnvironnement } from "./faux.ts"

const CONFIGURATION = {
	GOOGLE_TOKEN: "google",
	YOUTUBE_CHANNEL_ID: "chaine",
	TWITCH_USER: "studio",
	TWITCH_CLIENT_ID: "client",
	TWITCH_CLIENT_SECRET: "secret"
}
const STATISTIQUES = { viewCount: "61234", subscriberCount: "321", hiddenSubscriberCount: false, videoCount: "70" }

const requete = (method: string, cle: string | null = "cle") =>
	new Request("https://rvandco.fr/api/sync", { method, headers: cle === null ? {} : { "x-api-key": cle } })

/** Réponses des services extérieurs ; chacune peut être remplacée dans un test */
const services = {
	youtube: () => Response.json({ items: [{ statistics: STATISTIQUES }] }),
	jeton: () => Response.json({ access_token: "neuf" }),
	twitch: (_autorisation: string | null) => Response.json({ data: [{ id: "42", title: "En direct" }] })
}
let appels: string[] = []

function installer(remplacements: Partial<typeof services> = {}) {
	const actuels = { ...services, ...remplacements }
	appels = []
	vi.stubGlobal("fetch", async (adresse: string | URL, options?: RequestInit) => {
		const { hostname } = new URL(adresse)
		appels.push(hostname)
		if (hostname === "youtube.googleapis.com") return actuels.youtube()
		if (hostname === "id.twitch.tv") return actuels.jeton()
		return actuels.twitch(new Headers(options?.headers).get("Authorization"))
	})
}
beforeEach(() => installer())

describe("accès", () => {
	it.each([null, "", "mauvaise"])("renvoie au site avec la clé %j", async cle => {
		const reponse = await repondreSync(requete("GET", cle), creerEnvironnement().env)
		expect(reponse.status).toBe(301)
		expect(reponse.headers.get("Location")).toBe("https://rvandco.fr/")
	})

	it("reste fermé tant qu'aucune clé n'est configurée", async () => {
		const { env } = creerEnvironnement({}, { SYNC_KEY: "" })
		expect((await repondreSync(requete("POST", ""), env)).status).toBe(301)
	})

	it("refuse les autres méthodes", async () => {
		expect((await repondreSync(requete("DELETE"), creerEnvironnement().env)).status).toBe(301)
	})
})

it("relit les données enregistrées", async () => {
	const { env } = creerEnvironnement({ YOUTUBE_STATISTICS: JSON.stringify(STATISTIQUES) })
	expect(await (await repondreSync(requete("GET"), env)).json()).toEqual({
		YOUTUBE_STATISTICS: STATISTIQUES,
		INSTAGRAM_POSTS: null,
		TWITCH_LIVESTREAM: null
	})
})

describe("mise à jour", () => {
	const lancer = async (contenu: Record<string, string> = {}) => {
		const { env, stockage } = creerEnvironnement(contenu, CONFIGURATION)
		const reponse = await repondreSync(requete("POST"), env)
		return { statut: reponse.status, texte: await reponse.text(), stockage }
	}

	it("exige la configuration", async () => {
		const reponse = await repondreSync(requete("POST"), creerEnvironnement().env)
		expect([reponse.status, await reponse.text()]).toEqual([500, "Environment variables not set"])
		expect(appels).toEqual([])
	})

	it("enregistre YouTube et Twitch, et demande un jeton la première fois", async () => {
		const { statut, texte, stockage } = await lancer()
		expect([statut, texte]).toEqual([200, "OK"])
		expect(JSON.parse(stockage.get("YOUTUBE_STATISTICS")!)).toEqual(STATISTIQUES)
		expect(JSON.parse(stockage.get("TWITCH_LIVESTREAM")!)).toEqual({ id: "42", title: "En direct" })
		expect(stockage.get("TWITCH_TOKEN")).toBe("neuf")
	})

	it("réutilise le jeton enregistré", async () => {
		await lancer({ TWITCH_TOKEN: "ancien" })
		expect(appels).not.toContain("id.twitch.tv")
	})

	it("renouvelle un jeton expiré, une seule fois", async () => {
		installer({ twitch: jeton => (jeton === "Bearer neuf" ? services.twitch(jeton) : Response.json({ error: "Unauthorized" }, { status: 401 })) })
		expect((await lancer({ TWITCH_TOKEN: "ancien" })).statut).toBe(200)
		expect(appels.filter(hote => hote === "api.twitch.tv")).toHaveLength(2)
	})

	it("efface l'alerte à la fin du direct", async () => {
		installer({ twitch: () => Response.json({ data: [] }) })
		expect((await lancer({ TWITCH_LIVESTREAM: '{"id":"1"}' })).stockage.get("TWITCH_LIVESTREAM")).toBe("{}")
	})

	it("met Twitch à jour même si YouTube échoue", async () => {
		installer({ youtube: () => Response.json({ error: { message: "quota" } }, { status: 403 }) })
		const { statut, texte, stockage } = await lancer()
		expect([statut, texte]).toEqual([500, "YouTube API error: quota"])
		expect(stockage.has("TWITCH_LIVESTREAM")).toBe(true)
	})

	it.each([
		["YouTube sans résultat", { youtube: () => Response.json({ items: [] }) }, "YouTube API error: No data found"],
		["YouTube en panne", { youtube: () => Response.json({}, { status: 503 }) }, "YouTube API error: YouTube API returned status 503"],
		["Twitch sans jeton", { jeton: () => Response.json({}) }, "Twitch API error: No data found"],
		["jeton refusé", { jeton: () => new Response("", { status: 400 }) }, "Twitch API error: Twitch Token API returned status 400"],
		["Twitch en erreur", { twitch: () => Response.json({ error: "Bad", message: "détail" }, { status: 400 }) }, "Twitch API error: détail"],
		["Twitch en panne", { twitch: () => Response.json({}, { status: 503 }) }, "Twitch API error: Twitch API returned status 503"]
	])("signale : %s", async (_cas, remplacements, attendu) => {
		installer(remplacements)
		const { statut, texte } = await lancer()
		expect([statut, texte]).toEqual([500, attendu])
	})
})

import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises"
import type { IncomingMessage, ServerResponse } from "node:http"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { afterEach, describe, expect, it, vi } from "vitest"
import langueAstro, { middlewareLangue } from "../../src/lib/langue-astro.ts"

async function demander(url: string, { methode = "GET", accept = "text/html", cookie = "", corps = "" } = {}) {
	const req = Object.assign(
		(async function* () {
			yield corps
		})(),
		{ url, method: methode, headers: { host: "localhost:4321", accept, cookie } }
	) as unknown as IncomingMessage
	const entetes: Record<string, string> = {}
	const res = { statusCode: 200, setHeader: (nom: string, valeur: string) => (entetes[nom] = valeur), end: vi.fn() }
	const suivant = vi.fn()
	await middlewareLangue(req, res as unknown as ServerResponse, suivant)
	return { url: req.url, statut: res.statusCode, entetes, continue: suivant.mock.calls.length === 1 }
}

describe("serveur de développement", () => {
	it("sert la page dans la langue du cookie", async () => {
		expect(await demander("/catalogue/")).toMatchObject({ url: "/catalogue/", continue: true })
		expect(await demander("/catalogue/?a=1", { cookie: "langue=en" })).toMatchObject({ url: "/en/catalogue/?a=1", continue: true })
	})

	it.each(["/src/scripts/site.ts", "/@vite/client", "/_image?href=a", "/favicon/favicon.ico"])("laisse passer %s", async url => {
		expect(await demander(url, { cookie: "langue=en" })).toMatchObject({ url, continue: true })
	})

	it("laisse passer ce qui n'est pas une page", async () => {
		expect(await demander("/api/direct", { accept: "*/*", cookie: "langue=en" })).toMatchObject({ url: "/api/direct", continue: true })
	})

	it("redirige les anciennes adresses", async () => {
		expect(await demander("/en/contact/")).toMatchObject({ statut: 301, entetes: { location: "/contact/" }, continue: false })
	})

	it("répond au sélecteur de langue", async () => {
		const reponse = await demander("/langue/", { methode: "POST", corps: "langue=en&retour=%2Fcontact%2F" })
		expect(reponse).toMatchObject({ statut: 303, entetes: { location: "/contact/" }, continue: false })
		expect(reponse.entetes["set-cookie"]).toMatch(/^langue=en;(?!.*Secure)/)
	})
})

describe("fin de la génération", () => {
	let dossier = ""
	afterEach(() => rm(dossier, { recursive: true, force: true }))

	it("range la page d'erreur anglaise là où Cloudflare la cherche", async () => {
		dossier = await mkdtemp(join(tmpdir(), "langue-"))
		await mkdir(join(dossier, "en/404"), { recursive: true })
		await writeFile(join(dossier, "en/404/index.html"), "erreur")

		const fin = langueAstro().hooks["astro:build:done"] as unknown as (options: { dir: URL }) => Promise<void>
		await fin({ dir: pathToFileURL(`${dossier}/`) })

		expect(await readdir(join(dossier, "en"))).toEqual(["404.html"])
		expect(await readFile(join(dossier, "en/404.html"), "utf8")).toBe("erreur")
	})
})

import { spawn, type ChildProcess } from "node:child_process"
import { parseHTML } from "linkedom"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

const PORT = 4390
const origine = `http://localhost:${PORT}`

/** Le vrai serveur de `pnpm dev` : Astro y filtre des requêtes avant notre code */
let serveur: ChildProcess

beforeAll(async () => {
	// --ignore-lock : un `pnpm dev` déjà ouvert continue de tourner à côté
	const options = ["node_modules/astro/bin/astro.mjs", "dev", "--ignore-lock", "--port", String(PORT)]
	// Astro ne sert pas ses pages s'il se croit dans Vitest
	const { VITEST: _, NODE_ENV: __, ...env } = process.env
	serveur = spawn(process.execPath, options, { env, stdio: "ignore" })
	await vi.waitFor(() => fetch(origine), { timeout: 50_000, interval: 250 })
	expect(serveur.exitCode).toBeNull()
}, 60_000)
afterAll(() => void serveur?.kill())

async function ouvrir(chemin: string, cookie = "") {
	const reponse = await fetch(origine + chemin, { headers: { accept: "text/html", cookie } })
	return { statut: reponse.status, document: parseHTML(await reponse.text()).document as unknown as Document }
}

/** Envoie le formulaire de langue tel qu'il est affiché dans la page */
async function choisir(document: Document, langue: string) {
	const formulaire = document.querySelector("form.langues")!
	const retour = formulaire.querySelector("input[name=retour]")!.getAttribute("value")!
	return fetch(origine + formulaire.getAttribute("action"), {
		method: formulaire.getAttribute("method")!,
		headers: { accept: "text/html", origin: origine },
		body: new URLSearchParams({ retour, langue }),
		redirect: "manual"
	})
}

describe("changement de langue avec `pnpm dev`", () => {
	it.each(["/", "/catalogue/", "/productions/soleil-de-plomb/", "/productions/un-chemin/regarder/film/"])(
		"passe %s en anglais puis en français, à la même adresse",
		async chemin => {
			let page = await ouvrir(chemin)
			expect(page.document.documentElement.getAttribute("lang")).toBe("fr")

			for (const langue of ["en", "fr"]) {
				const reponse = await choisir(page.document, langue)
				expect(reponse.status).toBe(303)
				expect(reponse.headers.get("location")).toBe(chemin)

				page = await ouvrir(chemin, reponse.headers.get("set-cookie")!.split(";")[0])
				expect(page.statut).toBe(200)
				expect(page.document.documentElement.getAttribute("lang")).toBe(langue)
			}
		},
		30_000
	)
})

import { describe, expect, it, vi } from "vitest"
import { afficherAlerte, afficherChiffres, chargerDirect } from "../../src/scripts/direct.ts"
import { creerMemoire, creerPage } from "./page.ts"

const HTML = `
	<div data-direct hidden><span data-direct-titre></span><button></button></div>
	<dd data-chiffre="vues">60 173</dd>
	<div id="abonnes" hidden><dd data-chiffre="abonnes"></dd></div>`
const DIRECT = { id: "42", titre: "En <b>direct</b>" }
const simple = (texte: string | null) => texte?.replace(/[\u00a0\u202f]/g, " ")

describe("alerte de direct", () => {
	it("affiche le titre comme du texte", () => {
		const { document } = creerPage(HTML)
		afficherAlerte(document, DIRECT, creerMemoire())
		expect(document.querySelector<HTMLElement>("[data-direct]")!.hidden).toBe(false)
		expect(document.querySelector("[data-direct-titre]")!.textContent).toBe(DIRECT.titre)
		expect(document.querySelector("b")).toBeNull()
	})

	it("reste cachée hors antenne", () => {
		const { document } = creerPage(HTML)
		afficherAlerte(document, null, creerMemoire())
		expect(document.querySelector<HTMLElement>("[data-direct]")!.hidden).toBe(true)
	})

	it("ne revient pas une fois fermée, sauf pour un nouveau direct", () => {
		const memoire = creerMemoire()
		const ouvrir = (direct: typeof DIRECT) => {
			const page = creerPage(HTML)
			afficherAlerte(page.document, direct, memoire)
			return { ...page, alerte: page.document.querySelector<HTMLElement>("[data-direct]")! }
		}
		const { document, evenement, alerte } = ouvrir(DIRECT)
		document.querySelector("button")!.dispatchEvent(evenement("click"))
		expect(alerte.hidden).toBe(true)
		expect(ouvrir(DIRECT).alerte.hidden).toBe(true)
		expect(ouvrir({ ...DIRECT, id: "43" }).alerte.hidden).toBe(false)
	})
})

describe("chiffres YouTube", () => {
	it("remplace les valeurs connues et montre les abonnés", () => {
		const { document } = creerPage(HTML)
		afficherChiffres(document, { vues: 61234, abonnes: 321 })
		expect(simple(document.querySelector("[data-chiffre=vues]")!.textContent)).toBe("61 234")
		expect(document.querySelector("#abonnes")!.hasAttribute("hidden")).toBe(false)
	})

	it("garde la valeur de la page quand le chiffre manque", () => {
		const { document } = creerPage(HTML, "en")
		afficherChiffres(document, { vues: null, abonnes: null })
		expect(document.querySelector("[data-chiffre=vues]")!.textContent).toBe("60 173")
		expect(document.querySelector("#abonnes")!.hasAttribute("hidden")).toBe(true)
	})

	it("compte jusqu'à la valeur quand le nombre entre à l'écran", () => {
		const { document } = creerPage(HTML, "en")
		let apparaitre = (_entrees: { isIntersecting: boolean }[]) => {}
		const images: ((instant: number) => void)[] = []
		vi.stubGlobal("matchMedia", () => ({ matches: false }))
		vi.stubGlobal("requestAnimationFrame", (image: (instant: number) => void) => images.push(image))
		vi.stubGlobal(
			"IntersectionObserver",
			class {
				constructor(rappel: typeof apparaitre) {
					apparaitre = rappel
				}
				observe() {}
				disconnect() {}
			}
		)
		vi.spyOn(performance, "now").mockReturnValue(0)

		afficherChiffres(document, { vues: 61234, abonnes: null })
		const texte = () => document.querySelector("[data-chiffre=vues]")!.textContent
		apparaitre([{ isIntersecting: false }])
		expect(images).toHaveLength(0)
		apparaitre([{ isIntersecting: true }])
		images.shift()!(0)
		expect(texte()).toBe("0")
		images.shift()!(900)
		expect(texte()).toBe("61,234")
		expect(images).toHaveLength(0)
	})
})

describe("chargement", () => {
	const lancer = async (fetch: () => Promise<Response>) => {
		vi.stubGlobal("fetch", fetch)
		const { document } = creerPage(HTML)
		await chargerDirect(document, creerMemoire())
		return !document.querySelector<HTMLElement>("[data-direct]")!.hidden
	}

	it("affiche l'alerte reçue", async () => {
		expect(await lancer(async () => Response.json({ direct: DIRECT, vues: 1, abonnes: 1 }))).toBe(true)
	})

	it("reste discret en cas d'erreur", async () => {
		expect(await lancer(async () => new Response("", { status: 500 }))).toBe(false)
		expect(await lancer(async () => Promise.reject(new Error("hors ligne")))).toBe(false)
	})
})

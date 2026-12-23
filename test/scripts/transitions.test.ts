import { beforeEach, describe, expect, it, vi } from "vitest"
import { creerPage, patienter } from "./page.ts"

const SITE = "https://rvandco.fr"
const FICHE = `${SITE}/productions/serie/`
const LECTURE = `${FICHE}regarder/un/`

const ecouteurs: Record<string, (evenement: object) => void> = {}
const recharger = vi.fn()

/** Installe le script sur une page simulée */
async function ouvrir(adresse: string, html = "", { visible = true, cookie = "" } = {}) {
	const { document } = creerPage(html)
	Object.defineProperty(document, "cookie", { value: cookie })
	for (const lien of document.querySelectorAll("a")) {
		Object.assign(lien, { getBoundingClientRect: () => ({ top: visible ? 10 : 2000, bottom: visible ? 200 : 2200, left: 0, right: 100 }) })
	}
	vi.stubGlobal("document", document)
	vi.stubGlobal("location", { href: adresse, reload: recharger })
	vi.stubGlobal("innerWidth", 1440)
	vi.stubGlobal("innerHeight", 900)
	vi.stubGlobal("addEventListener", (nom: string, rappel: (evenement: object) => void) => (ecouteurs[nom] = rappel))
	vi.resetModules()
	// @ts-expect-error Ce script est inséré tel quel dans les pages : ce n'est pas un module
	await import("../../src/scripts/transitions.js")
	return document
}

function creerTransition() {
	let finir = () => {}
	const finished = new Promise<void>(suite => (finir = suite))
	return { finished, finir, skipTransition: vi.fn() }
}

const partir = (de: string, vers: string, viewTransition: object | null) =>
	ecouteurs["pageswap"]!({ viewTransition, activation: { from: { url: de }, entry: { url: vers } } })

function arriver(de: string, vers: string, viewTransition: object, navigationType = "push") {
	vi.stubGlobal("navigation", { activation: { from: { url: de }, entry: { url: vers }, navigationType } })
	ecouteurs["pagereveal"]!({ viewTransition })
}

const CARTE = `<a data-carte href="${FICHE}"><img id="carte"></a>`
const GRANDE = '<img id="grande" data-affiche>'
const animee = (document: Document) => [...document.querySelectorAll("img")].find(image => image.style.viewTransitionName === "affiche")?.id

beforeEach(() => void recharger.mockClear())

describe("entre deux pages", () => {
	it("part de la carte cliquée", async () => {
		const document = await ouvrir(`${SITE}/catalogue/`, GRANDE + CARTE)
		const transition = creerTransition()
		partir(`${SITE}/catalogue/`, FICHE, transition)
		expect(animee(document)).toBe("carte")
		transition.finir()
		await patienter()
		expect(document.querySelector<HTMLElement>("#carte")!.style.getPropertyValue("view-transition-name")).toBeFalsy()
	})

	it("ignore une carte hors de l'écran", async () => {
		const document = await ouvrir(`${SITE}/catalogue/`, CARTE, { visible: false })
		partir(`${SITE}/catalogue/`, FICHE, creerTransition())
		expect(animee(document)).toBeUndefined()
	})

	it("arrive sur la grande image", async () => {
		const document = await ouvrir(FICHE, GRANDE)
		arriver(`${SITE}/catalogue/`, FICHE, creerTransition())
		expect(animee(document)).toBe("grande")
	})

	it("retrouve la carte au retour en arrière", async () => {
		const document = await ouvrir(`${SITE}/catalogue/`, GRANDE + CARTE)
		arriver(FICHE, `${SITE}/catalogue/`, creerTransition(), "traverse")
		expect(animee(document)).toBe("carte")
	})

	it("garde un simple fondu quand seule la langue change", async () => {
		const document = await ouvrir(FICHE, GRANDE)
		const transition = creerTransition()
		partir(FICHE, FICHE, transition)
		expect(animee(document)).toBeUndefined()
		expect(transition.skipTransition).not.toHaveBeenCalled()
	})

	it("ne fait rien sans transition", async () => {
		await ouvrir(FICHE, GRANDE)
		expect(() => partir(FICHE, LECTURE, null)).not.toThrow()
	})
})

describe("entre deux vidéos", () => {
	it("n'anime rien, au départ comme à l'arrivée", async () => {
		const document = await ouvrir(LECTURE, GRANDE)
		const [depart, arrivee] = [creerTransition(), creerTransition()]
		partir(LECTURE, `${FICHE}regarder/deux/`, depart)
		arriver(LECTURE, `${FICHE}regarder/deux/`, arrivee)
		expect(depart.skipTransition).toHaveBeenCalledOnce()
		expect(arrivee.skipTransition).toHaveBeenCalledOnce()
		expect(animee(document)).toBeUndefined()
	})

	it("anime le passage de la fiche à la vidéo", async () => {
		await ouvrir(LECTURE, GRANDE)
		const transition = creerTransition()
		arriver(FICHE, LECTURE, transition)
		expect(transition.skipTransition).not.toHaveBeenCalled()
	})
})

describe("page gardée en mémoire", () => {
	it.each([
		["langue=en", true, 1],
		["", true, 0],
		["langue=en", false, 0]
	])("cookie %j, gardée : %s", async (cookie, persisted, fois) => {
		await ouvrir(FICHE, "", { cookie })
		ecouteurs["pageshow"]!({ persisted })
		expect(recharger).toHaveBeenCalledTimes(fois)
	})
})

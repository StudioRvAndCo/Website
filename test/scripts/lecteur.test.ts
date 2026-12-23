import { describe, expect, it } from "vitest"
import { adresseLecteur, installerLecteur } from "../../src/scripts/lecteur.ts"
import { creerMemoire, creerPage } from "./page.ts"

const SUIVANTE = "/productions/serie/regarder/deux/"
const HTML = `
	<div data-lecteur="abcdefghijk" data-titre="Épisode 1"><img><a href="https://www.youtube.com/watch?v=abcdefghijk">Lire</a></div>
	<a data-suivante href="${SUIVANTE}">Épisode suivant</a>`

function creer(memoire = creerMemoire(), chemin = "/productions/serie/regarder/un/", html = HTML) {
	const page = creerPage(html)
	installerLecteur(page.document, memoire, chemin)
	const cliquer = (selecteur: string, proprietes: object = {}) => {
		const clic = page.evenement("click", { button: 0, ...proprietes })
		page.document.querySelector(selecteur)!.dispatchEvent(clic)
		return clic
	}
	return { cliquer, memoire, cadre: () => page.document.querySelector("iframe") }
}

describe("lecteur", () => {
	it("n'appelle pas YouTube avant le clic", () => {
		expect(creer().cadre()).toBeNull()
	})

	it("remplace l'image par le lecteur sans cookie", () => {
		const { cliquer, cadre } = creer()
		expect(cliquer("[data-lecteur] a").defaultPrevented).toBe(true)
		expect(cadre()!.getAttribute("src") ?? cadre()!.src).toBe(adresseLecteur("abcdefghijk", "fr"))
		expect(adresseLecteur("abcdefghijk", "fr")).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk\?autoplay=1.*hl=fr$/)
		expect(cadre()!.title).toBe("Épisode 1")
	})

	it.each([{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }])("laisse le navigateur ouvrir un onglet : %j", touche => {
		const { cliquer, cadre, memoire } = creer()
		expect(cliquer("[data-lecteur] a", touche).defaultPrevented).toBe(false)
		cliquer("[data-suivante]", touche)
		expect(cadre()).toBeNull()
		expect(memoire.valeurs.size).toBe(0)
	})

	it("lance la vidéo suivante, une seule fois", () => {
		const { cliquer, memoire } = creer()
		cliquer("[data-suivante]")
		expect(creer(memoire, SUIVANTE).cadre()).not.toBeNull()
		expect(creer(memoire, SUIVANTE).cadre()).toBeNull()
	})

	it("oublie la demande si une autre page s'ouvre", () => {
		const memoire = creerMemoire({ lecture: SUIVANTE })
		expect(creer(memoire).cadre()).toBeNull()
		expect(memoire.valeurs.size).toBe(0)
	})

	it("ne fait rien sans lecteur", () => {
		expect(() => creer(creerMemoire(), "/", "<p></p>")).not.toThrow()
	})

	it("montre la vidéo en cours dans une longue liste", () => {
		const { document } = creerPage(`${HTML}<ul data-liste><li><a></a></li><li><a aria-current="page"></a></li></ul>`)
		const liste = document.querySelector("ul")!
		const courante = document.querySelector("[aria-current]")!
		Object.defineProperties(liste, {
			scrollHeight: { value: 900 },
			clientHeight: { value: 300 },
			offsetTop: { value: 100 },
			scrollTop: { value: 0, writable: true }
		})
		Object.defineProperties(courante, { offsetTop: { value: 700 }, offsetHeight: { value: 50 } })
		installerLecteur(document, creerMemoire(), "/")
		expect(liste.scrollTop).toBe(475)
	})
})

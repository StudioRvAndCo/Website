import { describe, expect, it, vi } from "vitest"
import { adresseCourriel, installerCourriel } from "../../src/scripts/courriel.ts"
import { installerFiltre } from "../../src/scripts/filtre.ts"
import { installerMenu } from "../../src/scripts/menu.ts"
import { creerPage, patienter } from "./page.ts"

describe("menu", () => {
	const creer = () => {
		const page = creerPage('<nav data-entete><button data-bouton-menu aria-expanded="false"></button><a href="/">A</a></nav><main></main>')
		installerMenu(page.document)
		const bouton = page.document.querySelector("button")!
		bouton.focus = vi.fn()
		return { ...page, bouton, ouvert: () => bouton.getAttribute("aria-expanded") === "true" }
	}

	it("s'ouvre et se ferme avec le bouton", () => {
		const { bouton, ouvert, evenement } = creer()
		bouton.dispatchEvent(evenement("click"))
		expect(ouvert()).toBe(true)
		bouton.dispatchEvent(evenement("click"))
		expect(ouvert()).toBe(false)
	})

	it("se ferme avec Échap et rend le focus au bouton", () => {
		const { document, bouton, ouvert, evenement } = creer()
		document.dispatchEvent(evenement("keydown", { key: "Escape" }))
		expect(bouton.focus).not.toHaveBeenCalled()
		bouton.dispatchEvent(evenement("click"))
		document.dispatchEvent(evenement("keydown", { key: "a" }))
		expect(ouvert()).toBe(true)
		document.dispatchEvent(evenement("keydown", { key: "Escape" }))
		expect(ouvert()).toBe(false)
		expect(bouton.focus).toHaveBeenCalledOnce()
	})

	it("se ferme quand on clique ou navigue ailleurs", () => {
		const { document, bouton, ouvert, evenement } = creer()
		const main = document.querySelector("main")!
		const lien = document.querySelector("a")!
		bouton.dispatchEvent(evenement("click"))
		main.dispatchEvent(evenement("click"))
		expect(ouvert()).toBe(false)
		bouton.dispatchEvent(evenement("click"))
		bouton.dispatchEvent(evenement("focusout", { relatedTarget: lien }))
		expect(ouvert()).toBe(true)
		lien.dispatchEvent(evenement("focusout", { relatedTarget: main }))
		expect(ouvert()).toBe(false)
	})

	it("ne fait rien sans en-tête", () => {
		expect(() => installerMenu(creerPage("").document)).not.toThrow()
	})
})

describe("filtre du catalogue", () => {
	const creer = (mouvement = false) => {
		const page = creerPage(`
			<button data-filtre="tout"></button><button data-filtre="series"></button><button data-filtre="courts"></button>
			<p data-annonce data-un="production affichée" data-plusieurs="productions affichées"></p>
			<div data-categorie="series"></div><div data-categorie="courts"></div><div data-categorie="courts"></div>`)
		const transition = vi.fn((maj: () => void) => {
			maj()
			return { finished: Promise.resolve() }
		})
		if (mouvement) Object.assign(page.document, { startViewTransition: transition })
		installerFiltre(page.document, mouvement)
		const cartes = [...page.document.querySelectorAll<HTMLElement>("[data-categorie]")]
		return {
			choisir: (nom: string) => page.document.querySelector(`[data-filtre=${nom}]`)!.dispatchEvent(page.evenement("click")),
			visibles: () => cartes.filter(carte => !carte.hidden).length,
			actif: () => page.document.querySelector('[aria-pressed="true"]')?.getAttribute("data-filtre"),
			annonce: () => page.document.querySelector("[data-annonce]")!.textContent,
			cartes,
			transition
		}
	}

	it("n'affiche que la catégorie choisie et l'annonce", () => {
		const { choisir, visibles, actif, annonce } = creer()
		choisir("courts")
		expect([visibles(), actif(), annonce()]).toEqual([2, "courts", "2 productions affichées"])
		choisir("series")
		expect([visibles(), actif(), annonce()]).toEqual([1, "series", "1 production affichée"])
		choisir("tout")
		expect([visibles(), actif()]).toEqual([3, "tout"])
	})

	it("anime le changement, puis retire les noms de transition", async () => {
		const { choisir, visibles, transition, cartes } = creer(true)
		choisir("series")
		expect(transition).toHaveBeenCalledOnce()
		expect(cartes[0]!.style.getPropertyValue("view-transition-name")).toBe("carte-0")
		await patienter()
		expect(visibles()).toBe(1)
		expect(cartes[0]!.style.getPropertyValue("view-transition-name")).toBe("none")
	})
})

describe("formulaire de contact", () => {
	it("prépare l'objet, le message et la signature", () => {
		const url = new URL(adresseCourriel("a@b.fr", { nom: " Léa & Co ", objet: "", message: "Bonjour\nà tous" }, "Message du site"))
		expect(url.pathname).toBe("a@b.fr")
		expect(url.searchParams.get("subject")).toBe("Message du site")
		expect(url.searchParams.get("body")).toBe("Bonjour\nà tous\n\nLéa & Co")
	})

	it("ouvre la messagerie sans envoyer le formulaire", () => {
		const { document, evenement } = creerPage(
			'<form data-courriel="a@b.fr" data-objet="Défaut"><input id="objet" value="Projet"><input id="nom" value="Léa"></form>'
		)
		const ouvrir = vi.fn()
		installerCourriel(document, ouvrir)
		const envoi = evenement("submit")
		document.querySelector("form")!.dispatchEvent(envoi)
		expect(envoi.defaultPrevented).toBe(true)
		expect(ouvrir).toHaveBeenCalledWith("mailto:a@b.fr?subject=Projet&body=L%C3%A9a")
	})
})

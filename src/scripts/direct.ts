import type { Direct } from "../lib/direct.ts"
import { formaterNombre } from "../lib/format.ts"
import type { Langue } from "../lib/langue.ts"

const CLE = "direct-ferme"

/** Alerte de direct Twitch, qui ne revient pas une fois fermée */
export function afficherAlerte(document: Document, direct: Direct["direct"], memoire: Pick<Storage, "getItem" | "setItem">) {
	const alerte = document.querySelector<HTMLElement>("[data-direct]")
	if (!alerte || !direct || memoire.getItem(CLE) === direct.id) return

	alerte.querySelector("[data-direct-titre]")!.textContent = direct.titre
	alerte.querySelector("button")!.addEventListener("click", () => {
		alerte.hidden = true
		memoire.setItem(CLE, direct.id)
	})
	alerte.hidden = false
}

/** Fait monter un nombre jusqu'à sa valeur quand il entre à l'écran */
function compter(element: HTMLElement, valeur: number, langue: Langue) {
	const ecrire = (nombre: number) => (element.textContent = formaterNombre(nombre, langue))
	ecrire(valeur)
	if (typeof IntersectionObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches) return

	const observateur = new IntersectionObserver(entrees => {
		if (!entrees.some(entree => entree.isIntersecting)) return
		observateur.disconnect()
		const debut = performance.now()
		const avancer = (instant: number) => {
			const part = Math.min(1, Math.max(0, instant - debut) / 900)
			ecrire(Math.round(valeur * (1 - (1 - part) ** 3)))
			if (part < 1) requestAnimationFrame(avancer)
		}
		requestAnimationFrame(avancer)
	})
	observateur.observe(element)
}

/** Vues et abonnés YouTube de la page L'association */
export function afficherChiffres(document: Document, { vues, abonnes }: Pick<Direct, "vues" | "abonnes">) {
	const langue: Langue = document.documentElement.lang === "en" ? "en" : "fr"
	for (const [nom, valeur] of Object.entries({ vues, abonnes })) {
		const element = document.querySelector<HTMLElement>(`[data-chiffre="${nom}"]`)
		if (!element || valeur === null) continue
		element.closest<HTMLElement>("[hidden]")?.removeAttribute("hidden")
		compter(element, valeur, langue)
	}
}

export async function chargerDirect(document: Document, memoire: Pick<Storage, "getItem" | "setItem">) {
	try {
		const reponse = await fetch("/api/direct")
		if (!reponse.ok) return
		const donnees = (await reponse.json()) as Direct
		afficherAlerte(document, donnees.direct, memoire)
		afficherChiffres(document, donnees)
	} catch {
		// Hors ligne ou service indisponible : la page reste complète sans ces informations
	}
}

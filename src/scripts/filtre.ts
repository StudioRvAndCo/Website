interface Transition {
	finished: Promise<unknown>
}
type AvecTransition = Document & { startViewTransition?: (maj: () => void) => Transition }

/** Filtre du catalogue : les cartes restantes glissent vers leur nouvelle place */
export function installerFiltre(document: AvecTransition, mouvement: boolean) {
	const boutons = [...document.querySelectorAll<HTMLButtonElement>("[data-filtre]")]
	const cartes = [...document.querySelectorAll<HTMLElement>("[data-categorie]")]
	const annonce = document.querySelector<HTMLElement>("[data-annonce]")

	const filtrer = (choix: string) => {
		for (const bouton of boutons) bouton.setAttribute("aria-pressed", String(bouton.dataset["filtre"] === choix))
		for (const carte of cartes) carte.hidden = choix !== "tout" && carte.dataset["categorie"] !== choix
		const visibles = cartes.filter(carte => !carte.hidden).length
		if (annonce) annonce.textContent = `${visibles} ${annonce.dataset[visibles > 1 ? "plusieurs" : "un"]}`
	}

	/** Les cartes n'ont un nom que pendant le filtrage, pour ne pas gêner la transition entre les pages */
	const nommer = (actif: boolean) =>
		cartes.forEach((carte, i) => carte.style.setProperty("view-transition-name", actif ? `carte-${i}` : "none"))

	const animer = (choix: string) => {
		if (!mouvement || !document.startViewTransition) return filtrer(choix)
		nommer(true)
		void document.startViewTransition(() => filtrer(choix)).finished.finally(() => nommer(false))
	}

	for (const bouton of boutons) bouton.addEventListener("click", () => animer(bouton.dataset["filtre"] ?? "tout"))
}

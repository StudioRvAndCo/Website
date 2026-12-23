/** Menu mobile : s'ouvre au bouton, se ferme avec Échap, un clic à côté ou la sortie du clavier */
export function installerMenu(document: Document) {
	const entete = document.querySelector<HTMLElement>("[data-entete]")
	const bouton = entete?.querySelector<HTMLButtonElement>("[data-bouton-menu]")
	if (!entete || !bouton) return

	const estOuvert = () => bouton.getAttribute("aria-expanded") === "true"
	const ouvrir = (ouvert: boolean) => bouton.setAttribute("aria-expanded", String(ouvert))

	bouton.addEventListener("click", () => ouvrir(!estOuvert()))
	document.addEventListener("keydown", evenement => {
		if (evenement.key !== "Escape" || !estOuvert()) return
		ouvrir(false)
		bouton.focus()
	})
	document.addEventListener("click", evenement => {
		if (!entete.contains(evenement.target as Node)) ouvrir(false)
	})
	entete.addEventListener("focusout", evenement => {
		const suivant = evenement.relatedTarget as Node | null
		if (suivant && !entete.contains(suivant)) ouvrir(false)
	})
}

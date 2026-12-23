/** Lien mailto: avec l'objet et le message déjà remplis */
export function adresseCourriel(destinataire: string, champs: { nom: string; objet: string; message: string }, objetParDefaut: string): string {
	const objet = champs.objet.trim() || objetParDefaut
	const corps = [champs.message.trim(), champs.nom.trim()].filter(Boolean).join("\n\n")
	return `mailto:${destinataire}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`
}

/** Ajoute le nom à la fin du message, ce que le formulaire seul ne sait pas faire */
export function installerCourriel(document: Document, ouvrir: (adresse: string) => void) {
	const formulaire = document.querySelector<HTMLFormElement>("[data-courriel]")
	const valeur = (id: string) => document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)?.value ?? ""

	formulaire?.addEventListener("submit", evenement => {
		evenement.preventDefault()
		const champs = { nom: valeur("nom"), objet: valeur("objet"), message: valeur("message") }
		ouvrir(adresseCourriel(formulaire.dataset["courriel"] ?? "", champs, formulaire.dataset["objet"] ?? ""))
	})
}

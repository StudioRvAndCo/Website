import { parseHTML } from "linkedom"

export function creerPage(corps: string, langue = "fr") {
	const { document, window } = parseHTML(`<!doctype html><html lang="${langue}"><body>${corps}</body></html>`)
	const evenement = (type: string, proprietes: object = {}) =>
		Object.assign(new window.Event(type, { bubbles: true, cancelable: true }), proprietes)
	return { document: document as unknown as Document, evenement }
}

export function creerMemoire(contenu: Record<string, string> = {}) {
	const valeurs = new Map(Object.entries(contenu))
	return {
		valeurs,
		getItem: (cle: string) => valeurs.get(cle) ?? null,
		setItem: (cle: string, valeur: string) => void valeurs.set(cle, valeur),
		removeItem: (cle: string) => void valeurs.delete(cle)
	}
}

export const patienter = () => new Promise(suite => setTimeout(suite, 0))

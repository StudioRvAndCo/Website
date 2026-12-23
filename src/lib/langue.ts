/**
 * Choix de la langue, sans code de langue dans l'adresse.
 *
 * Astro génère chaque page deux fois : /catalogue/ en français et /en/catalogue/ en anglais.
 * Le visiteur ne voit que /catalogue/ : un cookie décide de la version servie.
 * Ces fonctions servent au Worker en production et au serveur de développement.
 */
export const LANGUES = ["fr", "en"] as const
export type Langue = (typeof LANGUES)[number]

export const COOKIE = "langue"
/** Barre finale obligatoire : `astro dev` refuse les adresses qui n'en ont pas (trailingSlash) */
export const ROUTE_LANGUE = "/langue/"
const UN_AN = 60 * 60 * 24 * 365

export const estLangue = (valeur: unknown): valeur is Langue => LANGUES.includes(valeur as Langue)

/** Langue choisie par le visiteur, le français par défaut */
export function lireLangue(cookies: string | null | undefined): Langue {
	for (const cookie of (cookies ?? "").split(";")) {
		const [nom, valeur] = cookie.trim().split("=")
		if (nom === COOKIE && estLangue(valeur)) return valeur
	}
	return "fr"
}

export const ecrireLangue = (langue: Langue, securise = true) =>
	`${COOKIE}=${langue}; Path=/; Max-Age=${UN_AN}; SameSite=Lax${securise ? "; Secure" : ""}`

/** Adresse publique d'une page : /en/catalogue/ devient /catalogue/ */
export function sansPrefixe(chemin: string): string {
	const resultat = chemin.replace(/^\/en(?=\/|$)/, "") || "/"
	// "//site" serait compris comme l'adresse d'un autre site
	return resultat.replace(/^\/{2,}/, "/")
}

export const aUnPrefixe = (chemin: string) => /^\/en(\/|$)/.test(chemin)

/** Fichier à servir pour une adresse publique */
export const cheminInterne = (chemin: string, langue: Langue) => (langue === "en" ? `/en${chemin}` : chemin)

/** Page de retour après le choix d'une langue, limitée à ce site */
export function retourSur(valeur: unknown, origine: string): string {
	if (typeof valeur !== "string" || !valeur.startsWith("/")) return "/"
	try {
		const url = new URL(valeur, origine)
		return url.origin === origine ? sansPrefixe(url.pathname) + url.search : "/"
	} catch {
		return "/"
	}
}

/** Réponse au formulaire de langue : enregistre le choix et revient sur la page */
export function changerLangue(formulaire: URLSearchParams | FormData, url: URL): Response {
	const choix = formulaire.get("langue")
	const headers = new Headers({
		Location: retourSur(formulaire.get("retour"), url.origin),
		"Cache-Control": "no-store"
	})
	if (estLangue(choix)) headers.append("Set-Cookie", ecrireLangue(choix, url.protocol === "https:"))
	return new Response(null, { status: 303, headers })
}

/** Ancienne adresse anglaise (/en/…) : passe en anglais et retire le code de l'adresse */
export function redirigerAnciennePage(url: URL): Response {
	return new Response(null, {
		status: 301,
		headers: {
			Location: sansPrefixe(url.pathname) + url.search,
			"Set-Cookie": ecrireLangue("en", url.protocol === "https:"),
			"Cache-Control": "no-store"
		}
	})
}

import {
	ROUTE_LANGUE,
	aUnPrefixe,
	changerLangue,
	cheminInterne,
	lireLangue,
	redirigerAnciennePage,
	sansPrefixe
} from "../lib/langue.ts"
import { repondreDirect } from "./direct.ts"
import type { Environnement } from "./environnement.ts"
import { repondreSync } from "./sync.ts"

const SECURITE = {
	"X-Content-Type-Options": "nosniff",
	"X-Frame-Options": "SAMEORIGIN",
	// YouTube refuse de lire une vidéo intégrée s'il ne reçoit pas l'origine de la page
	"Referrer-Policy": "strict-origin-when-cross-origin",
	"Permissions-Policy": "camera=(), geolocation=(), microphone=()"
}

/** Sert la page dans la langue du visiteur, sans changer l'adresse */
async function repondrePage(requete: Request, url: URL, env: Environnement): Promise<Response> {
	const langue = lireLangue(requete.headers.get("Cookie"))
	const interne = new URL(cheminInterne(url.pathname, langue) + url.search, url)
	const fichier = await env.ASSETS.fetch(new Request(interne, requete))

	const reponse = new Response(fichier.body, fichier)
	const redirection = reponse.headers.get("Location")
	if (redirection?.startsWith("/")) reponse.headers.set("Location", sansPrefixe(redirection))

	reponse.headers.set("Content-Language", langue)
	reponse.headers.set("Vary", "Cookie")
	reponse.headers.set("Cache-Control", "private, no-cache")
	for (const [nom, valeur] of Object.entries(SECURITE)) reponse.headers.set(nom, valeur)
	return reponse
}

export default {
	async fetch(requete: Request, env: Environnement): Promise<Response> {
		const url = new URL(requete.url)
		const chemin = url.pathname

		if (chemin === "/api/sync" || chemin === "/api/sync/") return repondreSync(requete, env)
		if (chemin === "/api/direct") return repondreDirect(env)
		if (chemin === ROUTE_LANGUE) {
			return requete.method === "POST" ? changerLangue(await requete.formData(), url) : Response.redirect(url.origin, 303)
		}
		if (aUnPrefixe(chemin)) return redirigerAnciennePage(url)
		// Un fichier (image, plan du site…) n'a pas de langue
		if (/\.\w+$/.test(chemin)) return env.ASSETS.fetch(requete)
		return repondrePage(requete, url, env)
	}
}

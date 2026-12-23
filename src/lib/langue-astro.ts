import type { AstroIntegration } from "astro"
import { rename, rmdir } from "node:fs/promises"
import type { IncomingMessage, ServerResponse } from "node:http"
import { ROUTE_LANGUE, aUnPrefixe, changerLangue, cheminInterne, lireLangue, redirigerAnciennePage } from "./langue.ts"

async function envoyer(reponse: Response, res: ServerResponse) {
	res.statusCode = reponse.status
	reponse.headers.forEach((valeur, nom) => res.setHeader(nom, valeur))
	res.end(await reponse.text())
}

async function lireFormulaire(req: IncomingMessage) {
	let corps = ""
	for await (const morceau of req) corps += morceau
	return new URLSearchParams(corps)
}

/** Une page, et non un module, une image ou un outil de Vite */
const estPage = (req: IncomingMessage, chemin: string) =>
	(req.headers.accept ?? "").includes("text/html") && !/^\/(@|_|src\/|node_modules\/)/.test(chemin) && !/\.\w+$/.test(chemin)

/** Reproduit dans `astro dev` ce que le Worker fait en production */
export async function middlewareLangue(req: IncomingMessage, res: ServerResponse, suivant: () => void) {
	const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`)

	if (url.pathname === ROUTE_LANGUE && req.method === "POST") {
		return envoyer(changerLangue(await lireFormulaire(req), url), res)
	}
	if (estPage(req, url.pathname)) {
		if (aUnPrefixe(url.pathname)) return envoyer(redirigerAnciennePage(url), res)
		req.url = cheminInterne(url.pathname, lireLangue(req.headers.cookie)) + url.search
	}
	suivant()
}

export default function langueAstro(): AstroIntegration {
	return {
		name: "langue",
		hooks: {
			"astro:server:setup": ({ server }) => {
				server.middlewares.use((req, res, suivant) => void middlewareLangue(req, res, suivant))
			},
			// Cloudflare cherche la page d'erreur anglaise dans en/404.html, Astro la range dans en/404/
			"astro:build:done": async ({ dir }) => {
				await rename(new URL("en/404/index.html", dir), new URL("en/404.html", dir))
				await rmdir(new URL("en/404/", dir))
			}
		}
	}
}

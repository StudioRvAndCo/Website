import { vi } from "vitest"
import type { Environnement } from "../../src/worker/environnement.ts"

/** Environnement Cloudflare simulé : un stockage en mémoire et des fichiers qui renvoient leur adresse */
export function creerEnvironnement(contenu: Record<string, string> = {}, reste: Partial<Environnement> = {}) {
	const stockage = new Map(Object.entries(contenu))
	const get = vi.fn(async (cles: string | string[]) =>
		Array.isArray(cles)
			? new Map(cles.map(cle => [cle, stockage.has(cle) ? JSON.parse(stockage.get(cle)!) : null]))
			: (stockage.get(cles) ?? null)
	)
	const env = {
		STORE: { get, put: vi.fn(async (cle: string, valeur: string) => void stockage.set(cle, valeur)) },
		ASSETS: { fetch: vi.fn(async (requete: Request) => new Response(new URL(requete.url).pathname)) },
		SYNC_KEY: "cle",
		...reste
	} as unknown as Environnement
	return { env, stockage }
}

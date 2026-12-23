import type { Direct } from "../lib/direct.ts"
import type { DirectTwitch, Environnement, StatistiquesYoutube } from "./environnement.ts"

const nombre = (valeur: string | undefined) => {
	const n = Number(valeur)
	return valeur && Number.isFinite(n) ? n : null
}

/** /api/direct, lu par les pages : direct Twitch en cours et chiffres YouTube */
export async function repondreDirect(env: Environnement): Promise<Response> {
	const donnees = await env.STORE.get<DirectTwitch & StatistiquesYoutube>(["TWITCH_LIVESTREAM", "YOUTUBE_STATISTICS"], {
		type: "json",
		cacheTtl: 60
	})
	const twitch = donnees.get("TWITCH_LIVESTREAM")
	const youtube = donnees.get("YOUTUBE_STATISTICS")

	const corps: Direct = {
		direct: twitch && Object.keys(twitch).length > 0 ? { id: twitch.id ?? "", titre: twitch.title ?? "" } : null,
		vues: nombre(youtube?.viewCount),
		abonnes: youtube?.hiddenSubscriberCount ? null : nombre(youtube?.subscriberCount)
	}
	return Response.json(corps, { headers: { "Cache-Control": "public, max-age=60" } })
}

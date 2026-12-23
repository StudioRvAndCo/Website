import type { DirectTwitch, Environnement, StatistiquesYoutube } from "./environnement.ts"

/**
 * /api/sync, appelé régulièrement par un service extérieur avec l'en-tête x-api-key.
 * POST copie les chiffres YouTube et le direct Twitch dans le stockage, GET les relit.
 */
const SITE = "https://rvandco.fr/"
const CLES = ["YOUTUBE_STATISTICS", "INSTAGRAM_POSTS", "TWITCH_LIVESTREAM"]

type Configuration = Required<Omit<Environnement, "SYNC_KEY">>

const message = (erreur: unknown) => (erreur instanceof Error ? erreur.message : String(erreur))

const enregistrer = (env: Environnement, cle: string, valeur: string) =>
	env.STORE.put(cle, valeur, { metadata: { updatedAt: new Date().toISOString() } })

function estConfigure(env: Environnement): env is Configuration {
	return Boolean(env.GOOGLE_TOKEN && env.YOUTUBE_CHANNEL_ID && env.TWITCH_USER && env.TWITCH_CLIENT_ID && env.TWITCH_CLIENT_SECRET)
}

async function copierYoutube(env: Configuration) {
	const url = new URL("https://youtube.googleapis.com/youtube/v3/channels")
	url.search = new URLSearchParams({
		part: "statistics",
		id: env.YOUTUBE_CHANNEL_ID,
		fields: "items",
		key: env.GOOGLE_TOKEN
	}).toString()

	const reponse = await fetch(url)
	const resultat = (await reponse.json()) as { error?: { message: string }; items?: { statistics?: StatistiquesYoutube }[] }
	if (resultat.error) throw new Error(resultat.error.message)
	if (!reponse.ok) throw new Error(`YouTube API returned status ${reponse.status}`)

	const statistiques = resultat.items?.[0]?.statistics
	if (!statistiques) throw new Error("No data found")
	await enregistrer(env, "YOUTUBE_STATISTICS", JSON.stringify(statistiques))
}

async function renouvelerJeton(env: Configuration): Promise<string> {
	const reponse = await fetch("https://id.twitch.tv/oauth2/token", {
		method: "POST",
		body: new URLSearchParams({
			client_id: env.TWITCH_CLIENT_ID,
			client_secret: env.TWITCH_CLIENT_SECRET,
			grant_type: "client_credentials"
		})
	})
	if (!reponse.ok) throw new Error(`Twitch Token API returned status ${reponse.status}`)

	const { access_token: jeton } = (await reponse.json()) as { access_token?: string }
	if (!jeton) throw new Error("No data found")
	await enregistrer(env, "TWITCH_TOKEN", jeton)
	return jeton
}

async function copierTwitch(env: Configuration) {
	const demander = (jeton: string) =>
		fetch(`https://api.twitch.tv/helix/streams?user_login=${encodeURIComponent(env.TWITCH_USER)}`, {
			headers: { "Client-ID": env.TWITCH_CLIENT_ID, Authorization: `Bearer ${jeton}` }
		})

	const jeton = await env.STORE.get("TWITCH_TOKEN")
	let reponse = await demander(jeton ?? (await renouvelerJeton(env)))
	// Le jeton enregistré a expiré : un seul nouvel essai
	if (reponse.status === 401 && jeton) reponse = await demander(await renouvelerJeton(env))

	const resultat = (await reponse.json()) as { error?: string; message?: string; data?: DirectTwitch[] }
	if (resultat.error) throw new Error(resultat.message ?? resultat.error)
	if (!reponse.ok) throw new Error(`Twitch API returned status ${reponse.status}`)
	await enregistrer(env, "TWITCH_LIVESTREAM", JSON.stringify(resultat.data?.[0] ?? {}))
}

export async function repondreSync(requete: Request, env: Environnement): Promise<Response> {
	const autorise = Boolean(env.SYNC_KEY) && requete.headers.get("x-api-key") === env.SYNC_KEY
	if (!autorise || !["GET", "POST"].includes(requete.method)) return Response.redirect(SITE, 301)

	if (requete.method === "GET") {
		const donnees = await env.STORE.get<unknown>(CLES, { type: "json" })
		return Response.json(Object.fromEntries(CLES.map(cle => [cle, donnees.get(cle) ?? null])))
	}

	if (!estConfigure(env)) return new Response("Environment variables not set", { status: 500 })

	const [youtube, twitch] = await Promise.allSettled([copierYoutube(env), copierTwitch(env)])
	const erreurs = [
		youtube.status === "rejected" ? `YouTube API error: ${message(youtube.reason)}` : "",
		twitch.status === "rejected" ? `Twitch API error: ${message(twitch.reason)}` : ""
	].filter(Boolean)
	return erreurs.length ? new Response(erreurs.join("\n"), { status: 500 }) : new Response("OK")
}

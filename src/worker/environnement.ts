/** Ce que Cloudflare fournit au Worker : voir wrangler.jsonc et .env.example */
export interface Stockage {
	get(cle: string): Promise<string | null>
	get<T>(cles: string[], options: { type: "json"; cacheTtl?: number }): Promise<Map<string, T | null>>
	put(cle: string, valeur: string, options?: { metadata?: unknown }): Promise<void>
}

export interface Environnement {
	ASSETS: { fetch(requete: Request): Promise<Response> }
	STORE: Stockage
	SYNC_KEY?: string
	GOOGLE_TOKEN?: string
	YOUTUBE_CHANNEL_ID?: string
	TWITCH_USER?: string
	TWITCH_CLIENT_ID?: string
	TWITCH_CLIENT_SECRET?: string
}

export interface StatistiquesYoutube {
	viewCount: string
	subscriberCount: string
	hiddenSubscriberCount: boolean
	videoCount: string
}

/** Objet vide quand la chaîne n'est pas en direct */
export interface DirectTwitch {
	id?: string
	title?: string
}

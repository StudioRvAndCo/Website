/** Réponse de /api/direct */
export interface Direct {
	direct: { id: string; titre: string } | null
	vues: number | null
	abonnes: number | null
}

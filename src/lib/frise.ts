/** Position des productions sur la frise de la chronologie, en pourcentage de sa largeur */
const JOUR = 24 * 60 * 60 * 1000

export function creerEchelle(premiereAnnee: number, derniereAnnee: number) {
	const debut = Date.UTC(premiereAnnee, 0, 1)
	const total = Date.UTC(derniereAnnee + 1, 0, 1) - debut
	const position = (instant: number) => Math.round(((instant - debut) / total) * 10000) / 100

	return {
		annees: Array.from({ length: derniereAnnee - premiereAnnee + 1 }, (_, i) => ({
			annee: premiereAnnee + i,
			gauche: position(Date.UTC(premiereAnnee + i, 0, 1))
		})),
		/** Un point pour un seul jour, une barre pour une période */
		placer(premier: string, dernier?: string) {
			const gauche = position(Date.parse(premier))
			if (!dernier || dernier === premier) return { gauche, largeur: 0 }
			return { gauche, largeur: Math.max(1.2, position(Date.parse(dernier) + JOUR) - gauche) }
		}
	}
}

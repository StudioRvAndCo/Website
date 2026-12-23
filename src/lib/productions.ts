import type { CollectionEntry } from "astro:content"
import {
	formaterAnnees,
	formaterChrono,
	formaterDate,
	formaterDuree,
	formaterDureeCourte,
	formaterMinutes
} from "./format.ts"
import type { Langue } from "./langue.ts"
import { textes } from "./textes.ts"

export type Production = CollectionEntry<"productions">
export type Donnees = Production["data"]
export type Video = Donnees["videos"][number]

export const lienFiche = (id: string) => `/productions/${id}/`
export const lienLecture = (id: string, video: string) => `/productions/${id}/regarder/${video}/`
export const lienYoutube = (video: Video) => `https://www.youtube.com/watch?v=${video.youtube}`

export const parOrdre = (a: Production, b: Production) => a.data.ordre - b.data.ordre
/** De la plus récente à la plus ancienne */
export const parDate = (a: Production, b: Production) => b.data.debut.localeCompare(a.data.debut)

/** Vidéo ouverte par le bouton principal : le premier épisode, le film, la dernière émission… */
export function videoPrincipale(donnees: Donnees): Video {
	const [premiere] = donnees.videos
	if (!premiere) throw new Error("Une production doit avoir au moins une vidéo")
	return premiere
}

export const videosDeType = (donnees: Donnees, ...types: Video["type"][]) =>
	donnees.videos.filter(video => types.includes(video.type))

/** Série, 2025 */
export const sousTitre = (donnees: Donnees, langue: Langue) =>
	`${donnees.format[langue]}, ${formaterAnnees(donnees.debut, donnees.fin)}`

/** 5 épisodes, 49 min */
export function precisions(donnees: Donnees, langue: Langue): string {
	const t = textes(langue).production
	const episodes = videosDeType(donnees, "episode").length
	const emissions = videosDeType(donnees, "emission").length
	return [
		episodes ? t.nbEpisodes(episodes) : "",
		emissions ? t.nbEmissions(emissions) : "",
		donnees.minutes ? formaterMinutes(donnees.minutes) : ""
	]
		.filter(Boolean)
		.join(", ")
}

/** Série, 2025, 5 épisodes, 49 min */
export const sousTitreComplet = (donnees: Donnees, langue: Langue) =>
	[sousTitre(donnees, langue), precisions(donnees, langue)].filter(Boolean).join(", ")

/** Texte du bouton principal de la fiche */
export function actionPrincipale(donnees: Donnees, langue: Langue): string {
	const t = textes(langue).production
	switch (videoPrincipale(donnees).type) {
		case "episode":
			return t.regarderEpisode
		case "concert":
			return t.regarderConcert
		case "emission":
			return t.derniereEmission
		default:
			return t.regarderFilm
	}
}

/** Durée d'une vidéo dans la liste de lecture */
export function dureeVideo(video: Video, donnees: Donnees, courte = false): string {
	if (video.type === "morceau") return formaterChrono(video.duree)
	if ((video.type === "film" || video.type === "concert") && donnees.minutes) return formaterMinutes(donnees.minutes)
	return courte ? formaterDureeCourte(video.duree) : formaterDuree(video.duree)
}

/** Titre d'une vidéo dans la liste de lecture */
export function titreListe(video: Video, langue: Langue): string {
	const t = textes(langue).lecture
	if (video.type === "film") return t.leFilm
	if (video.type === "concert") return t.concertEntier
	const titre = video.titre[langue] + (video.artiste ? `, ${video.artiste}` : "")
	return video.numero ? `${video.numero}. ${titre}` : titre
}

/** Ligne sous le titre de la page de lecture */
export function sousTitreVideo(video: Video, donnees: Donnees, langue: Langue): string {
	const t = textes(langue).lecture
	const duree = dureeVideo(video, donnees)
	switch (video.type) {
		case "film":
			return `${sousTitre(donnees, langue)}, ${duree}`
		case "concert":
			return `${donnees.format[langue]}, ${formaterDate(donnees.debut, langue)}, ${duree}`
		case "morceau":
			return [video.artiste, t.morceau(video.numero ?? 1), duree].filter(Boolean).join(", ")
		case "emission":
			return [donnees.titre[langue], video.date && formaterDate(video.date, langue, true), duree].filter(Boolean).join(", ")
		case "episode":
			return `${donnees.titre[langue]}, ${t.episode(video.numero ?? 1)}, ${duree}`
		default:
			return `${donnees.titre[langue]}, ${duree}`
	}
}

/** Épisode ou morceau qui suit, s'il y en a un : une bande-annonce n'est pas une suite */
export function videoSuivante(donnees: Donnees, video: Video): Video | undefined {
	const suivante = donnees.videos[donnees.videos.findIndex(({ id }) => id === video.id) + 1]
	return suivante?.type === "episode" || suivante?.type === "morceau" ? suivante : undefined
}

/** Les variables de couleur reprises par src/styles/global.css */
export function ambiance({ couleurs }: Donnees): string {
	const [haut, clair, milieu, bas] = couleurs.fond
	return [
		`--halo:${couleurs.halo}`,
		`--fond-1:${haut}`,
		`--fond-2:${clair}`,
		`--fond-3:${milieu}`,
		`--fond-4:${bas}`,
		`--texte:${couleurs.texte}`,
		`--accent:${couleurs.accent}`,
		`--secondaire:${couleurs.secondaire}`
	].join(";")
}

import type { ImageMetadata } from "astro"
import type { Donnees, Production, Video } from "../src/lib/productions.ts"

export const image = { src: "/affiche.jpg", width: 1280, height: 720, format: "jpg" } as ImageMetadata

const double = (texte: string) => ({ fr: texte, en: `${texte} (en)` })

export const video = (id: string, type: Video["type"], reste: Partial<Video> = {}): Video => ({
	id,
	type,
	youtube: "abcdefghijk",
	titre: double(`Vidéo ${id}`),
	duree: 432,
	publiee: "2025-05-02T11:00:06-07:00",
	...reste
})

/** Une série de deux épisodes avec une bande-annonce, à adapter dans chaque test */
export const donnees = (reste: Partial<Donnees> = {}): Donnees => ({
	ordre: 1,
	titre: double("Titre"),
	format: { fr: "Série", en: "Series" },
	categorie: "series",
	debut: "2025-05-02",
	fin: "2025-05-30",
	minutes: 49,
	resume: double("Résumé"),
	couleurs: {
		halo: "214 92 38",
		fond: ["#000001", "#000002", "#000003", "#000004"],
		texte: "#fffff1",
		accent: "#fffff2",
		secondaire: "#fffff3"
	},
	affiche: { image, position: "center", entiere: false },
	hero: { image, alt: double("Description"), position: "center", positionMobile: "center" },
	videos: [
		video("un", "episode", { numero: 1, image }),
		video("deux", "episode", { numero: 2, image, duree: 638 }),
		video("bande-annonce", "bande-annonce", { duree: 87, image })
	],
	images: [],
	distinctions: [],
	bonus: [],
	fiche: [],
	aDecouvrir: [{ collection: "productions", id: "autre" }],
	...reste
})

export const production = (id = "serie", reste: Partial<Donnees> = {}) =>
	({ id, collection: "productions", data: donnees(reste) }) as Production

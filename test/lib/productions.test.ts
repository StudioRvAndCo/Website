import { describe, expect, it } from "vitest"
import { cheminsLangues, pourChaqueLangue } from "../../src/lib/chemins.ts"
import { creerEchelle } from "../../src/lib/frise.ts"
import {
	actionPrincipale,
	ambiance,
	dureeVideo,
	lienFiche,
	lienLecture,
	lienYoutube,
	parDate,
	parOrdre,
	sousTitre,
	sousTitreComplet,
	sousTitreVideo,
	titreListe,
	videoPrincipale,
	videoSuivante
} from "../../src/lib/productions.ts"
import { donnees, production, video } from "../donnees.ts"

const serie = donnees()
const [un, deux, annonce] = serie.videos as [(typeof serie.videos)[0], (typeof serie.videos)[0], (typeof serie.videos)[0]]
const film = donnees({ fin: undefined, minutes: 25, format: { fr: "Court-métrage", en: "Short film" }, videos: [video("film", "film", { duree: 1523 })] })
const concert = donnees({
	fin: undefined,
	minutes: 83,
	debut: "2022-03-17",
	format: { fr: "Captation", en: "Recording" },
	videos: [video("concert", "concert"), video("yolo", "morceau", { numero: 17, artiste: "PV Nova", duree: 304 })]
})
const emission = donnees({ minutes: undefined, videos: [video("apollo", "emission", { date: "2023-04-19", duree: 10_380 })] })
const simple = (texte: string) => texte.replace(/\u00a0/g, " ")

describe("liens", () => {
	it("ne contiennent jamais la langue", () => {
		expect(lienFiche("serie")).toBe("/productions/serie/")
		expect(lienLecture("serie", "un")).toBe("/productions/serie/regarder/un/")
		expect(lienYoutube(un)).toBe("https://www.youtube.com/watch?v=abcdefghijk")
	})
})

describe("textes d'une production", () => {
	it("résume le format, les années et la durée", () => {
		expect(sousTitre(serie, "fr")).toBe("Série, 2025")
		expect(sousTitreComplet(serie, "fr")).toBe("Série, 2025, 2 épisodes, 49 min")
		expect(sousTitreComplet(serie, "en")).toBe("Series, 2025, 2 episodes, 49 min")
		expect(sousTitreComplet(film, "fr")).toBe("Court-métrage, 2025, 25 min")
		expect(sousTitreComplet(emission, "fr")).toBe("Série, 2025, 1 émission")
	})

	it("adapte le bouton principal", () => {
		expect([serie, film, concert, emission].map(d => actionPrincipale(d, "fr"))).toEqual([
			"Regarder l’épisode 1",
			"Regarder le film",
			"Regarder le concert",
			"Voir la dernière émission"
		])
	})

	it("refuse une production sans vidéo", () => {
		expect(() => videoPrincipale(donnees({ videos: [] }))).toThrow("au moins une vidéo")
	})

	it("transmet les couleurs à la feuille de style", () => {
		expect(ambiance(serie)).toBe(
			"--halo:214 92 38;--fond-1:#000001;--fond-2:#000002;--fond-3:#000003;--fond-4:#000004;--texte:#fffff1;--accent:#fffff2;--secondaire:#fffff3"
		)
	})
})

describe("textes d'une vidéo", () => {
	it("donne la durée adaptée à chaque type", () => {
		expect(dureeVideo(un, serie)).toBe("7 min 12")
		expect(dureeVideo(un, serie, true)).toBe("7 min")
		expect(dureeVideo(film.videos[0]!, film)).toBe("25 min")
		expect(dureeVideo(concert.videos[1]!, concert)).toBe("5:04")
	})

	it("donne le titre dans la liste", () => {
		expect(titreListe(un, "fr")).toBe("1. Vidéo un")
		expect(titreListe(annonce, "fr")).toBe("Vidéo bande-annonce")
		expect(titreListe(film.videos[0]!, "fr")).toBe("Le film")
		expect(titreListe(concert.videos[0]!, "fr")).toBe("Le concert entier")
		expect(titreListe(concert.videos[1]!, "fr")).toBe("17. Vidéo yolo, PV Nova")
	})

	it("donne la ligne sous le titre", () => {
		expect(sousTitreVideo(un, serie, "fr")).toBe("Titre, épisode 1, 7 min 12")
		expect(sousTitreVideo(annonce, serie, "fr")).toBe("Titre, 1 min 27")
		expect(sousTitreVideo(film.videos[0]!, film, "fr")).toBe("Court-métrage, 2025, 25 min")
		expect(simple(sousTitreVideo(concert.videos[0]!, concert, "fr"))).toBe("Captation, 17 mars 2022, 1 h 23")
		expect(sousTitreVideo(concert.videos[1]!, concert, "fr")).toBe("PV Nova, morceau 17 du concert, 5:04")
		expect(simple(sousTitreVideo(emission.videos[0]!, emission, "fr"))).toBe("Titre, 19 avril 2023, 2 h 53")
	})

	it("enchaîne les épisodes, mais pas la bande-annonce", () => {
		expect(videoSuivante(serie, un)).toBe(deux)
		expect(videoSuivante(serie, deux)).toBeUndefined()
		expect(videoSuivante(serie, annonce)).toBeUndefined()
		expect(videoSuivante(concert, concert.videos[0]!)?.id).toBe("yolo")
	})
})

describe("ordre", () => {
	const liste = [production("a", { ordre: 1, debut: "2019-01-01" }), production("b", { ordre: 2, debut: "2025-01-01" })]
	it("trie le catalogue par ordre choisi et la chronologie de la plus récente à la plus ancienne", () => {
		expect(liste.toSorted(parOrdre).map(p => p.id)).toEqual(["a", "b"])
		expect(liste.toSorted(parDate).map(p => p.id)).toEqual(["b", "a"])
	})
})

describe("pages à générer", () => {
	it("double chaque page", () => {
		expect(cheminsLangues()).toEqual([
			{ params: { langue: undefined }, props: { langue: "fr" } },
			{ params: { langue: "en" }, props: { langue: "en" } }
		])
		expect(pourChaqueLangue(["a", "b"], id => ({ id })).map(({ params }) => params)).toEqual([
			{ langue: undefined, id: "a" },
			{ langue: undefined, id: "b" },
			{ langue: "en", id: "a" },
			{ langue: "en", id: "b" }
		])
	})
})

describe("frise", () => {
	const echelle = creerEchelle(2019, 2020)
	it("place les années", () => {
		expect(echelle.annees).toEqual([
			{ annee: 2019, gauche: 0 },
			{ annee: 2020, gauche: 49.93 }
		])
	})

	it("place un jour, une courte période et une longue période", () => {
		expect(echelle.placer("2019-01-01")).toEqual({ gauche: 0, largeur: 0 })
		expect(echelle.placer("2019-01-01", "2019-01-01")).toEqual({ gauche: 0, largeur: 0 })
		expect(echelle.placer("2019-01-01", "2019-01-02").largeur).toBe(1.2)
		expect(echelle.placer("2019-01-01", "2020-12-31")).toEqual({ gauche: 0, largeur: 100 })
	})
})

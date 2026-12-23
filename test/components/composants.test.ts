import { experimental_AstroContainer as AstroContainer } from "astro/container"
import { parseHTML } from "linkedom"
import { beforeAll, describe, expect, it } from "vitest"
import affiche from "../../src/assets/images/contact.jpg"
import Carte from "../../src/components/Carte.astro"
import Direct from "../../src/components/Direct.astro"
import Fiche from "../../src/components/Fiche.astro"
import Hero from "../../src/components/Hero.astro"
import Introuvable from "../../src/components/Introuvable.astro"
import Lecteur from "../../src/components/Lecteur.astro"
import ListeVideos from "../../src/components/ListeVideos.astro"
import LogoTitre from "../../src/components/LogoTitre.astro"
import Photo from "../../src/components/Photo.astro"
import Programme from "../../src/components/Programme.astro"
import Section from "../../src/components/Section.astro"
import Vignette from "../../src/components/Vignette.astro"
import Base from "../../src/layouts/Base.astro"
import { donnees, production, video } from "../donnees.ts"

type Composant = Parameters<AstroContainer["renderToString"]>[0]
let conteneur: AstroContainer
beforeAll(async () => {
	conteneur = await AstroContainer.create({ astroConfig: { site: "https://rvandco.fr" } })
})

async function rendre(composant: Composant, props: Record<string, unknown>, contenu = "", chemin = "/") {
	const html = await conteneur.renderToString(composant, {
		props,
		slots: { default: contenu },
		partial: false,
		request: new Request(`https://rvandco.fr${chemin}`)
	})
	return parseHTML(html).document as unknown as Document
}

/** Les blocs voisins ne sont pas séparés dans le HTML : c'est la mise en page qui les écarte */
const texte = (element: Element | null) => element?.textContent?.replace(/\s+/g, " ").trim()
const image = affiche
const avecImage = { affiche: { image, position: "center", entiere: false } }
const serie = production("serie", {
	...avecImage,
	videos: [video("un", "episode", { numero: 1, image }), video("deux", "episode", { numero: 2 })]
})
const concert = production("concert", {
	...avecImage,
	minutes: 83,
	videos: [video("concert", "concert"), video("yolo", "morceau", { numero: 1, artiste: "PV Nova" }), video("fin", "morceau", { numero: 2 })]
})

describe("Photo", () => {
	it("propose AVIF et WebP, sans dépasser l'original", async () => {
		const document = await rendre(Photo, { image, alt: "Un micro", largeurs: [320, 99_999], sizes: "100vw" })
		expect(document.querySelector("source")!.getAttribute("type")).toBe("image/avif")
		expect(document.querySelector("source")!.getAttribute("srcset")).toContain(`${image.width}w`)
		expect(document.querySelector("source")!.getAttribute("srcset")).not.toContain("99999")
		const img = document.querySelector("img")!
		expect([img.getAttribute("alt"), img.getAttribute("loading")]).toEqual(["Un micro", "lazy"])
	})

	it("charge l'image principale en premier", async () => {
		const img = (await rendre(Photo, { image, alt: "", largeurs: [320], sizes: "100vw", prioritaire: true, affiche: true })).querySelector("img")!
		expect([img.getAttribute("loading"), img.getAttribute("fetchpriority"), img.hasAttribute("data-affiche")]).toEqual(["eager", "high", true])
	})
})

describe("Carte", () => {
	it("mène à la fiche", async () => {
		const document = await rendre(Carte, { production: serie, langue: "fr" })
		expect(document.querySelector("a")!.getAttribute("href")).toBe("/productions/serie/")
		expect(texte(document.querySelector("a"))).toBe("TitreSérie, 2025")
	})

	it("mène à la vidéo, avec le résumé et le cadrage", async () => {
		const cadree = production("serie", { affiche: { image, position: "50% 20%", entiere: true } })
		const document = await rendre(Carte, { production: cadree, langue: "en", vers: "lecture", resume: true, ratio: "21 / 9" })
		expect(document.querySelector("a")!.getAttribute("href")).toBe("/productions/serie/regarder/un/")
		expect(texte(document.querySelector("a"))).toContain("Résumé (en)")
		expect(document.querySelector(".cadre")!.getAttribute("style")).toBe("--position:50% 20%;--ratio:21 / 9")
		expect(document.querySelector(".cadre")!.className).toContain("entiere")
	})
})

describe("Vignette", () => {
	it("est un lien quand la vidéo existe", async () => {
		const document = await rendre(Vignette, { titre: "Bande-annonce", detail: "1 min 27", image, lien: "/x/", sizes: "1px" })
		expect(document.querySelector("a")!.getAttribute("href")).toBe("/x/")
		expect(document.querySelector("img")).not.toBeNull()
	})

	it("décrit l'image qui manque", async () => {
		const document = await rendre(Vignette, { titre: "[Making-of à ajouter]", emplacement: "Image du making-of", sizes: "1px" })
		expect(document.querySelector("a")).toBeNull()
		expect(texte(document.querySelector(".vignette"))).toBe("Image du making-of[Making-of à ajouter]")
	})
})

describe("Lecteur", () => {
	it("ne contient qu'un lien vers YouTube, sans rien charger", async () => {
		const document = await rendre(Lecteur, { video: serie.data.videos[0], image, titre: "Épisode", langue: "fr", position: "top" })
		expect(document.querySelector("iframe")).toBeNull()
		expect(document.querySelector("a")!.getAttribute("href")).toBe("https://www.youtube.com/watch?v=abcdefghijk")
		expect(document.querySelector("a")!.getAttribute("aria-label")).toBe("Lire la vidéo : Épisode")
		expect(document.querySelector("[data-lecteur]")!.getAttribute("data-lecteur")).toBe("abcdefghijk")
	})
})

describe("ListeVideos", () => {
	const lister = (reste: ReturnType<typeof production>) => rendre(ListeVideos, { production: reste, courante: reste.data.videos[1], langue: "fr" })

	it("signale la vidéo en cours", async () => {
		const document = await lister(serie)
		expect(texte(document.querySelector("h2"))).toBe("Épisodes et bande-annonce")
		expect([...document.querySelectorAll("[aria-current=page]")].map(lien => lien.getAttribute("href"))).toEqual(["/productions/serie/regarder/deux/"])
		expect(document.querySelectorAll("img")).toHaveLength(2)
	})

	it("reste en texte pour un concert ou une émission", async () => {
		const document = await lister(concert)
		expect(texte(document.querySelector("h2"))).toBe("Programme du concert")
		expect(document.querySelectorAll("img")).toHaveLength(0)
		const emission = production("emission", { ...avecImage, videos: ["a", "b"].map(id => video(id, "emission", { date: "2023-04-19" })) })
		expect(texte((await lister(emission)).querySelector("[aria-current]"))).toContain("19 avril 2023")
	})

	it("nomme la liste d'un film", async () => {
		const film = production("film", { ...avecImage, videos: [video("film", "film"), video("teaser", "teaser", { image })] })
		expect(texte((await lister(film)).querySelector("h2"))).toBe("Film et bonus")
	})
})

describe("Programme", () => {
	it("répartit les morceaux sur deux colonnes numérotées", async () => {
		const videos = concert.data.videos.slice(1)
		const document = await rendre(Programme, { production: concert, videos, langue: "fr" })
		expect([...document.querySelectorAll("ol")].map(liste => liste.getAttribute("start"))).toEqual(["1", "2"])
		expect(texte(document.querySelector("a"))).toBe("1Vidéo yolo, PV Nova7:12")
	})

	it("date les émissions", async () => {
		const videos = [video("a", "emission", { date: "2022-12-14", duree: 10_920 })]
		const document = await rendre(Programme, { production: production("emission", { videos }), videos, langue: "fr" })
		expect(texte(document.querySelector("a"))).toBe("14 déc. 2022Vidéo a3 h 02")
	})
})

describe("éléments simples", () => {
	it("Fiche associe termes et valeurs", async () => {
		const document = await rendre(Fiche, { lignes: [{ libelle: "Musique", valeur: "DoTheFlo", lien: "https://x.fr" }, { libelle: "Image", valeur: "[à compléter]" }] })
		expect([...document.querySelectorAll("dt")].map(texte)).toEqual(["Musique", "Image"])
		expect(document.querySelectorAll("dd a")).toHaveLength(1)
	})

	it("LogoTitre garde un titre lisible derrière le logo", async () => {
		const dessine = await rendre(LogoTitre, { donnees: donnees({ logo: image }), langue: "fr" })
		expect(dessine.querySelector("h1 img")!.getAttribute("alt")).toBe("Titre")
		expect(texte((await rendre(LogoTitre, { donnees: donnees(), langue: "en" })).querySelector("h1"))).toBe("Titre (en)")
	})

	it("Section et Hero affichent leur contenu", async () => {
		const section = await rendre(Section, { titre: "Bonus", lien: { texte: "Tout", url: "/catalogue/" }, immobile: true }, "<p>Contenu</p>")
		expect([texte(section.querySelector("h2")), texte(section.querySelector("p")), section.querySelector("a")!.getAttribute("href")]).toEqual(["Bonus", "Contenu", "/catalogue/"])
		const hero = await rendre(Hero, { image, alt: "Une scène", gris: true }, "<h1>Titre</h1>")
		expect(hero.querySelector("img")!.getAttribute("alt")).toBe("Une scène")
		expect(texte(hero.querySelector("h1"))).toBe("Titre")
	})

	it("Direct reste caché tant que rien n'est en direct", async () => {
		const document = await rendre(Direct, { langue: "en" })
		expect(document.querySelector("[data-direct]")!.hasAttribute("hidden")).toBe(true)
		expect(document.querySelector("a")!.getAttribute("href")).toContain("twitch.tv")
	})
})

describe("Base", () => {
	const props = { langue: "en", titre: "Catalogue", description: "Tous les films", image }

	it("publie l'adresse sans la langue", async () => {
		const document = await rendre(Base, props, "<h1>Catalogue</h1>", "/en/catalogue/")
		expect(document.documentElement.getAttribute("lang")).toBe("en")
		expect(texte(document.querySelector("title"))).toBe("Catalogue | Studio Rv & Co")
		expect(document.querySelector("link[rel=canonical]")!.getAttribute("href")).toBe("https://rvandco.fr/catalogue/")
		expect(document.querySelector("input[name=retour]")!.getAttribute("value")).toBe("/catalogue/")
		expect([...document.querySelectorAll(".menu [aria-current=page]")].map(texte)).toEqual(["Catalogue"])
		expect(texte(document.querySelector(".langues [aria-current]"))).toBe("EN")
	})

	it("commence par le lien vers le contenu", async () => {
		const document = await rendre(Base, { ...props, titreSeul: true })
		expect(document.querySelector("body a")!.getAttribute("href")).toBe("#contenu")
		expect(document.querySelector("main")!.id).toBe("contenu")
		expect(texte(document.querySelector("title"))).toBe("Catalogue")
	})

	it("insère un script de transition valide, sans ses commentaires", async () => {
		const script = (await rendre(Base, props)).querySelector("head script:not([type])")!.textContent!
		expect(script).not.toContain("/**")
		expect(() => new Function(script)).not.toThrow()
	})

	it("cache la page d'erreur aux moteurs de recherche", async () => {
		const document = await rendre(Introuvable, { langue: "fr" }, "", "/404/")
		expect(document.querySelector("meta[name=robots]")!.getAttribute("content")).toBe("noindex")
		expect(document.querySelector("link[rel=canonical]")).toBeNull()
		expect(document.querySelector("input[name=retour]")!.getAttribute("value")).toBe("/")
	})
})

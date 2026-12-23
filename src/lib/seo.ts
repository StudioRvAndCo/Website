import { EMAIL, RESEAUX } from "../data/reseaux.ts"
import { dureeIso } from "./format.ts"
import type { Langue } from "./langue.ts"
import { type Donnees, type Video, lienFiche, lienLecture } from "./productions.ts"

/** Données structurées (schema.org) lues par les moteurs de recherche */
type Noeud = Record<string, unknown>

const idAssociation = (site: URL) => new URL("/#association", site).href

export const association = (site: URL, logo: string): Noeud => ({
	"@type": "Organization",
	"@id": idAssociation(site),
	name: "Studio Rv & Co",
	url: site.href,
	logo,
	email: EMAIL,
	foundingDate: "2019",
	sameAs: RESEAUX.map(reseau => reseau.url)
})

export const siteWeb = (site: URL): Noeud => ({
	"@type": "WebSite",
	name: "Studio Rv & Co",
	url: site.href,
	publisher: { "@id": idAssociation(site) }
})

export const filAriane = (site: URL, etapes: [nom: string, chemin: string][]): Noeud => ({
	"@type": "BreadcrumbList",
	itemListElement: etapes.map(([name, chemin], i) => ({
		"@type": "ListItem",
		position: i + 1,
		name,
		item: new URL(chemin, site).href
	}))
})

const TYPES = { series: "TVSeries", courts: "Movie" } as const

export function production(site: URL, id: string, donnees: Donnees, langue: Langue, image: string): Noeud {
	const episodes = donnees.videos.filter(video => video.type === "episode").length
	return {
		"@type": donnees.categorie === "live" ? "CreativeWork" : TYPES[donnees.categorie],
		name: donnees.titre[langue],
		url: new URL(lienFiche(id), site).href,
		description: donnees.resume[langue],
		image,
		datePublished: donnees.debut,
		inLanguage: "fr",
		...(episodes ? { numberOfEpisodes: episodes } : {}),
		productionCompany: { "@id": idAssociation(site) }
	}
}

export const video = (site: URL, id: string, donnees: Donnees, courante: Video, textes: { titre: string; description: string; image: string }): Noeud => ({
	"@type": "VideoObject",
	name: textes.titre,
	description: textes.description,
	thumbnailUrl: [textes.image],
	uploadDate: courante.publiee,
	duration: dureeIso(courante.duree),
	embedUrl: `https://www.youtube-nocookie.com/embed/${courante.youtube}`,
	url: new URL(lienLecture(id, courante.id), site).href,
	inLanguage: "fr",
	isPartOf: { "@type": "CreativeWork", name: donnees.titre.fr, url: new URL(lienFiche(id), site).href },
	publisher: { "@id": idAssociation(site) }
})

/** "<" est neutralisé : un texte ne peut pas fermer la balise script */
export const enJsonLd = (noeuds: Noeud[]) =>
	JSON.stringify({ "@context": "https://schema.org", "@graph": noeuds }).replaceAll("<", "\\u003c")

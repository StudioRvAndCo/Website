import { existsSync, globSync, readFileSync, statSync } from "node:fs"
import { gzipSync } from "node:zlib"
import { parseHTML } from "linkedom"
import { describe, expect, it } from "vitest"

const DIST = new URL("../../dist/", import.meta.url)
const SITE = "https://rvandco.fr"
if (!existsSync(DIST)) throw new Error("Lancez d'abord `pnpm build`")

const lire = (chemin: string) => readFileSync(new URL(chemin, DIST), "utf8")
const pages = globSync("**/*.html", { cwd: DIST })
	.map(fichier => fichier.replaceAll("\\", "/"))
	.map(fichier => {
		const html = lire(fichier)
		return {
			fichier,
			html,
			document: parseHTML(html).document as unknown as Document,
			anglais: fichier.startsWith("en/"),
			erreur: fichier.endsWith("404.html")
		}
	})
const francaises = pages.filter(page => !page.anglais)
const publiees = francaises.filter(page => !page.erreur)
const adresse = (fichier: string) => `/${fichier.replace(/index\.html$/, "")}`

/** Rassemble les pages en défaut, pour les voir toutes d'un coup */
const defauts = (verifier: (page: (typeof pages)[number]) => string[]) =>
	pages.flatMap(page => verifier(page).map(defaut => `${page.fichier} : ${defaut}`))

describe("pages", () => {
	it("existent toutes en français et en anglais", () => {
		expect(francaises.length).toBeGreaterThan(70)
		expect(pages.filter(page => page.anglais).map(page => page.fichier.slice(3)).toSorted()).toEqual(francaises.map(page => page.fichier).toSorted())
	})

	it("déclarent leur langue", () => {
		expect(defauts(({ document, anglais }) => (document.documentElement.getAttribute("lang") === (anglais ? "en" : "fr") ? [] : ["langue"]))).toEqual([])
	})

	it("ne contiennent aucun lien mort", () => {
		expect(
			defauts(({ document }) =>
				[...document.querySelectorAll("a[href^='/'], link[href^='/'], img[src^='/']")]
					.map(element => (element.getAttribute("href") ?? element.getAttribute("src"))!.split(/[?#]/)[0]!)
					.filter(lien => !existsSync(new URL(`.${lien}${lien.endsWith("/") ? "index.html" : ""}`, DIST)))
			)
		).toEqual([])
	})

	it("ne montrent jamais la langue dans une adresse", () => {
		expect(defauts(({ html }) => html.match(/(?:href|value|content)="(?:https:\/\/rvandco\.fr)?\/en(?:\/[^"]*)?"/g) ?? [])).toEqual([])
	})

	it("restent légères", () => {
		expect(defauts(({ html }) => (gzipSync(html).length > 20_000 ? [`${gzipSync(html).length} octets`] : []))).toEqual([])
	})

	it("ne chargent rien depuis un autre site", () => {
		expect(
			defauts(({ document }) =>
				[...document.querySelectorAll("script[src], iframe, img, source, link[rel=stylesheet], link[rel=preload]")]
					.map(element => element.getAttribute("src") ?? element.getAttribute("srcset") ?? element.getAttribute("href") ?? "")
					.filter(source => /^(https?:)?\/\//.test(source))
			)
		).toEqual([])
	})
})

describe("accessibilité", () => {
	it("un seul titre principal, sans niveau sauté", () => {
		expect(
			defauts(({ document }) => {
				const niveaux = [...document.querySelectorAll("h1, h2, h3, h4")].map(titre => Number(titre.tagName[1]))
				const saut = niveaux.some((niveau, i) => niveau > (niveaux[i - 1] ?? 0) + 1)
				return niveaux.filter(niveau => niveau === 1).length === 1 && !saut ? [] : [niveaux.join(" ")]
			})
		).toEqual([])
	})

	it("un texte alternatif sur chaque image, un nom sur chaque lien et bouton", () => {
		expect(
			defauts(({ document }) => [
				...[...document.querySelectorAll("img:not([alt])")].map(image => image.outerHTML),
				...[...document.querySelectorAll("a, button")]
					.filter(element => !element.textContent?.trim() && !element.getAttribute("aria-label") && !element.querySelector("img[alt]:not([alt=''])"))
					.map(element => element.outerHTML)
			])
		).toEqual([])
	})

	it("aucun texte sous 16 px", () => {
		expect(
			defauts(({ html }) => [...html.matchAll(/font(?:-size)?:[^;}]*?(\d+(?:\.\d+)?)px/g)].filter(([, taille]) => Number(taille) < 16).map(([regle]) => regle))
		).toEqual([])
	})
})

describe("référencement", () => {
	it("un titre et une description propres à chaque page", () => {
		for (const nom of ["title", "meta[name=description]"]) {
			const valeurs = publiees.map(({ document }) => document.querySelector(nom)!).map(e => e.getAttribute("content") ?? e.textContent)
			expect(valeurs.filter(valeur => !valeur?.trim())).toEqual([])
			expect(valeurs.filter((valeur, i) => valeurs.indexOf(valeur) !== i)).toEqual([])
		}
	})

	it("une adresse de référence et une image de partage", () => {
		expect(
			defauts(({ document, fichier, anglais, erreur }) => {
				if (erreur) return document.querySelector("meta[name=robots][content=noindex]") ? [] : ["indexée"]
				const canonique = document.querySelector("link[rel=canonical]")!.getAttribute("href")
				const partage = document.querySelector("meta[property='og:image']")!.getAttribute("content")!
				return [
					...(canonique === SITE + adresse(anglais ? fichier.slice(3) : fichier) ? [] : [`canonique ${canonique}`]),
					...(partage.startsWith(`${SITE}/`) && existsSync(new URL(`.${new URL(partage).pathname}`, DIST)) ? [] : [`image ${partage}`])
				]
			})
		).toEqual([])
	})

	it("des données structurées lisibles, avec la vidéo sur chaque page de lecture", () => {
		expect(
			defauts(({ document, fichier }) => {
				const { "@graph": noeuds } = JSON.parse(document.querySelector("script[type='application/ld+json']")!.textContent!) as { "@graph": { "@type": string }[] }
				return fichier.includes("/regarder/") === noeuds.some(noeud => noeud["@type"] === "VideoObject") ? [] : ["vidéo"]
			})
		).toEqual([])
	})

	it("un plan du site complet, sans les pages d'erreur ni les doubles anglais", () => {
		const adresses = [...lire("sitemap-0.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc)
		expect(adresses.toSorted()).toEqual(publiees.map(({ fichier }) => SITE + adresse(fichier)).toSorted())
	})
})

describe("contenu", () => {
	const page = (chemin: string) => pages.find(({ fichier }) => fichier === `${chemin}index.html`)!.document
	const texte = (chemin: string) => page(chemin).body.textContent!

	it("garde visibles les textes à compléter", () => {
		expect(texte("")).toContain("[Titre du projet]")
		expect(texte("productions/soleil-de-plomb/")).toContain("[à compléter]")
		expect(texte("productions/soleil-de-plomb/")).toContain("[Making-of à ajouter]")
		expect(texte("mentions-legales/")).toContain("[adresse à compléter]")
	})

	it("commence la chronologie par la production la plus récente", () => {
		const annees = [...page("chronologie/").querySelectorAll("main h2")].map(titre => titre.textContent)
		expect(annees.length).toBeGreaterThan(1)
		expect(annees).toEqual(annees.toSorted().reverse())
	})

	it("présente les huit productions au catalogue et sur la chronologie", () => {
		expect(page("catalogue/").querySelectorAll("[data-categorie]")).toHaveLength(8)
		expect(new Set([...page("chronologie/").querySelectorAll("main a")].map(lien => lien.getAttribute("href"))).size).toBe(8)
	})

	it("attend le clic pour YouTube", () => {
		expect(defauts(({ html }) => (/<iframe|<link[^>]+youtube/.test(html) ? ["YouTube chargé"] : []))).toEqual([])
	})

	it("range la page d'erreur anglaise là où Cloudflare la cherche", () => {
		expect(statSync(new URL("en/404.html", DIST)).isFile()).toBe(true)
	})
})

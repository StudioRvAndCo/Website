import { describe, expect, it } from "vitest"
import {
	aUnPrefixe,
	changerLangue,
	cheminInterne,
	ecrireLangue,
	lireLangue,
	redirigerAnciennePage,
	retourSur,
	sansPrefixe
} from "../../src/lib/langue.ts"

const SITE = "https://rvandco.fr"

describe("cookie de langue", () => {
	it.each([
		[null, "fr"],
		[undefined, "fr"],
		["", "fr"],
		["langue=en", "en"],
		["autre=1; langue=en; fin=2", "en"],
		["langue=de", "fr"],
		["malangue=en", "fr"]
	])("lit %j", (cookie, attendu) => {
		expect(lireLangue(cookie)).toBe(attendu)
	})

	it("n'exige HTTPS qu'en production", () => {
		expect(ecrireLangue("en")).toContain("; Secure")
		expect(ecrireLangue("en", false)).not.toContain("Secure")
	})
})

describe("adresses", () => {
	it.each([
		["/en/catalogue/", "/catalogue/"],
		["/en/", "/"],
		["/en", "/"],
		["/entree/", "/entree/"],
		["/catalogue/", "/catalogue/"],
		["/en//evil.com", "/evil.com"]
	])("retire le préfixe de %s", (chemin, attendu) => {
		expect(sansPrefixe(chemin)).toBe(attendu)
	})

	it("reconnaît une ancienne adresse anglaise", () => {
		expect(aUnPrefixe("/en/catalogue/")).toBe(true)
		expect(aUnPrefixe("/en")).toBe(true)
		expect(aUnPrefixe("/entree/")).toBe(false)
	})

	it("trouve le fichier de la langue", () => {
		expect(cheminInterne("/catalogue/", "fr")).toBe("/catalogue/")
		expect(cheminInterne("/catalogue/", "en")).toBe("/en/catalogue/")
	})
})

describe("page de retour", () => {
	it.each([
		["/contact/", "/contact/"],
		["/contact/?a=1", "/contact/?a=1"],
		["/en/contact/", "/contact/"],
		["//evil.com/", "/"],
		["/\\evil.com/", "/"],
		["https://evil.com/", "/"],
		["contact", "/"],
		[null, "/"],
		["//", "/"]
	])("reste sur le site pour %j", (retour, attendu) => {
		expect(retourSur(retour, SITE)).toBe(attendu)
	})
})

describe("choix de la langue", () => {
	it("enregistre la langue et revient sur la page", () => {
		const reponse = changerLangue(new URLSearchParams({ langue: "en", retour: "/contact/" }), new URL(`${SITE}/langue`))
		expect(reponse.status).toBe(303)
		expect(reponse.headers.get("Location")).toBe("/contact/")
		expect(reponse.headers.get("Set-Cookie")).toMatch(/^langue=en; Path=\/; .*Secure$/)
		expect(reponse.headers.get("Cache-Control")).toBe("no-store")
	})

	it("ignore une langue inconnue", () => {
		const reponse = changerLangue(new URLSearchParams({ langue: "de" }), new URL(`${SITE}/langue`))
		expect(reponse.headers.has("Set-Cookie")).toBe(false)
		expect(reponse.headers.get("Location")).toBe("/")
	})

	it("redirige les anciennes adresses anglaises", () => {
		const reponse = redirigerAnciennePage(new URL(`${SITE}/en/catalogue/?a=1`))
		expect(reponse.status).toBe(301)
		expect(reponse.headers.get("Location")).toBe("/catalogue/?a=1")
		expect(reponse.headers.get("Set-Cookie")).toContain("langue=en")
	})
})

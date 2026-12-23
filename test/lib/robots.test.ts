import type { APIContext } from "astro"
import { expect, it } from "vitest"
import { GET } from "../../src/pages/robots.txt.ts"

it("indique le plan du site et ferme l'API", async () => {
	const reponse = await GET({ site: new URL("https://rvandco.fr") } as APIContext)
	const texte = await reponse.text()
	expect(texte).toContain("Sitemap: https://rvandco.fr/sitemap-index.xml")
	expect(texte).toContain("Disallow: /api/")
})

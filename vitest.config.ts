import { getViteConfig } from "astro/config"

export default getViteConfig({
	test: {
		include: ["test/**/*.test.ts"],
		exclude: ["test/site/**"],
		unstubGlobals: true,
		restoreMocks: true,
		coverage: {
			reporter: ["text", "html", "json-summary", "json"],
			include: ["src/**/*.{ts,js,astro}"],
			// Les pages et l'assemblage du site sont vérifiés sur le site généré : voir test/site
			exclude: ["src/pages/**/*.astro", "src/content.config.ts", "src/scripts/site.ts", "src/**/*.d.ts"],
			reportOnFailure: true,
			thresholds: {
				lines: 80,
				branches: 80,
				functions: 80,
				statements: 80
			}
		}
	}
})

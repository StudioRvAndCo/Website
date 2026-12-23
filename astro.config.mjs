import { defineConfig, fontProviders } from "astro/config"
import sitemap from "@astrojs/sitemap"
import langueAstro from "./src/lib/langue-astro.ts"

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
	site: "https://rvandco.fr",
	trailingSlash: "always",
	build: {
		// La feuille de style tient en quelques Ko : dans la page, elle évite une requête bloquante
		inlineStylesheets: "always"
	},
	integrations: [
		// Les pages anglaises partagent l'URL des pages françaises : seule cette URL est publiée
		sitemap({ filter: page => !new URL(page).pathname.startsWith("/en/") }),
		langueAstro()
	],
	fonts: [
		{
			provider: fontProviders.local(),
			name: "Figtree",
			cssVariable: "--police",
			fallbacks: ["Helvetica Neue", "Arial", "sans-serif"],
			options: {
				variants: [
					{
						src: ["./src/assets/fonts/figtree-latin-variable.woff2"],
						weight: "300 900",
						style: "normal"
					}
				]
			}
		}
	],
	vite: {
		build: {
			cssTarget: ["chrome111", "edge111", "firefox114", "safari16.4", "ios16.4"]
		}
	}
})

import { chargerDirect } from "./direct.ts"
import { installerMenu } from "./menu.ts"

installerMenu(document)

/** Le direct et la mesure d'audience attendent que la page soit affichée */
async function apresAffichage() {
	void chargerDirect(document, sessionStorage)
	const { init } = await import("@plausible-analytics/tracker")
	init({ domain: "rvandco.fr", endpoint: "https://stats.minarox.fr/api/event", outboundLinks: true })
}

const planifier = () => ("requestIdleCallback" in window ? requestIdleCallback(() => void apresAffichage(), { timeout: 3000 }) : setTimeout(apresAffichage, 200))
if (document.readyState === "complete") planifier()
else addEventListener("load", planifier, { once: true })

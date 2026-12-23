const CLE = "lecture"

/** Adresse du lecteur YouTube sans cookie, démarrage immédiat puisqu'il répond à un clic */
export function adresseLecteur(video: string, langue: string): string {
	const options = new URLSearchParams({ autoplay: "1", rel: "0", playsinline: "1", hl: langue })
	return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video)}?${options}`
}

/** Un clic avec Ctrl, Maj ou la molette ouvre le lien ailleurs : on le laisse faire */
const estClicSimple = (e: MouseEvent) => e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey

/**
 * Rien n'est chargé depuis YouTube avant le clic sur « Lire ».
 * Sans script, le bouton reste un lien vers la vidéo sur YouTube.
 */
export function installerLecteur(document: Document, memoire: Pick<Storage, "getItem" | "setItem" | "removeItem">, chemin: string) {
	const lecteur = document.querySelector<HTMLElement>("[data-lecteur]")
	const bouton = lecteur?.querySelector<HTMLAnchorElement>("a")
	const video = lecteur?.dataset["lecteur"]
	if (!lecteur || !bouton || !video) return

	const lire = () => {
		const cadre = document.createElement("iframe")
		cadre.src = adresseLecteur(video, document.documentElement.lang)
		cadre.title = lecteur.dataset["titre"] ?? ""
		cadre.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture; web-share"
		cadre.allowFullscreen = true
		cadre.referrerPolicy = "strict-origin-when-cross-origin"
		lecteur.replaceChildren(cadre)
		cadre.focus()
	}

	bouton.addEventListener("click", evenement => {
		if (!estClicSimple(evenement)) return
		evenement.preventDefault()
		lire()
	})

	// « Épisode suivant » ouvre une nouvelle page : le clic y est retenu pour lancer la vidéo
	const suivante = document.querySelector<HTMLAnchorElement>("[data-suivante]")
	suivante?.addEventListener("click", evenement => {
		if (estClicSimple(evenement)) memoire.setItem(CLE, suivante.getAttribute("href") ?? "")
	})
	const demandee = memoire.getItem(CLE)
	memoire.removeItem(CLE)
	if (demandee === chemin) lire()

	// La vidéo en cours reste visible dans une longue liste
	const liste = document.querySelector<HTMLElement>("[data-liste]")
	const courante = liste?.querySelector<HTMLElement>("[aria-current]")
	if (liste && courante && liste.scrollHeight > liste.clientHeight) {
		liste.scrollTop = courante.offsetTop - liste.offsetTop - liste.clientHeight / 2 + courante.offsetHeight / 2
	}
}

/**
 * Transitions entre les pages. Ce script est inséré tel quel en haut de la page : l'événement
 * "pagereveal" part avant le premier affichage, donc avant tout autre script.
 */
;(() => {
	const chemin = url => new URL(url, location.href).pathname
	const estLecture = url => chemin(url).includes("/regarder/")

	/** Image commune aux deux pages : celle de la carte qui mène à l'autre page, sinon la grande image */
	const affiche = (autre, preferee) => {
		const carte = [...document.querySelectorAll("a[data-carte]")].find(lien => {
			const { top, bottom, left, right } = lien.getBoundingClientRect()
			return chemin(lien.href) === chemin(autre) && bottom > 0 && top < innerHeight && right > 0 && left < innerWidth
		})
		const grande = document.querySelector("[data-affiche]")
		const image = carte?.querySelector("img")
		return preferee === "carte" ? (image ?? grande) : (grande ?? image)
	}

	const animer = (evenement, de, vers, sens) => {
		const transition = evenement.viewTransition
		if (!transition || !de || !vers) return
		// D'une vidéo à l'autre, le changement est immédiat
		if (estLecture(de) && estLecture(vers)) return transition.skipTransition()
		// La même page dans une autre langue : un simple fondu
		if (chemin(de) === chemin(vers)) return

		const image = sens === "depart" ? affiche(vers, "carte") : affiche(de, evenement.retour ? "carte" : "grande")
		if (!image) return
		image.style.viewTransitionName = "affiche"
		transition.finished.finally(() => image.style.removeProperty("view-transition-name"))
	}

	addEventListener("pageswap", evenement => {
		const { from, entry } = evenement.activation ?? {}
		animer(evenement, from?.url, entry?.url, "depart")
	})
	addEventListener("pagereveal", evenement => {
		const { from, entry, navigationType } = globalThis.navigation?.activation ?? {}
		evenement.retour = navigationType === "traverse"
		animer(evenement, from?.url, entry?.url, "arrivee")
	})

	// Retour en arrière après un changement de langue : la page gardée en mémoire est dans l'ancienne
	addEventListener("pageshow", evenement => {
		const langue = /(?:^|; )langue=(\w+)/.exec(document.cookie)?.[1] ?? "fr"
		if (evenement.persisted && langue !== document.documentElement.lang) location.reload()
	})
})()

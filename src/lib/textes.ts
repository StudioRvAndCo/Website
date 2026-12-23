import type { Langue } from "./langue.ts"

/** Textes de l'interface. Ceux des productions sont dans src/content, ceux des membres dans src/data. */
const fr = {
	site: {
		nom: "Studio Rv & Co",
		description:
			"Studio Rv & Co, association de production audiovisuelle amateur : séries, courts-métrages, captation de concert et émission en direct, à regarder gratuitement.",
		allerAuContenu: "Aller au contenu",
		accueil: "Studio Rv & Co, accueil",
		navigation: "Navigation principale",
		menu: "Menu",
		langue: "Langue du site",
		reseaux: "Réseaux sociaux",
		mentions: "Mentions légales"
	},
	menu: { catalogue: "Catalogue", chronologie: "Chronologie", association: "L’association", contact: "Contact" },
	direct: { titre: "Nous sommes en direct\u00a0!", voir: "Regarder sur Twitch", fermer: "Fermer l’alerte" },
	production: {
		regarderEpisode: "Regarder l’épisode 1",
		regarderFilm: "Regarder le film",
		regarderConcert: "Regarder le concert",
		derniereEmission: "Voir la dernière émission",
		bandeAnnonce: "Bande-annonce",
		episodes: "Épisodes",
		programme: "Programme du concert",
		emissions: "Toutes les émissions",
		images: "Images du film",
		distinctions: "Distinctions",
		bonus: "Bonus",
		fiche: "Fiche technique",
		dateSortie: "Date de sortie",
		date: "Date",
		aDecouvrir: "À découvrir également",
		toutLeCatalogue: "Tout le catalogue",
		nbEpisodes: (n: number) => `${n} épisode${n > 1 ? "s" : ""}`,
		nbEmissions: (n: number) => `${n} émission${n > 1 ? "s" : ""}`
	},
	lecture: {
		lire: (titre: string) => `Lire la vidéo : ${titre}`,
		episodeSuivant: "Épisode suivant",
		morceauSuivant: "Morceau suivant",
		titreSuivant: "Titre suivant",
		voirFiche: "Voir la fiche",
		listeEpisodes: "Épisodes et bande-annonce",
		listeFilm: "Film et bonus",
		leFilm: "Le film",
		concertEntier: "Le concert entier",
		aRegarder: "À regarder ensuite",
		voirYoutube: "Voir sur YouTube",
		episode: (n: number) => `épisode ${n}`,
		morceau: (n: number) => `morceau ${n} du concert`,
		description: (video: string, production: string) => `${video}, ${production} : à regarder gratuitement en ligne.`
	},
	accueil: {
		titre: "Studio Rv & Co, films et séries amateurs",
		enSavoirPlus: "En savoir plus",
		films: "Films et séries",
		concertEmission: "Concert et émission",
		enPreparation: "En préparation",
		photoProjet: "Photo du projet en cours",
		suivreInstagram: "Suivre nos actualités sur Instagram",
		tournages: "Images de nos tournages",
		associationTitre: "Un studio associatif de production audiovisuelle",
		associationTexte:
			"Studio Rv & Co réunit quinze passionnés de cinéma. Depuis 2019, l’association mène ses projets de l’écriture à la diffusion : séries, courts-métrages, captation de concert et émission en direct.",
		decouvrir: "Découvrir l’association",
		altClap: "Clap de tournage de Soleil de Plomb, épisode 4",
		altHero: "Deux hommes en costume attablés autour d’un verre de vin",
		altDuel: "Duel au sabre laser dans une clairière",
		altReunion: "Réunion de famille dans Soleil de Plomb",
		altConcert: "Le groupe PolyBand en concert",
		altTelephone: "Un policier au téléphone dans En Sursis"
	},
	catalogue: {
		titre: "Catalogue",
		description:
			"Toutes les productions de Studio Rv & Co : séries, courts-métrages, fan film, captation de concert et émission, à regarder gratuitement.",
		filtrer: "Filtrer par format",
		tout: "Tout",
		series: "Séries",
		courts: "Courts-métrages",
		live: "Concert et émission",
		affichee: "production affichée",
		affichees: "productions affichées"
	},
	chronologie: {
		titre: "Chronologie",
		texte: "L’ensemble de nos productions, de 2019 à aujourd’hui.",
		frise: "Frise chronologique, à faire défiler"
	},
	association: {
		titre: "L’association",
		texte: "Studio Rv & Co est une association de production audiovisuelle amateur. Elle rassemble quinze membres autour d’une même envie : concevoir des films ensemble, de la première idée au montage final. On y vient par goût du cinéma, on y reste par amitié.",
		altHero: "Quatre membres de l’association pendant un tournage",
		activites: "Nos activités",
		chiffres: "En quelques chiffres",
		premiere: "Première production",
		nbMembres: "Membres",
		projets: "Projets réalisés",
		vues: "Vues sur YouTube",
		abonnes: "Abonnés sur YouTube",
		membres: "Les membres",
		membresTexte: "Selon les projets, chacun passe devant ou derrière la caméra.",
		travailler: "Travailler avec nous",
		travaillerTexte: "Un projet, une captation ou une simple question : nous sommes à votre écoute.",
		nousContacter: "Nous contacter"
	},
	contact: {
		titre: "Contact",
		texte: "Une question sur l’association, une demande de captation, une idée de film ? Écrivez-nous.",
		altHero: "Un membre de l’équipe au micro, tout sourire",
		email: "E-mail",
		envoyer: "Envoyer un message",
		nom: "Nom",
		objet: "Objet",
		message: "Message",
		preparer: "Préparer l’e-mail",
		aide: "Votre messagerie s’ouvrira avec le message prêt à envoyer.",
		objetParDefaut: "Message depuis le site"
	},
	erreur: {
		titre: "Page introuvable",
		texte: "Cette page n’existe pas, ou plus. Les films, eux, sont toujours là.",
		accueil: "Retour à l’accueil"
	}
}

const en: typeof fr = {
	site: {
		nom: "Studio Rv & Co",
		description:
			"Studio Rv & Co is an amateur film-making association: series, short films, a concert film and a live talk show, all free to watch.",
		allerAuContenu: "Skip to content",
		accueil: "Studio Rv & Co, home",
		navigation: "Main navigation",
		menu: "Menu",
		langue: "Site language",
		reseaux: "Social media",
		mentions: "Legal notice"
	},
	menu: { catalogue: "Catalogue", chronologie: "Timeline", association: "About us", contact: "Contact" },
	direct: { titre: "We are live!", voir: "Watch on Twitch", fermer: "Close the alert" },
	production: {
		regarderEpisode: "Watch episode 1",
		regarderFilm: "Watch the film",
		regarderConcert: "Watch the concert",
		derniereEmission: "Watch the latest show",
		bandeAnnonce: "Trailer",
		episodes: "Episodes",
		programme: "Concert set list",
		emissions: "All shows",
		images: "Stills",
		distinctions: "Awards",
		bonus: "Extras",
		fiche: "Credits",
		dateSortie: "Release date",
		date: "Date",
		aDecouvrir: "You may also like",
		toutLeCatalogue: "Full catalogue",
		nbEpisodes: n => `${n} episode${n > 1 ? "s" : ""}`,
		nbEmissions: n => `${n} show${n > 1 ? "s" : ""}`
	},
	lecture: {
		lire: titre => `Play video: ${titre}`,
		episodeSuivant: "Next episode",
		morceauSuivant: "Next song",
		titreSuivant: "Next title",
		voirFiche: "See details",
		listeEpisodes: "Episodes and trailer",
		listeFilm: "Film and extras",
		leFilm: "The film",
		concertEntier: "The full concert",
		aRegarder: "Watch next",
		voirYoutube: "Watch on YouTube",
		episode: n => `episode ${n}`,
		morceau: n => `song ${n} of the concert`,
		description: (video, production) => `${video}, ${production}: watch it online for free.`
	},
	accueil: {
		titre: "Studio Rv & Co, amateur films and series",
		enSavoirPlus: "Learn more",
		films: "Films and series",
		concertEmission: "Concert and talk show",
		enPreparation: "In the works",
		photoProjet: "Photo of the current project",
		suivreInstagram: "Follow our news on Instagram",
		tournages: "Pictures from our shoots",
		associationTitre: "A non-profit film studio",
		associationTexte:
			"Studio Rv & Co brings together fifteen film enthusiasts. Since 2019, the association has taken its projects from script to screen: series, short films, a concert film and a live talk show.",
		decouvrir: "Discover the association",
		altClap: "Clapperboard from Blazing Sun, episode 4",
		altHero: "Two men in suits sitting over a glass of wine",
		altDuel: "Lightsaber duel in a clearing",
		altReunion: "Family meeting in Blazing Sun",
		altConcert: "The band PolyBand in concert",
		altTelephone: "A police officer on the phone in En Sursis"
	},
	catalogue: {
		titre: "Catalogue",
		description: "Everything made by Studio Rv & Co: series, short films, a fan film, a concert film and a talk show, all free to watch.",
		filtrer: "Filter by format",
		tout: "All",
		series: "Series",
		courts: "Short films",
		live: "Concert and talk show",
		affichee: "production shown",
		affichees: "productions shown"
	},
	chronologie: {
		titre: "Timeline",
		texte: "All our productions, from 2019 to today.",
		frise: "Timeline, scrollable"
	},
	association: {
		titre: "About us",
		texte: "Studio Rv & Co is an amateur film-making association. Its fifteen members share one wish: to make films together, from the first idea to the final cut. People join for the love of cinema and stay for the friendship.",
		altHero: "Four members of the association during a shoot",
		activites: "What we do",
		chiffres: "In figures",
		premiere: "First production",
		nbMembres: "Members",
		projets: "Completed projects",
		vues: "YouTube views",
		abonnes: "YouTube subscribers",
		membres: "Members",
		membresTexte: "Depending on the project, everyone works in front of or behind the camera.",
		travailler: "Work with us",
		travaillerTexte: "A project, a recording or just a question: we would love to hear from you.",
		nousContacter: "Contact us"
	},
	contact: {
		titre: "Contact",
		texte: "A question about the association, a recording request, an idea for a film? Write to us.",
		altHero: "A team member at the microphone, smiling",
		email: "Email",
		envoyer: "Send a message",
		nom: "Name",
		objet: "Subject",
		message: "Message",
		preparer: "Prepare the email",
		aide: "Your email app will open with the message ready to send.",
		objetParDefaut: "Message from the website"
	},
	erreur: {
		titre: "Page not found",
		texte: "This page does not exist, or no longer does. The films are still here, though.",
		accueil: "Back to home"
	}
}

const TEXTES = { fr, en }
export type Textes = typeof fr

export const textes = (langue: Langue): Textes => TEXTES[langue]

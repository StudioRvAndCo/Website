/** Contenu de la page L'association et du bloc « En préparation » de l'accueil */
type Texte = { fr: string; en: string }

/** Projet en cours. Les textes entre crochets restent à compléter. */
export const PROJET: { titre: Texte; format: Texte; texte: Texte } = {
	titre: { fr: "[Titre du projet]", en: "[Project title]" },
	format: { fr: "[Format et période de sortie prévue]", en: "[Format and expected release period]" },
	texte: {
		fr: "[Une ou deux phrases sur l’histoire ou sur l’avancement du tournage.]",
		en: "[One or two sentences about the story or the progress of the shoot.]"
	}
}

export const ACTIVITES: { titre: Texte; texte: Texte }[] = [
	{
		titre: { fr: "Fiction", en: "Fiction" },
		texte: {
			fr: "Deux séries et trois courts-métrages, du polar au récit de survie, en passant par la comédie et le fan film.",
			en: "Two series and three short films, from crime drama to survival story, by way of comedy and a fan film."
		}
	},
	{
		titre: { fr: "Films de concours", en: "Competition films" },
		texte: {
			fr: "Une présentation de métier, sélection officielle du concours Je Filme le Métier qui me Plaît en 2021.",
			en: "A film about a profession, official selection of the French competition Je Filme le Métier qui me Plaît in 2021."
		}
	},
	{
		titre: { fr: "Captation", en: "Live recording" },
		texte: {
			fr: "L’enregistrement vidéo et sonore d’un concert complet, morceau par morceau.",
			en: "The video and sound recording of a full concert, song by song."
		}
	},
	{
		titre: { fr: "Direct", en: "Live streaming" },
		texte: {
			fr: "Une émission diffusée sur Twitch, avec dix-huit numéros entre 2021 et 2023.",
			en: "A talk show streamed on Twitch, with eighteen shows between 2021 and 2023."
		}
	}
]

/** Affichés tant que les chiffres du jour ne sont pas arrivés de /api/direct */
export const VUES_YOUTUBE = 60173

export const MEMBRES: { nom: string; role?: Texte; lien?: string }[] = [
	{ nom: "Amandine" },
	{ nom: "Baptiste" },
	{ nom: "Bastien", role: { fr: "Présentation des Chroniques", en: "Host of Les Chroniques" } },
	{ nom: "Corentin", role: { fr: "CoconutsX38", en: "CoconutsX38" }, lien: "https://youtube.com/@CoconutsX38" },
	{ nom: "Damian" },
	{ nom: "Florent", role: { fr: "Musique, DoTheFlo", en: "Music, DoTheFlo" }, lien: "https://linktr.ee/dotheflo" },
	{ nom: "Joshua" },
	{ nom: "Lucas" },
	{ nom: "Maël", role: { fr: "maelchiotti.dev", en: "maelchiotti.dev" }, lien: "https://maelchiotti.dev" },
	{ nom: "Mathis", role: { fr: "Site web, minarox.fr", en: "Website, minarox.fr" }, lien: "https://minarox.fr" },
	{ nom: "Maxence" },
	{ nom: "Maxime" },
	{ nom: "Quentin" },
	{ nom: "Thomas", role: { fr: "Costumes, L’Artilier", en: "Costumes, L’Artilier" }, lien: "https://youtube.com/@l_artilier" },
	{ nom: "Tiffany" }
]

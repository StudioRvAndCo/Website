/** Mentions légales. Les informations entre crochets restent à compléter ; {email} devient un lien. */
type Texte = { fr: string; en: string }

export const SECTIONS: { titre: Texte; paragraphes: Texte[] }[] = [
	{
		titre: { fr: "Éditeur du site", en: "Publisher" },
		paragraphes: [
			{
				fr: "Studio Rv & Co, association [à compléter : loi 1901, numéro RNA ou SIREN].",
				en: "Studio Rv & Co, a French non-profit association [to be completed: legal status, RNA or SIREN number]."
			},
			{ fr: "Siège social : [adresse à compléter].", en: "Registered office: [address to be completed]." },
			{
				fr: "Responsable de la publication : [nom à compléter].",
				en: "Publication director: [name to be completed]."
			},
			{ fr: "Contact : {email}", en: "Contact: {email}" }
		]
	},
	{
		titre: { fr: "Hébergement", en: "Hosting" },
		paragraphes: [
			{
				fr: "Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis. [Téléphone de l’hébergeur à compléter]",
				en: "Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, United States. [Hosting provider’s phone number to be completed]"
			}
		]
	},
	{
		titre: { fr: "Propriété intellectuelle", en: "Intellectual property" },
		paragraphes: [
			{
				fr: "Les films, images et textes de ce site appartiennent à Studio Rv & Co ou à leurs auteurs. Pour les réutiliser, écrivez-nous : {email}",
				en: "The films, pictures and texts on this website belong to Studio Rv & Co or to their authors. To reuse them, write to us: {email}"
			},
			{
				fr: "Star Wars : Une quête de justice est un film de fans, sans but lucratif et sans lien avec Lucasfilm ou Disney.",
				en: "Star Wars : Une quête de justice is a non-profit fan film, not affiliated with Lucasfilm or Disney."
			}
		]
	},
	{
		titre: { fr: "Données personnelles et cookies", en: "Personal data and cookies" },
		paragraphes: [
			{
				fr: "Le site ne crée pas de compte et n’affiche pas de publicité. Un seul cookie, « langue », retient pendant un an la langue que vous choisissez.",
				en: "This website has no user accounts and no advertising. A single cookie, “langue”, remembers the language you choose for one year."
			},
			{
				fr: "La fréquentation est mesurée avec Plausible, un outil sans cookie qui ne vous identifie pas.",
				en: "Traffic is measured with Plausible, a cookie-free tool that does not identify you."
			},
			{
				fr: "Les vidéos viennent de YouTube. Rien n’est chargé avant que vous lanciez la lecture ; YouTube peut ensuite recueillir des données selon ses propres règles.",
				en: "Videos are hosted by YouTube. Nothing is loaded until you press play; YouTube may then collect data under its own policy."
			},
			{
				fr: "Le formulaire de contact prépare un e-mail dans votre messagerie : le site n’enregistre pas son contenu.",
				en: "The contact form prepares an email in your own email app: the website does not store its content."
			}
		]
	}
]

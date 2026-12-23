export const EMAIL = "studio@rvandco.fr"

export const RESEAUX = [
	{ nom: "YouTube", url: "https://youtube.com/@studiorvandco" },
	{ nom: "Twitch", url: "https://twitch.tv/studiorvandco" },
	{ nom: "Instagram", url: "https://instagram.com/studiorvandco" },
	{ nom: "Facebook", url: "https://facebook.com/studiorvandco" },
	{ nom: "Bluesky", url: "https://bsky.app/profile/rvandco.fr" }
] as const

export const lienReseau = (nom: (typeof RESEAUX)[number]["nom"]) => RESEAUX.find(reseau => reseau.nom === nom)!.url

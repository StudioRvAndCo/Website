import { defineCollection, reference } from "astro:content"
import { glob } from "astro/loaders"
import { z } from "astro/zod"
import { insecables } from "./lib/format.ts"

/** Texte identique dans les deux langues, ou traduit : { fr: "…", en: "…" } */
const texte = z
	.union([z.string(), z.strictObject({ fr: z.string(), en: z.string() })])
	.transform(valeur => {
		const { fr, en } = typeof valeur === "string" ? { fr: valeur, en: valeur } : valeur
		return { fr: insecables(fr), en }
	})

const jour = z.iso.date()
const couleur = z.string().regex(/^#[0-9a-f]{6}$/i, "Couleur attendue au format #rrggbb")

const productions = defineCollection({
	loader: glob({
		base: "./src/content/productions",
		pattern: "*/index.yaml",
		generateId: ({ entry }) => entry.split("/")[0] ?? entry
	}),
	schema: ({ image }) =>
		z.strictObject({
			/** Position dans le catalogue */
			ordre: z.number().int().positive(),
			titre: texte,
			/** Série, Court-métrage, Émission… */
			format: texte,
			/** Filtre du catalogue */
			categorie: z.enum(["series", "courts", "live"]),
			/** Première diffusion, et dernière si la diffusion s'étale */
			debut: jour,
			fin: jour.optional(),
			/** Durée totale en minutes */
			minutes: z.number().int().positive().optional(),
			resume: texte,

			/** Ambiance de la fiche et des pages de lecture */
			couleurs: z.strictObject({
				/** Rouge, vert et bleu du halo : "214 92 38" */
				halo: z.string().regex(/^\d{1,3} \d{1,3} \d{1,3}$/),
				/** Dégradé du fond, de haut en bas */
				fond: z.tuple([couleur, couleur, couleur, couleur]),
				texte: couleur,
				accent: couleur,
				secondaire: couleur
			}),

			/** Vignette des listes ; "entiere" l'affiche sans la rogner */
			affiche: z.strictObject({
				image: image(),
				position: z.string().default("center"),
				entiere: z.boolean().default(false)
			}),
			/** Grande image en haut de la fiche */
			hero: z.strictObject({
				image: image(),
				alt: texte,
				position: z.string().default("center"),
				positionMobile: z.string().default("center")
			}),
			/** Titre dessiné, à la place du titre écrit */
			logo: image().optional(),
			/** Second bouton de la fiche, quand il n'y a pas de bande-annonce */
			lien: z.strictObject({ texte, url: z.url() }).optional(),

			/** Vidéos dans l'ordre de lecture : chacune a sa page */
			videos: z
				.array(
					z.strictObject({
						/** Fin de l'adresse de la page */
						id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
						/** Identifiant YouTube */
						youtube: z.string().regex(/^[\w-]{11}$/),
						type: z.enum(["film", "episode", "concert", "morceau", "emission", "bande-annonce", "teaser"]),
						numero: z.number().int().positive().optional(),
						titre: texte,
						artiste: z.string().optional(),
						/** Jour du direct, pour une émission */
						date: jour.optional(),
						/** Durée en secondes */
						duree: z.number().int().positive(),
						/** Mise en ligne sur YouTube, pour les moteurs de recherche */
						publiee: z.iso.datetime({ offset: true }),
						/** Sans image, la page reprend l'affiche */
						image: image().optional()
					})
				)
				.min(1)
				.refine(videos => new Set(videos.map(video => video.id)).size === videos.length, "Deux vidéos ont le même id"),

			images: z.array(z.strictObject({ image: image(), alt: texte })).default([]),
			distinctions: z.array(z.strictObject({ libelle: texte, valeur: texte })).default([]),
			/** Bonus sans vidéo. Sans image, "emplacement" décrit celle qui manque */
			bonus: z
				.array(
					z.strictObject({
						titre: texte,
						detail: texte.optional(),
						image: image().optional(),
						emplacement: texte.optional()
					})
				)
				.default([]),
			/** Fiche technique ; la date s'ajoute toute seule */
			fiche: z.array(z.strictObject({ libelle: texte, valeur: texte, lien: z.url().optional() })),
			/** Suggestions ; la première suit la fin de la lecture */
			aDecouvrir: z.array(reference("productions")).min(1)
		})
})

export const collections = { productions }

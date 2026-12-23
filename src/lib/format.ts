import type { Langue } from "./langue.ts"

const MOIS: Record<Langue, { longs: string[]; courts: string[] }> = {
	fr: {
		longs: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
		courts: ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]
	},
	en: {
		longs: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
		courts: ["Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."]
	}
}
const DU: Record<Langue, string> = { fr: "du\u00a0", en: "from\u00a0" }
const A: Record<Langue, string> = { fr: "au", en: "to" }

function decouper(jour: string) {
	const [annee = 0, mois = 1, date = 1] = jour.split("-").map(Number)
	return { annee, mois, date }
}

const moisDe = (jour: string, langue: Langue, court: boolean) =>
	MOIS[langue][court ? "courts" : "longs"][decouper(jour).mois - 1]

/** 15 février 2020, ou 15 févr. 2020 en version courte ; le jour et le mois restent sur la même ligne */
export function formaterDate(jour: string, langue: Langue, court = false): string {
	const { annee, date } = decouper(jour)
	return `${date}\u00a0${moisDe(jour, langue, court)} ${annee}`
}

/** du 2 au 30 mai 2025 ; du 23 nov. 2019 au 11 janv. 2020 ; en anglais, from 2 to 30 May 2025 */
export function formaterPeriode(debut: string, fin: string | undefined, langue: Langue): string {
	if (!fin || fin === debut) return formaterDate(debut, langue)
	const [a, b] = [decouper(debut), decouper(fin)]
	if (a.annee === b.annee && a.mois === b.mois) return `${DU[langue]}${a.date} ${A[langue]} ${formaterDate(fin, langue)}`
	return `${DU[langue]}${formaterDate(debut, langue, true)} ${A[langue]} ${formaterDate(fin, langue, true)}`
}

/** 2025 ; 2019-2020 */
export function formaterAnnees(debut: string, fin?: string): string {
	const [a, b] = [debut.slice(0, 4), (fin ?? debut).slice(0, 4)]
	return a === b ? a : `${a}-${b}`
}

const deuxChiffres = (n: number) => String(n).padStart(2, "0")

/** 49 min ; 1 h 23 */
export function formaterMinutes(minutes: number): string {
	return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${deuxChiffres(minutes % 60)}`
}

/** 24 s ; 7 min 12 ; 2 h 53 */
export function formaterDuree(secondes: number): string {
	if (secondes < 60) return `${secondes} s`
	if (secondes >= 3600) return formaterMinutes(Math.floor(secondes / 60))
	const reste = secondes % 60
	return `${Math.floor(secondes / 60)} min${reste ? ` ${deuxChiffres(reste)}` : ""}`
}

/** Arrondie à la minute au-delà de cinq minutes : 7 min, mais 2 min 25 */
export function formaterDureeCourte(secondes: number): string {
	return secondes < 300 || secondes >= 3600 ? formaterDuree(secondes) : `${Math.round(secondes / 60)} min`
}

/** 4:23, pour un morceau */
export const formaterChrono = (secondes: number) => `${Math.floor(secondes / 60)}:${deuxChiffres(secondes % 60)}`

/** PT7M12S, pour les moteurs de recherche */
export function dureeIso(secondes: number): string {
	const [h, m, s] = [Math.floor(secondes / 3600), Math.floor((secondes % 3600) / 60), secondes % 60]
	return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}${s ? `${s}S` : ""}`
}

/** Espaces insécables du français : pas de « ? » ou de « min » seul en début de ligne */
export function insecables(texte: string): string {
	return texte.replace(/ (?=[:;!?»])/g, "\u00a0").replace(/« /g, "«\u00a0").replace(/(\d) (?=(?:min|h|s|\d)\b)/g, "$1\u00a0")
}

export const formaterNombre = (nombre: number, langue: Langue) => new Intl.NumberFormat(langue).format(nombre)

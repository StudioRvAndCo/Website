import { describe, expect, it } from "vitest"
import {
	dureeIso,
	formaterAnnees,
	formaterChrono,
	formaterDate,
	formaterDuree,
	formaterDureeCourte,
	formaterMinutes,
	formaterNombre,
	formaterPeriode,
	insecables
} from "../../src/lib/format.ts"

/** Les espaces insécables sont comparées comme des espaces ordinaires */
const simple = (texte: string) => texte.replace(/[\u00a0\u202f]/g, " ")

describe("dates", () => {
	it("écrit une date dans les deux langues", () => {
		expect(simple(formaterDate("2020-02-15", "fr"))).toBe("15 février 2020")
		expect(simple(formaterDate("2020-02-15", "en"))).toBe("15 February 2020")
		expect(simple(formaterDate("2020-02-15", "fr", true))).toBe("15 févr. 2020")
	})

	it("garde le jour et le mois sur la même ligne", () => {
		expect(formaterDate("2020-02-05", "fr")).toBe("5\u00a0février 2020")
	})

	it.each([
		["2025-05-02", undefined, "2 mai 2025"],
		["2025-05-02", "2025-05-02", "2 mai 2025"],
		["2025-05-02", "2025-05-30", "du 2 au 30 mai 2025"],
		["2019-11-23", "2020-01-11", "du 23 nov. 2019 au 11 janv. 2020"],
		["2025-05-02", "2025-06-02", "du 2 mai 2025 au 2 juin 2025"]
	])("écrit la période du %s au %s", (debut, fin, attendu) => {
		expect(simple(formaterPeriode(debut, fin, "fr"))).toBe(attendu)
	})

	it("traduit une période", () => {
		expect(simple(formaterPeriode("2025-05-02", "2025-05-30", "en"))).toBe("from 2 to 30 May 2025")
	})

	it("réduit une période à ses années", () => {
		expect(formaterAnnees("2025-05-02", "2025-05-30")).toBe("2025")
		expect(formaterAnnees("2025-05-02")).toBe("2025")
		expect(formaterAnnees("2019-11-23", "2020-01-11")).toBe("2019-2020")
	})
})

describe("durées", () => {
	it.each([
		[24, "24 s"],
		[60, "1 min"],
		[432, "7 min 12"],
		[425, "7 min 05"],
		[3600, "1 h 00"],
		[10_380, "2 h 53"]
	])("écrit %i secondes", (secondes, attendu) => {
		expect(formaterDuree(secondes)).toBe(attendu)
	})

	it("arrondit à la minute au-delà de cinq minutes", () => {
		expect(formaterDureeCourte(145)).toBe("2 min 25")
		expect(formaterDureeCourte(432)).toBe("7 min")
		expect(formaterDureeCourte(638)).toBe("11 min")
	})

	it("écrit des minutes, un chrono et une durée ISO", () => {
		expect(formaterMinutes(49)).toBe("49 min")
		expect(formaterMinutes(83)).toBe("1 h 23")
		expect(formaterChrono(263)).toBe("4:23")
		expect(formaterChrono(304)).toBe("5:04")
		expect(dureeIso(432)).toBe("PT7M12S")
		expect(dureeIso(3600)).toBe("PT1H")
	})
})

describe("typographie", () => {
	it("pose les espaces insécables du français", () => {
		expect(insecables("Prêt ? « Oui » : 12 min")).toBe("Prêt\u00a0? «\u00a0Oui\u00a0»\u00a0: 12\u00a0min")
	})

	it("sépare les milliers selon la langue", () => {
		expect(simple(formaterNombre(60173, "fr"))).toBe("60 173")
		expect(formaterNombre(60173, "en")).toBe("60,173")
	})
})

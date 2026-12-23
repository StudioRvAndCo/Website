import { LANGUES, type Langue } from "./langue.ts"

/** Chaque page existe en français (/catalogue/) et en anglais (/en/catalogue/) : voir src/lib/langue.ts */
export const cheminsLangues = () =>
	LANGUES.map(langue => ({ params: { langue: langue === "fr" ? undefined : langue }, props: { langue } }))

export const pourChaqueLangue = <T, P extends Record<string, string>>(elements: T[], versChemin: (element: T) => P) =>
	cheminsLangues().flatMap(({ params, props }) =>
		elements.map(element => ({
			params: { ...params, ...versChemin(element) },
			props: { ...props, element }
		}))
	)

export interface PropsLangue {
	langue: Langue
}

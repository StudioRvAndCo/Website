import { defineConfig } from "vitest/config"

/** Vérifie le site généré dans dist : à lancer après `pnpm build` */
export default defineConfig({
	test: { include: ["test/site/**/*.test.ts"] }
})

import { defineConfig } from "vitest/config"

/** Vérifie le site généré dans dist et le serveur de développement : à lancer après `pnpm build` */
export default defineConfig({
	test: { include: ["test/site/**/*.test.ts"] }
})

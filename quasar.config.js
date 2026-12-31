// Цитадели на вятъра - Quasar config
import { defineConfig } from "#q-app/wrappers";

// STANDALONE=1 npx quasar build → самостоятелна версия: без връзка с хъба, от корена на сайта
// (за отделен домейн). Без променливата билдът е за gamebookhub.com/citadelsofthewind/.
const STANDALONE = !!process.env.STANDALONE;

export default defineConfig((/* ctx */) => {
    return {
        boot: [...(STANDALONE ? [] : ["gbh"]), "fonts", "icons", "i18n", "audio"],
        css: ["icons.scss", "app.scss"],
        // иконките са изрязани до ползваните (src/css/icons.scss, npm run icons)
        extras: [],

        build: {
          // <gbh-hub-link> е custom element от gamebookhub.com/embed/hub-link.js
          viteVuePluginOptions: {
            template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('gbh-') } }
          },
            target: {
                browser: ["es2022", "firefox115", "chrome115", "safari15"],
                node: "node20",
            },
            vueRouterMode: "hash",
            publicPath: STANDALONE ? "./" : "/citadelsofthewind/",
            // Three.js е голям - разделяме го в отделен chunk
            extendViteConf(viteConf) {
                viteConf.build = viteConf.build || {};
                viteConf.build.chunkSizeWarningLimit = 1400;
                viteConf.build.rollupOptions =
                    viteConf.build.rollupOptions || {};
                viteConf.build.rollupOptions.output = {
                    ...(viteConf.build.rollupOptions.output || {}),
                    manualChunks(id) {
                        if (id.includes("node_modules/three")) return "three";
                        if (id.includes("node_modules/gsap")) return "gsap";
                    },
                };
            },
        },

        devServer: {
            open: false,
        },

        framework: {
            lang: "bg",
            iconSet: "material-symbols-rounded",
            config: {
                dark: true,
                brand: {
                    primary: "#e3b55a",
                    secondary: "#5fd4d0",
                    accent: "#c86bff",
                    dark: "#0a0d16",
                    "dark-page": "#05070c",
                    positive: "#7fe0a6",
                    negative: "#ff6b6b",
                    info: "#7cc4ff",
                    warning: "#ffcf6b",
                },
            },
            plugins: ["Dialog", "Notify", "LocalStorage"],
        },

        animations: [],
    };
});

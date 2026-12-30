// Цитадели на вятъра - Quasar config
import { defineConfig } from "#q-app/wrappers";

export default defineConfig((/* ctx */) => {
    return {
        boot: ["gbh", "fonts", "icons", "i18n", "audio"],
        css: ["app.scss"],
        extras: ["material-symbols-rounded"],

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
            publicPath: "/citadelsofthewind/",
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

import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import svgLoader from "vite-svg-loader";
import simpleHtmlPlugin from "vite-plugin-simple-html";
import svgo from "postcss-svgo";
import cssnano from "cssnano";
import advanced from "cssnano/presets/advanced";

export default defineConfig({
    base: "./",
    plugins: [
        vue({
            template: {
                compilerOptions: {
                    isCustomElement: tag => tag.includes('-')
                }
            }
        }),
        svgLoader(),
        simpleHtmlPlugin({
            minify: {
                minifyJs: true,
                sortSpaceSeparatedAttributeValues: true,
                sortAttributes: true,
                tagOmission: false
            }
        })
    ],
    css: {
        postcss: {
            plugins: [
                svgo(),
                cssnano({
                    preset: advanced,
                    options: {
                        discardUnused: { fontFace: false }
                    }
                })
            ]
        }
    },
    dev: {
        sourcemap: true
    },
    build: {
        outDir: "dist",
        sourcemap: true,
        rolldownOptions: {
            checks: {
                pluginTimings: false,
            },
            output: {
                assetFileNames: chunkInfo =>
                    chunkInfo.names.includes("index.css")
                        ? "assets/[name]-[hash].[ext]"
                        : "assets/css/[name]-[hash].[ext]",
                chunkFileNames: "assets/js/[name]-[hash].js",
                codeSplitting: {
                    groups: [{
                        name: "runtime-core",
                        test: /\/@vue\/runtime-core\/|plugin-vue:/
                    }, {
                        name: "webmcp-polyfill",
                        test: "@w3c/webmcp-polyfill"
                    }]
                }
            }
        }
    }
});
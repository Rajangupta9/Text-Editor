import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        {
            name: 'treat-js-files-as-jsx',
            async transform(code, id) {
                if (!id.match(/src\/.*\.js$/)) return null
                return transformWithEsbuild(code, id, {
                    loader: 'jsx',
                    jsx: 'automatic',
                })
            },
        },
        react()
    ],
    optimizeDeps: {
        include: [
            'react',
            'react-dom',
            '@mui/material',
            '@emotion/react',
            '@emotion/styled',
        ],
        esbuildOptions: {
            loader: {
                '.js': 'jsx',
            },
        },
        force: true
    },
    resolve: {
        extensions: ['.js', '.jsx'],
    },
    build: {
        minify: 'esbuild', // Use esbuild for fast minification
        sourcemap: false, // Remove source maps
        rollupOptions: {
            output: {
                inlineDynamicImports: true,
                manualChunks: undefined,
                entryFileNames: 'bundle.js',
            },
        },
    }
});

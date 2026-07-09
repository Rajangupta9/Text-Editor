import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import babel from '@rollup/plugin-babel';
import terser from '@rollup/plugin-terser';
import replace from '@rollup/plugin-replace';
import postcss from 'rollup-plugin-postcss';
import json from '@rollup/plugin-json';

const input = 'src/index.js';

const external = id =>
    [
        'react',
        'react-dom',
        '@mui/material',
        '@mui/icons-material',
        '@emotion/react',
        '@emotion/styled',
    ].some(pkg => id === pkg || id.startsWith(pkg + '/'));

export default {
    input,
    output: {
        dir: 'dist',
        format: 'esm',
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        manualChunks(id) {
            if (id.includes('node_modules')) {
                if (id.includes('@mui')) return 'mui';
                if (id.includes('react')) return 'react';
                if (id.includes('prosemirror')) return 'prosemirror'
                if (id.includes('d3')) return 'd3';
                return 'vendor';
            }
        },
    },

    plugins: [
        json(),
        resolve(),
        commonjs({
            include: /node_modules/,
        }),
        postcss({
            inject: true,
            minimize: true,
        }),
        babel({
            babelHelpers: 'bundled',
            include: ['src/**/*'],
            exclude: 'node_modules/**',
            presets: [
                '@babel/preset-env',
                ['@babel/preset-react', { runtime: 'automatic' }],
            ],
        }),
        replace({
            'use client': '',
            'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'production'),
            preventAssignment: true,
        }),
        terser(),
    ],
    external
};

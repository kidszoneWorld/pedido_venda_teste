const fs = require('fs');
const path = require('path');

const raizProjeto =
    path.resolve(__dirname, '..');

const arquivos = [
    [
        'node_modules/jquery/dist/jquery.min.js',
        'public/dashboard-vendor/jquery.min.js'
    ],
    [
        'node_modules/knockout/build/output/knockout-latest.js',
        'public/dashboard-vendor/knockout-latest.js'
    ],
    [
        'node_modules/ace-builds/src-min-noconflict/ace.js',
        'public/dashboard-vendor/ace.js'
    ],
    [
        'node_modules/ace-builds/src-min-noconflict/ext-language_tools.js',
        'public/dashboard-vendor/ext-language_tools.js'
    ],
    [
        'node_modules/ace-builds/src-min-noconflict/theme-dreamweaver.js',
        'public/dashboard-vendor/theme-dreamweaver.js'
    ],
    [
        'node_modules/ace-builds/src-min-noconflict/theme-ambiance.js',
        'public/dashboard-vendor/theme-ambiance.js'
    ],
    [
        'node_modules/devextreme-dist/js/dx.all.js',
        'public/dashboard-vendor/dx.all.js'
    ],
    [
        'node_modules/devextreme-dist/css/dx.light.css',
        'public/dashboard-vendor/dx.light.css'
    ],
    [
        'node_modules/@devexpress/analytics-core/dist/js/dx-analytics-core.min.js',
        'public/dashboard-vendor/dx-analytics-core.min.js'
    ],
    [
        'node_modules/@devexpress/analytics-core/dist/js/dx-querybuilder.min.js',
        'public/dashboard-vendor/dx-querybuilder.min.js'
    ],
    [
        'node_modules/@devexpress/analytics-core/dist/css/dx-analytics.common.css',
        'public/dashboard-vendor/dx-analytics.common.css'
    ],
    [
        'node_modules/@devexpress/analytics-core/dist/css/dx-analytics.light.css',
        'public/dashboard-vendor/dx-analytics.light.css'
    ],
    [
        'node_modules/@devexpress/analytics-core/dist/css/dx-querybuilder.css',
        'public/dashboard-vendor/dx-querybuilder.css'
    ],
    [
        'node_modules/devexpress-dashboard/dist/js/dx-dashboard.min.js',
        'public/dashboard-vendor/dx-dashboard.min.js'
    ],
    [
        'node_modules/devexpress-dashboard/dist/css/dx-dashboard.light.min.css',
        'public/dashboard-vendor/dx-dashboard.light.min.css'
    ]
];

for (const [origemRelativa, destinoRelativo] of arquivos) {
    const origem =
        path.join(raizProjeto, origemRelativa);

    const destino =
        path.join(raizProjeto, destinoRelativo);

    if (!fs.existsSync(origem)) {
        throw new Error(
            `Arquivo de origem não encontrado: ${origem}`
        );
    }

    fs.mkdirSync(
        path.dirname(destino),
        {
            recursive: true
        }
    );

    fs.copyFileSync(
        origem,
        destino
    );

    console.log(
        `Copiado: ${destinoRelativo}`
    );
}

console.log(
    'Bibliotecas do dashboard copiadas com sucesso.'
);
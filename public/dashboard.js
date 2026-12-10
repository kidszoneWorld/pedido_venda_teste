let dashboardControl = null;

function obterElemento(id) {
    return document.getElementById(id);
}

function mostrarMensagem(
    mensagem,
    tipo = ''
) {
    const elemento =
        obterElemento(
            'mensagemDashboard'
        );

    if (!elemento) {
        return;
    }

    elemento.textContent =
        mensagem;

    elemento.className =
        `mensagem-dashboard ${tipo}`;
}

function criarDashboardControl() {
    if (
        !window.DASHBOARD_API_URL
    ) {
        throw new Error(
            'DASHBOARD_API_URL não configurada.'
        );
    }

    const container =
        document.getElementById(
            'dashboardControl'
        );

    dashboardControl =
        new window.DevExpress
            .Dashboard
            .DashboardControl(
                container,
                {
                    endpoint:
                        window.DASHBOARD_API_URL,

                    workingMode:
                        'ViewerOnly',

                    initialDashboardId:
                        ''
                }
            );

    dashboardControl.render();
}

function criarTextoOpcao(
    dashboard
) {
    const mnemonico =
        String(
            dashboard?.mnemonico ||
            'Sem mnemônico'
        ).trim();

    const descricao =
        String(
            dashboard?.descricao ||
            'Sem descrição'
        ).trim();

    return `${mnemonico} - ${descricao}`;
}

async function listarDashboards() {
    const campoDashboard =
        obterElemento(
            'dashboardId'
        );

    const botaoCarregar =
        obterElemento(
            'carregarDashboard'
        );

    if (
        !campoDashboard ||
        !botaoCarregar
    ) {
        return;
    }

    campoDashboard.disabled =
        true;

    botaoCarregar.disabled =
        true;

    campoDashboard.innerHTML =
        '';

    const opcaoCarregando =
        document.createElement(
            'option'
        );

    opcaoCarregando.value =
        '';

    opcaoCarregando.textContent =
        'Carregando dashboards...';

    campoDashboard.appendChild(
        opcaoCarregando
    );

    mostrarMensagem(
        'Carregando lista de dashboards...',
        'carregando'
    );

    try {
        const response = await fetch(
            '/api/dashboards',
            {
                method: 'GET',
                credentials:
                    'same-origin',

                cache:
                    'no-store',

                headers: {
                    Accept:
                        'application/json'
                }
            }
        );

        const textoResposta =
            await response.text();

        let resultado;

        try {
            resultado =
                textoResposta
                    ? JSON.parse(
                        textoResposta
                    )
                    : {};
        } catch (error) {
            throw new Error(
                'O servidor retornou uma lista inválida.'
            );
        }

        if (!response.ok) {
            throw new Error(
                resultado?.mensagem ||
                `Erro HTTP ${response.status}`
            );
        }

        const dashboards =
            Array.isArray(
                resultado?.dados
            )
                ? resultado.dados
                : [];

        campoDashboard.innerHTML =
            '';

        const opcaoInicial =
            document.createElement(
                'option'
            );

        opcaoInicial.value =
            '';

        opcaoInicial.textContent =
            dashboards.length > 0
                ? 'Selecione um dashboard'
                : 'Nenhum dashboard disponível';

        campoDashboard.appendChild(
            opcaoInicial
        );

        for (
            const dashboard of dashboards
        ) {
            const opcao =
                document.createElement(
                    'option'
                );

            opcao.value =
                String(
                    dashboard.id
                );

            opcao.textContent =
                criarTextoOpcao(
                    dashboard
                );

            campoDashboard.appendChild(
                opcao
            );
        }

        campoDashboard.disabled =
            dashboards.length === 0;

        botaoCarregar.disabled =
            true;

        mostrarMensagem(
            dashboards.length > 0
                ? `${dashboards.length} dashboards disponíveis.`
                : 'Nenhum dashboard foi encontrado.',
            dashboards.length > 0
                ? 'sucesso'
                : 'erro'
        );
    } catch (error) {
        console.error(
            'Erro ao listar dashboards:',
            error
        );

        campoDashboard.innerHTML =
            '';

        const opcaoErro =
            document.createElement(
                'option'
            );

        opcaoErro.value =
            '';

        opcaoErro.textContent =
            'Erro ao carregar dashboards';

        campoDashboard.appendChild(
            opcaoErro
        );

        mostrarMensagem(
            error.message ||
            'Não foi possível listar os dashboards.',
            'erro'
        );
    }
}

async function carregarDashboard() {
    const id = String(
        obterElemento(
            'dashboardId'
        )?.value || ''
    ).trim();

    if (!id) {
        mostrarMensagem(
            'Selecione um dashboard.',
            'erro'
        );

        return;
    }

    if (!dashboardControl) {
        mostrarMensagem(
            'O controle do dashboard não foi inicializado.',
            'erro'
        );

        return;
    }

    mostrarMensagem(
        'Carregando dashboard...',
        'carregando'
    );

    try {
        await dashboardControl.loadDashboard(
            id
        );

        setTimeout(
            () => {
                window.dispatchEvent(
                    new Event(
                        'resize'
                    )
                );
            },
            300
        );

        mostrarMensagem(
            '',
            ''
        );
    } catch (error) {
        console.error(
            'Erro ao carregar dashboard:',
            error
        );

        mostrarMensagem(
            error.message ||
            'Não foi possível carregar o dashboard.',
            'erro'
        );
    }
}

document.addEventListener(
    'DOMContentLoaded',
    async () => {
        try {
            criarDashboardControl();

            const campoDashboard =
                obterElemento(
                    'dashboardId'
                );

            const botaoCarregar =
                obterElemento(
                    'carregarDashboard'
                );

            campoDashboard
                ?.addEventListener(
                    'change',
                    () => {
                        botaoCarregar.disabled =
                            !campoDashboard.value;
                    }
                );

            botaoCarregar
                ?.addEventListener(
                    'click',
                    carregarDashboard
                );

            await listarDashboards();
        } catch (error) {
            console.error(
                'Erro ao iniciar dashboard:',
                error
            );

            mostrarMensagem(
                error.message ||
                'Não foi possível iniciar a página.',
                'erro'
            );
        }
    }
);
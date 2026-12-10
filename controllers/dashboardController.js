const ngLink =
    process.env.NG_LINK;

const usuarioDbCorp =
    process.env.USUARIO_DBCORP;

const senhaDbCorp =
    process.env.SENHA_DBCORP;

let authToken = null;
let tokenExpirationTime = null;

let autenticacaoEmAndamento = null;

const cacheDashboards =
    new Map();

const CACHE_DASHBOARD_MS =
    5 * 60 * 1000;

const CACHE_LISTA_MS =
    5 * 60 * 1000;

let cacheListaDashboards = {
    expiracao: 0,
    dados: null
};

async function authenticate() {
    try {
        if (
            !ngLink ||
            !usuarioDbCorp ||
            !senhaDbCorp
        ) {
            throw new Error(
                'As configurações NG_LINK, USUARIO_DBCORP e SENHA_DBCORP são obrigatórias.'
            );
        }

        const response =
            await fetchComRetry(
                `${ngLink}/identidade-service/autenticar`,
                {
                    method: 'POST',

                    headers: {
                        'Content-Type':
                            'application/json',

                        Accept:
                            'application/json',

                        Origin:
                            'https://kidszone-ng.dbcorp.com.br'
                    },

                    body:
                        JSON.stringify({
                            usuario:
                                usuarioDbCorp,

                            senha:
                                senhaDbCorp,

                            origin:
                                'kidszone-ng'
                        })
                },
                {
                    maxTentativas: 4,
                    timeoutMs: 120000
                }
            );

        const textoResposta =
            await response.text();

        if (!response.ok) {
            throw new Error(
                `Erro na autenticação. Status ${response.status}. ` +
                textoResposta
            );
        }

        let data;

        try {
            data =
                textoResposta
                    ? JSON.parse(
                        textoResposta
                    )
                    : {};
        } catch (error) {
            throw new Error(
                'A autenticação retornou uma resposta inválida.'
            );
        }

        authToken =
            data.tokenAcesso;

        if (!authToken) {
            throw new Error(
                'A autenticação não retornou tokenAcesso.'
            );
        }

        tokenExpirationTime =
            Date.now() +
            2 * 60 * 60 * 1000;

        return authToken;
    } catch (error) {
        authToken =
            null;

        tokenExpirationTime =
            null;

        console.error(
            'Erro ao autenticar dashboard:',
            error
        );

        throw error;
    }
}

async function checkToken() {
    const tokenValido =
        authToken &&
        tokenExpirationTime &&
        Date.now() <
            tokenExpirationTime -
            60 * 1000;

    if (tokenValido) {
        return authToken;
    }

    if (!autenticacaoEmAndamento) {
        autenticacaoEmAndamento =
            authenticate()
                .finally(() => {
                    autenticacaoEmAndamento =
                        null;
                });
    }

    await autenticacaoEmAndamento;

    return authToken;
}

function esperar(tempo) {
    return new Promise((resolve) => {
        setTimeout(resolve, tempo);
    });
}

function erroTransitorio(error) {
    const codigo =
        error?.cause?.code ||
        error?.code ||
        '';

    return (
        codigo === 'ECONNRESET' ||
        codigo === 'ETIMEDOUT' ||
        codigo === 'ECONNREFUSED' ||
        codigo === 'EPIPE' ||
        error?.name === 'AbortError' ||
        error?.message === 'terminated' ||
        error?.message === 'fetch failed'
    );
}

async function fetchComRetry(
    url,
    options = {},
    configuracao = {}
) {
    const maxTentativas =
        configuracao.maxTentativas || 4;

    const timeoutMs =
        configuracao.timeoutMs || 120000;

    let ultimoErro = null;

    for (
        let tentativa = 1;
        tentativa <= maxTentativas;
        tentativa += 1
    ) {
        const controller =
            new AbortController();

        const timeout =
            setTimeout(
                () => {
                    controller.abort();
                },
                timeoutMs
            );

        try {
            const response =
                await fetch(
                    url,
                    {
                        ...options,
                        signal:
                            controller.signal
                    }
                );

            /*
             * Erros temporários do servidor podem
             * ser repetidos automaticamente.
             */
            if (
                [
                    408,
                    425,
                    429,
                    500,
                    502,
                    503,
                    504
                ].includes(
                    response.status
                ) &&
                tentativa < maxTentativas
            ) {
                /*
                 * Consome ou cancela o corpo antes
                 * de repetir a chamada.
                 */
                await response
                    .arrayBuffer()
                    .catch(() => {});

                const espera =
                    tentativa * 1500;

                console.warn(
                    `Resposta ${response.status} em ${url}. ` +
                    `Nova tentativa em ${espera} ms.`
                );

                await esperar(
                    espera
                );

                continue;
            }

            return response;
        } catch (error) {
            ultimoErro =
                error;

            if (
                !erroTransitorio(error) ||
                tentativa >= maxTentativas
            ) {
                throw error;
            }

            const espera =
                tentativa * 1500;

            console.warn(
                `Erro transitório na tentativa ${tentativa} de ${maxTentativas}:`,
                error?.cause?.code ||
                error.message
            );

            await esperar(
                espera
            );
        } finally {
            clearTimeout(
                timeout
            );
        }
    }

    throw ultimoErro ||
        new Error(
            'Não foi possível concluir a requisição.'
        );
}

async function buscarDashboardPorId(id) {
    const dashboardId =
        String(id || '').trim();

    if (!dashboardId) {
        throw new Error(
            'ID do dashboard não informado.'
        );
    }

    await checkToken();

    const response = await fetch(
        `${ngLink}/configuracoes-service/dashboard/${encodeURIComponent(dashboardId)}`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${authToken}`,
                Accept: 'application/json',
                Origin: 'https://kidszone-ng.dbcorp.com.br'
            }
        }
    );

    const textoResposta =
        await response.text();

    if (!response.ok) {
        const error = new Error(
            textoResposta ||
            `Erro HTTP ${response.status} ao consultar o dashboard.`
        );

        error.status =
            response.status;

        throw error;
    }

    try {
        return textoResposta
            ? JSON.parse(textoResposta)
            : {};
    } catch (error) {
        throw new Error(
            'A API NG retornou um dashboard inválido.'
        );
    }
}

async function listarDashboards(
    req,
    res
) {
    try {
        if (
            cacheListaDashboards.dados &&
            cacheListaDashboards.expiracao >
                Date.now()
        ) {
            return res.status(200).json(
                cacheListaDashboards.dados
            );
        }

        await checkToken();

        const tamanhoPagina = 15;
        let paginaAtual = 1;
        let totalPaginas = 1;

        const dashboards = [];

        do {
            const parametros =
                new URLSearchParams({
                    PageNumber:
                        String(paginaAtual),

                    PageSize:
                        String(tamanhoPagina)
                });

            const response =
                await fetchComRetry(
                    `${ngLink}/configuracoes-service/dashboard?${parametros.toString()}`,
                    {
                        method: 'GET',

                        headers: {
                            Authorization:
                                `Bearer ${authToken}`,

                            Accept:
                                'application/json',

                            Origin:
                                'https://kidszone-ng.dbcorp.com.br'
                        }
                    },
                    {
                        maxTentativas: 4,
                        timeoutMs: 180000
                    }
                );

            const textoResposta =
                await response.text();

            /*
             * Um 404 depois da primeira página indica
             * que não existem mais páginas.
             */
            if (
                response.status === 404 &&
                paginaAtual > 1
            ) {
                break;
            }

            if (!response.ok) {
                throw new Error(
                    textoResposta ||
                    `Erro HTTP ${response.status} ao listar dashboards.`
                );
            }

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
                    'A API NG retornou uma lista de dashboards inválida.'
                );
            }

            if (
                cacheListaDashboards.dados &&
                cacheListaDashboards.expiracao >
                    Date.now()
            ) {
                return res.status(200).json(
                    cacheListaDashboards.dados
                );
            }

            const registros =
                Array.isArray(resultado)
                    ? resultado
                    : Array.isArray(
                        resultado.dados
                    )
                        ? resultado.dados
                        : Array.isArray(
                            resultado.items
                        )
                            ? resultado.items
                            : Array.isArray(
                                resultado.resultados
                            )
                                ? resultado.resultados
                                : [];

            for (
                const registro of registros
            ) {
                const dashboardId =
                    String(
                        registro?.id || ''
                    ).trim();

                const mnemonico =
                    String(
                        registro
                            ?.formulario
                            ?.mnemonico ||
                        ''
                    ).trim();

                const descricao =
                    String(
                        registro
                            ?.formulario
                            ?.descricao ||
                        registro
                            ?.formulario
                            ?.nome ||
                        ''
                    ).trim();

                const disponivel =
                    registro
                        ?.formulario
                        ?.disponivel;

                const disponivelNg =
                    registro
                        ?.formulario
                        ?.disponivelNG;

                if (!dashboardId) {
                    continue;
                }

                /*
                 * Mantém os registros quando as propriedades
                 * não existirem, mas exclui os explicitamente
                 * indisponíveis.
                 */
                if (
                    disponivel === false ||
                    disponivelNg === false
                ) {
                    continue;
                }

                dashboards.push({
                    id:
                        dashboardId,

                    mnemonico:
                        mnemonico ||
                        'Sem mnemônico',

                    descricao:
                        descricao ||
                        'Sem descrição'
                });
            }

            const paginasResposta =
                Number(
                    resultado?.paginas
                );

            totalPaginas =
                Number.isInteger(
                    paginasResposta
                ) &&
                paginasResposta > 0
                    ? paginasResposta
                    : paginaAtual;

            paginaAtual += 1;
        } while (
            paginaAtual <= totalPaginas
        );

        const dashboardsUnicos =
            Array.from(
                new Map(
                    dashboards.map(
                        dashboard => {
                            return [
                                dashboard.id
                                    .toLowerCase(),

                                dashboard
                            ];
                        }
                    )
                ).values()
            );

        dashboardsUnicos.sort(
            (dashboardA, dashboardB) => {
                return dashboardA.mnemonico
                    .localeCompare(
                        dashboardB.mnemonico,
                        'pt-BR',
                        {
                            numeric: true,
                            sensitivity: 'base'
                        }
                    );
            }
        );

        const resultadoFinal = {
            dados:
                dashboardsUnicos,

            total:
                dashboardsUnicos.length
        };

        cacheListaDashboards = {
            dados:
                resultadoFinal,

            expiracao:
                Date.now() +
                CACHE_LISTA_MS
        };

        return res.status(200).json(
            resultadoFinal
        );
    } catch (error) {
        console.error(
            'Erro ao listar dashboards:',
            error
        );

        return res.status(500).json({
            mensagem:
                error.message ||
                'Não foi possível listar os dashboards.'
        });
    }
}

async function obterDashboardInterno(
    req,
    res
) {
    try {
        const dashboardId =
            String(
                req.params.id || ''
            ).trim();

        if (!dashboardId) {
            return res.status(400).json({
                mensagem:
                    'ID do dashboard não informado.'
            });
        }

        const chaveCache =
            dashboardId.toLowerCase();

        const cache =
            cacheDashboards.get(
                chaveCache
            );

        if (
            cache &&
            cache.expiracao >
                Date.now()
        ) {
            console.log(
                `Dashboard retornado do cache: ${dashboardId}`
            );

            return res.status(200).json(
                cache.dados
            );
        }

        await checkToken();

        const endereco =
            `${ngLink}/configuracoes-service/dashboard/` +
            encodeURIComponent(
                dashboardId
            );

        let response =
            await fetchComRetry(
                endereco,
                {
                    method: 'GET',
                    headers: {
                        Authorization:
                            `Bearer ${authToken}`,

                        Accept:
                            'application/json',

                        Origin:
                            'https://kidszone-ng.dbcorp.com.br'
                    }
                },
                {
                    maxTentativas: 4,
                    timeoutMs: 180000
                }
            );

        /*
         * Se o token tiver expirado antes do prazo
         * estimado, autentica novamente uma vez.
         */
        if (
            response.status === 401 ||
            response.status === 403
        ) {
            authToken =
                null;

            tokenExpirationTime =
                null;

            await checkToken();

            response =
                await fetchComRetry(
                    endereco,
                    {
                        method: 'GET',
                        headers: {
                            Authorization:
                                `Bearer ${authToken}`,

                            Accept:
                                'application/json',

                            Origin:
                                'https://kidszone-ng.dbcorp.com.br'
                        }
                    },
                    {
                        maxTentativas: 3,
                        timeoutMs: 180000
                    }
                );
        }

        const textoResposta =
            await response.text();

        if (!response.ok) {
            return res
                .status(response.status)
                .json({
                    mensagem:
                        textoResposta ||
                        'A API NG não retornou o dashboard.'
                });
        }

        let dados;

        try {
            dados =
                JSON.parse(
                    textoResposta
                );
        } catch (error) {
            return res.status(502).json({
                mensagem:
                    'A API NG retornou JSON inválido.'
            });
        }

        cacheDashboards.set(
            chaveCache,
            {
                dados,
                expiracao:
                    Date.now() +
                    CACHE_DASHBOARD_MS
            }
        );

        return res.status(200).json(
            dados
        );
    } catch (error) {
        const codigo =
            error?.cause?.code ||
            error?.code ||
            '';

        console.error(
            'Erro ao buscar dashboard interno:',
            {
                mensagem:
                    error.message,

                codigo,

                causa:
                    error?.cause
                        ?.message
            }
        );

        const erroTemporario =
            erroTransitorio(
                error
            );

        return res
            .status(
                erroTemporario
                    ? 503
                    : 500
            )
            .json({
                mensagem:
                    erroTemporario
                        ? 'A API de dashboards encerrou temporariamente a conexão. Tente novamente.'
                        : error.message ||
                            'Erro ao buscar dashboard.',

                codigo:
                    codigo || undefined
            });
    }
}

module.exports = {
    obterDashboardInterno,
    listarDashboards
};
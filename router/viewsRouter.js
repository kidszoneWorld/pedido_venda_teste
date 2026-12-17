const express = require('express');
const path = require('path');
const pdfController = require('../controllers/pdfController');
const orderController = require('../controllers/orderController'); // Importa o controlador
const invoicesController = require('../controllers/invoicesControllers');
const { authMiddleware, authenticateUser, dashboardInternalMiddleware } = require('../middleware/authMiddleware');
const inputOrdersController = require('../controllers/inputOrdersControllers');
const eficienciaController = require('../controllers/eficienciaController'); 
const dashboardController =require('../controllers/dashboardDistribuidorController');
const fernandoController = require('../controllers/fernandoController');
const clientController = require('../controllers/clientController');
const devController = require('../controllers/devController');
const rebController = require('../controllers/rebController');
const clientePdfController = require('../controllers/clientePdfController');
const pdfInvestComercialController = require('../controllers/pdf_invest_comercialController');
const pdfInvestPromotorController = require('../controllers/pdf_invest_promotorController');
const productController = require('../controllers/productController');
const distribuidorController = require('../controllers/distribuidorController');
const contatoController = require('../controllers/contatoDistribuidorController');
const router = express.Router();
const itemController = require('../controllers/itemController');
const estoqueDistribuidorController = require('../controllers/estoqueDistribuidorController');
const investimentoDistribuidorController = require('../controllers/investimentoDistribuidorController');
const positivacaoDistribuidorController = require('../controllers/positivacaoDistribuidorController')
const redesDistribuidorController = require('../controllers/redesDistribuidorController');
const displayDistribuidorController = require('../controllers/displayDistribuidorController');
const sellOutDistribuidorController = require('../controllers/sellOutDistribuidorController');
const sellInDistribuidorController = require('../controllers/sellInDistribuidorController');
const investPanelController = require('../controllers/investPanelController');
const estoqueController = require('../controllers/estoqueController');
const dashboardDBCorpController = require('../controllers/dashboardController');



// Rota para a página inicial
router.get('/', authMiddleware, (req, res) => {
    console.log('Rota / acessada');
    res.render(path.resolve(__dirname, '..', 'views', 'index.ejs'));
});

// Rota para a página de login
// router.get('/loginDesativado', (req, res) => {
//     res.render(path.resolve(__dirname, '..', 'views', 'login.ejs'));
// });

// Rota para a página de login
router.get('/login', (req, res) => {
    res.render(path.resolve(__dirname, '..', 'views', 'login2.ejs'));
});

// Rota para a página de devolução
router.get('/devolucao',authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'devolucao.ejs'));
});

//Rota página de estoque
router.get('/estoque',authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'estoque.ejs'));
});

router.get('/rebaixa',authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'rebaixa.ejs'));
});

// Rota para a página de administração
router.get('/admin', (req, res) => {
    res.render(path.resolve(__dirname, '..', 'views', 'admin.ejs'));
});

// Rota para a página de pedidos comerciais (comercial.ejs)
router.get('/comercial', authMiddleware,(req, res) => {
    res.render(path.resolve(__dirname, '..', 'views', 'comercial.ejs'));
});

// Rota para a página de detalhes do pedido (detalhes.ejs)
router.get('/detalhes',authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'detalhes.ejs'));
});

router.get('/devolucaoPanel',authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'devolucaoPanel.ejs'));
});

router.get('/rebaixaPanel',authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'rebaixaPanel.ejs'));
});

// Rota para a página de detalhes do produto (Detalhes_Produtos.ejs)
router.get('/devolucaoDetalhe.ejs',authMiddleware, (req, res) => {
  res.render(require('path').join(__dirname, '../views/devolucaoDetalhe.ejs'));
});

router.get('/rebaixaDetalhe.ejs',authMiddleware, (req, res) => {
  res.render(require('path').join(__dirname, '../views/rebaixaDetalhe.ejs'));
});

//Rota para a pagina de detalhes de devoulção
router.get('/detalhesProdutos',authMiddleware,(req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'Detalhes_Produtos.ejs'));
});
//rota distribuidores, sell pagina inicial
router.get(
    '/distribuidores',
    authMiddleware,
    (req, res) => {
        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'distribuidores.ejs'
            )
        );
    }
);

router.get(
    '/session-data',
    authMiddleware,
    (req, res) => {

        const usuario =
            req.session?.user || {};

        return res.json({
            sucesso: true,

            isAuthenticated:
                req.session?.isAuthenticated === true,

            userNumero:
                usuario.numero ||
                req.session?.userNumero ||
                '',

            userNome:
                usuario.nome ||
                req.session?.userNome ||
                '',

            user: {
                id:
                    usuario.id || '',

                email:
                    usuario.email || '',

                nome:
                    usuario.nome ||
                    req.session?.userNome ||
                    '',

                numero:
                    usuario.numero ||
                    req.session?.userNumero ||
                    ''
            }
        });

    }
);

router.get(
    '/displayDistribuidor/:codigoDistribuidor',
    authMiddleware,
    (req, res) => {

        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'displayDistribuidor.ejs'
            )
        );

    }
);
router.get(
    '/investimentoDistribuidor/:codigoDistribuidor',
    authMiddleware,
    (req, res) => {
        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'investimentoDistribuidor.ejs'
            )
        );
    }
);

router.get(
    '/api/dashboards',
    authMiddleware,
    dashboardDBCorpController
        .listarDashboards
);

router.get(
    '/api/interno/dashboard/:id',
    dashboardInternalMiddleware,
    dashboardDBCorpController.obterDashboardInterno
);

router.get(
    '/adminItens',
    authMiddleware,
    (req, res) => {

        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'adminItens.ejs'
            )
        );

    }
);

router.get(
    '/sellOutDistribuidor/:codigoDistribuidor',
    authMiddleware,
    (req,res)=>{

        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'sellOutDistribuidor.ejs'
            )
        );

    }
);

router.get(
    '/positivacaoDistribuidor/:codigoDistribuidor',
    authMiddleware,
    (req,res)=>{

        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'positivacaoDistribuidor.ejs'
            )
        );

    }
);
router.get(
    '/sellInDistribuidor/:codigoDistribuidor',
    authMiddleware,
    (req, res) => {

        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'sellInDistribuidor.ejs'
            )
        );

    }
);

router.get(
    '/investDetalhe.ejs',
    authMiddleware,
    (req, res) => {

        return res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'investDetalhe.ejs'
            )
        );

    }
);

router.get(
    '/devolucaoEditar.ejs',
    authMiddleware,
    (req, res) => {
        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'devolucaoEditar.ejs'
            )
        );
    }
);

router.get(
    '/api/investimentos-comerciais',
    authMiddleware,
    investPanelController.listarInvestimentos
);

router.get(
    '/api/investimentos-comerciais/:id',
    authMiddleware,
    investPanelController.buscarInvestimentoPorId
);

router.put(
    '/api/investimentos-comerciais/:id/status',
    authMiddleware,
    investPanelController.atualizarStatusInvestimento
);


// Rota para a página de eficiencia cliente (eficiencia.ejs)
router.get('/eficiencia',authMiddleware,(req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'eficiencia.ejs'));
});


// Rota para a página de eficiencia cliente (sellOutMenu.ejs)
router.get('/sellOutMenu',authMiddleware,(req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'sellOutMenu.ejs'));
});



// Rota para a página de cadastro de sellOut cliente (sellOutCadastro.ejs)
router.get('/sellOutCadastro',authMiddleware,(req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'sellOutCadastro.ejs'));
});

// Rota para a página de eficiencia cliente (display.ejs)
router.get('/display',authMiddleware,(req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'display.ejs'));
});

// Rota para a página de eficiencia cliente (redes.ejs)
router.get('/redes',authMiddleware,(req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'redes.ejs'));
});

// Rota para a página de detalhes do pedido (detalhes.ejs)
router.get('/logistica',authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'logistica.ejs'));
});

// Rota para a página de detalhes do pedido (detalhes.ejs)
router.get('/logistica03', authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'logisticaFernando.ejs'));
});

router.get('/logistica02', authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'logisticaJoao.ejs'));
});

router.get('/PainelInvestimento',authMiddleware,(req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'investPanel.ejs'));
});


router.get(
    '/estoqueDistribuidor/:codigoDistribuidor',
    authMiddleware,
    (req,res)=>{

        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'estoqueDistribuidor.ejs'
            )
        );

    }
);

router.get(
    '/redesDistribuidor/:codigoDistribuidor',
    authMiddleware,
    (req,res)=>{

        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'redesDistribuidor.ejs'
            )
        );

    }
);

router.get(
    '/api/imagem-pedido-pdf/:codigo/:extensao',
    async (
        req,
        res
    ) => {
        try {
            const codigo =
                String(
                    req.params.codigo ??
                    ''
                )
                    .trim()
                    .toUpperCase();

            const extensao =
                String(
                    req.params.extensao ??
                    ''
                )
                    .trim()
                    .toLowerCase();

            if (
                !/^[A-Z0-9_-]+$/.test(
                    codigo
                )
            ) {
                return res
                    .status(400)
                    .json({
                        mensagem:
                            'Código do item inválido.'
                    });
            }

            if (
                extensao !== 'jpg' &&
                extensao !== 'png'
            ) {
                return res
                    .status(400)
                    .json({
                        mensagem:
                            'Extensão da imagem inválida.'
                    });
            }

            const nomeArquivo =
                encodeURIComponent(
                    `${codigo} - D3-2s.${extensao}`
                );

            const urlImagem =
                'https://imagenskidszone.com.br/' +
                'i.php?/galleries/' +
                encodeURIComponent(
                    codigo
                ) +
                '/' +
                nomeArquivo;

            const respostaImagem =
                await fetch(
                    urlImagem,
                    {
                        method:
                            'GET',

                        headers: {
                            Accept:
                                'image/avif,image/webp,image/png,image/jpeg'
                        }
                    }
                );

            if (!respostaImagem.ok) {
                return res
                    .status(
                        respostaImagem.status
                    )
                    .end();
            }

            const contentType =
                respostaImagem.headers.get(
                    'content-type'
                ) ||
                (
                    extensao === 'png'
                        ? 'image/png'
                        : 'image/jpeg'
                );

            const arrayBuffer =
                await respostaImagem.arrayBuffer();

            const buffer =
                Buffer.from(
                    arrayBuffer
                );

            if (buffer.length === 0) {
                return res
                    .status(404)
                    .end();
            }

            res.setHeader(
                'Content-Type',
                contentType
            );

            res.setHeader(
                'Content-Length',
                String(
                    buffer.length
                )
            );

            res.setHeader(
                'Cache-Control',
                'public, max-age=86400, s-maxage=604800'
            );

            return res
                .status(200)
                .send(
                    buffer
                );
        } catch (error) {
            console.error(
                'Erro ao carregar imagem para o PDF:',
                error
            );

            return res
                .status(500)
                .json({
                    mensagem:
                        'Não foi possível carregar a imagem para o PDF.'
                });
        }
    }
);


router.get(
    '/dashboard',
    authMiddleware,
    (req, res) => {
        const dashboardApiUrl =
            String(
                process.env
                    .DASHBOARD_API_URL ||
                ''
            ).trim();

        console.log(
            'DASHBOARD_API_URL configurada:',
            Boolean(
                dashboardApiUrl
            )
        );

        return res.render(
            'dashboard',
            {
                dashboardApiUrl
            }
        );
    }
);



// Rota para a página (video.ejs)
router.get('/video',authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'video.ejs'));
});

// Rota para a página (cadastroCliente.ejs)
router.get('/cadastroCliente',authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'cadastroCliente.ejs'));
});


// Rota para a página (invest.ejs)
router.get('/investComercial',authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'invest_comercial.ejs'));
});

router.get('/investPromotor',authMiddleware, (req, res) => {
    res.render(path.join(__dirname, '..', 'views', 'invest_promotor.ejs'));
});


// Rotas da API de pedidos
router.get('/api/pedidos', orderController.getOrderDetails); // Pedidos com representantes
router.get('/api/pedidos1/:codPedido', orderController.getClientDetailsEndpoint); // Detalhes do pedido por codPedido
router.get('/api/cliente/:api/:cnpj', clientController.getClientDetails); // Detalhes do cliente por cnpj
router.get('/api/cliente1/:cnpj', clientController.getClientDetailsTest); // Detalhes do cliente por cnpj full

// Rotas da API de Logistica
router.get('/api/logistica/onedrive', invoicesController.fetchLogisticsData);
router.get('/api/logistica/logistica03', fernandoController.fetchLogisticsData);
router.get('/api/logistica/logistica02', fernandoController.fetchLogisticsData1);

// salvar
router.post('/api/devolucao', devController.salvarDevolucao);
router.get('/api/devolucao/:id', devController.buscarDevolucaoPorId);

// Devolucao
router.get('/api/devolucoes', devController.listarDevolucoes);
router.put('/devolucao/:id', devController.atualizarDevolucao);

router.put(
    '/api/devolucao/:id/editar',
    authMiddleware,
    devController.editarDevolucaoPendente
);

router.get(
    '/api/itens',
    authMiddleware,
    itemController.listarItens
);

router.post(
    '/api/itens',
    authMiddleware,
    itemController.salvarItem
);

router.get('/cliente/:cnpj', async (req, res) => {

    try {

        const cliente =
            await obterClientePorCnpj(
                req.params.cnpj
            );
            
        const endereco =
            cliente.enderecos?.[0];

        const enderecoFormatado =
            endereco
                ? `${endereco.logradouro || ''}, ${endereco.numero || ''} - ${endereco.bairro || ''}, ${endereco.cidade?.nome || ''}`
                : '';

        const telefoneFormatado =
            cliente.telefone?.numero
                ? `(${cliente.telefone.ddd}) ${cliente.telefone.numero}`
                : '';
     
        res.json({
            razaoSocial:
                cliente.razaoSocial || '',

            endereco:
                enderecoFormatado,

            telefone:
                telefoneFormatado
        });

    } catch (error) {

        console.error(
            'Erro ao consultar cliente:',
            error
        );

        res.status(500).json({
            erro: error.message
        });
    }

});


router.get(
    '/api/itens',
    authMiddleware,
    itemController.listarItens
);

router.put(
    '/api/itens/:codigo',
    authMiddleware,
    itemController.atualizarItem
);

router.post(
    '/api/estoqueDistribuidor/:codigoDistribuidor',
    authMiddleware,
    estoqueDistribuidorController.salvarEstoque
);
router.get(
    '/api/sellOutDistribuidor/:codigoDistribuidor',
    authMiddleware,
    sellOutDistribuidorController.listarSellOut
);
router.post(
    '/api/sellOutDistribuidor/:codigoDistribuidor',
    authMiddleware,
    sellOutDistribuidorController.salvarSellOut
);
router.get(
    '/api/sellInDistribuidor/:codigoDistribuidor',
    authMiddleware,
    sellInDistribuidorController.listarSellIn
);
router.post(
    '/api/sellInDistribuidor/:codigoDistribuidor',
    authMiddleware,
    sellInDistribuidorController.salvarSellIn
);

router.get(
    '/infoDistribuidor/:codigo',
    authMiddleware,
    (req, res) => {

        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'infoDistribuidor.ejs'
            )
        );

    }
);
router.get(
    '/dashboardDistribuidores',
    authMiddleware,
    (req,res)=>{
        res.render(
            path.join(
                __dirname,
                '..',
                'views',
                'dashboardDistribuidores.ejs'
            )
        );
    }
);


router.put(
    '/api/investimentoDistribuidor',
    authMiddleware,
    investimentoDistribuidorController.atualizarInvestimentos
);

router.get(
    '/api/tiposInvestimento',
    authMiddleware,
    investimentoDistribuidorController.listarTiposInvestimento
);

router.post(
    '/api/tiposInvestimento',
    authMiddleware,
    investimentoDistribuidorController.criarTipoInvestimento
);


router.get(
    '/api/displayDistribuidor/:codigoDistribuidor',
    authMiddleware,
    displayDistribuidorController.listarDisplays
);
router.post(
    '/api/displayDistribuidor/:codigoDistribuidor',
    authMiddleware,
    displayDistribuidorController.inserirDisplay
);
router.put(
    '/api/displayDistribuidor',
    authMiddleware,
    displayDistribuidorController.atualizarDisplays
);
router.delete(
    '/api/displayDistribuidor/:codigoDisplay',
    authMiddleware,
    displayDistribuidorController.excluirDisplay
);
router.get(
    '/api/itens-display',
    authMiddleware,
    itemController.listarItensDisplay
);

router.get(
    '/api/positivacaoDistribuidor/:codigoDistribuidor',

    authMiddleware,

    positivacaoDistribuidorController
    .listarPositivacoes
);
router.post(
    '/api/positivacaoDistribuidor/:codigoDistribuidor',

    authMiddleware,

    positivacaoDistribuidorController
    .salvarPositivacao
);


router.get(
    '/api/contatos/:codigoContato',
    authMiddleware,
    contatoController.buscarContato
);

router.put(
    '/api/contatos/:codigoContato',
    authMiddleware,
    contatoController.atualizarContato
);

router.get(
    '/api/itens-ativos',
    authMiddleware,
    itemController.listarItensAtivos
);

router.get(
    '/api/estoqueDistribuidor/:codigoDistribuidor',
    authMiddleware,
    estoqueDistribuidorController.listarEstoqueDistribuidor
);

// salvar Rebaixa
router.post('/api/rebaixa', rebController.salvarRebaixa);
router.get('/api/rebaixa/:id', rebController.buscarRebaixaPorId);

// Rebaixa
router.get('/api/rebaixas', rebController.listarRebaixas);
router.put('/rebaixa/:id', rebController.atualizarRebaixa);

router.get(
    '/api/dashboardDistribuidores/lista',
    authMiddleware,
    dashboardController.listarDistribuidores
);

router.get(
    '/api/dashboardDistribuidores/dados',
    authMiddleware,
    dashboardController.buscarDados
);

// Rota para página de erro 401 (Senha incorreta)
router.get('/error-401', (req, res) => {
    res.status(401).sendFile(path.join(__dirname, '..', 'views', 'error-401.ejs'));
});

// Rota para página de erro 404 (Usuário não encontrado)
router.get('/error-404', (req, res) => {
    res.status(404).sendFile(path.join(__dirname, '..', 'views', 'error-404.ejs'));
});

//rota listar distribuidores
router.get(
    '/api/distribuidores',
    authMiddleware,
    distribuidorController.listarDistribuidores
);

router.get('/session-test', (req, res) => {
    res.json({
        session: req.session || 'Nenhuma sessão encontrada',
        cookies: req.cookies || 'Nenhum cookie encontrado',
    });
});

// Rota para envio de PDF
router.post('/send-pdf', pdfController.sendPdf);
router.post('/send-pdf-investComercial', pdfInvestComercialController.sendPdf);
router.post('/send-pdf-investPromotor', pdfInvestPromotorController.sendPdf);
router.post('/generate-upload-url', clientePdfController.generateUploadUrl);
router.post('/send-client-pdf', clientePdfController.sendClientPdf);
router.post('/generate-upload-url-dev', devController.generateUploadUrlDev);
router.post('/send-client-pdf-dev', devController.sendClientPdfDev);
router.post('/generate-upload-url-reb', rebController.generateUploadUrlReb);
router.post('/send-client-pdf-reb', rebController.sendClientPdfReb);

//salvar distribuidor
router.post(
    '/api/distribuidores',
    authMiddleware,
    distribuidorController.salvarDistribuidor
);

router.get(
    '/api/distribuidor/:codigo',
    authMiddleware,
    distribuidorController.buscarDistribuidor
);

router.get(
    '/api/distribuidor/:codigo/contatos',
    authMiddleware,
    contatoController.listarContatos
);

router.put(
    '/api/distribuidor/:codigo',
    authMiddleware,
    distribuidorController.atualizarDistribuidor
);

router.post(
    '/api/distribuidor/:codigo/contatos',
    authMiddleware,
    contatoController.salvarContato
);

router.get(
    '/api/investimentoDistribuidor/:codigoDistribuidor',
    authMiddleware,
    investimentoDistribuidorController.listarInvestimento
);

router.get(
    '/api/notas-fiscais/chave-de-acesso/:chaveAcesso/pdf',
    orderController.downloadPdfNotaFiscal
);

router.post(
    '/api/investimentoDistribuidor/:codigoDistribuidor',
    authMiddleware,
    investimentoDistribuidorController.inserirInvestimento
);

router.delete(
    '/api/contatos/:codigoContato',
    authMiddleware,
    contatoController.excluirContato
);

router.get(

    '/api/redesDistribuidor/:codigoDistribuidor',

    authMiddleware,

    redesDistribuidorController
    .listarRedes

);

router.post(

    '/api/redesDistribuidor/:codigoDistribuidor',

    authMiddleware,

    redesDistribuidorController
    .inserirRede

);

router.put(

    '/api/redesDistribuidor',

    authMiddleware,

    redesDistribuidorController
    .atualizarRede

);

router.delete(

    '/api/redesDistribuidor/:codigoRede',

    authMiddleware,

    redesDistribuidorController
    .excluirRede

);

// Rota para autenticação
router.post('/auth', authenticateUser);

// Rota para Limpar os dados do usuario
router.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            console.error('Erro ao encerrar a sessão:', err);
            return res.status(500).send('Erro ao encerrar a sessão.');
        }
        res.clearCookie('connect.sid'); // Limpa o cookie de sessão
        res.status(200).send('Sessão encerrada com sucesso.');
    });
});

//Rota post para pedidos

router.post('/api/pedidos/input', inputOrdersController.fetchImputOrders)
router.get('/api/lista-preco/:listaId', productController.getListaPreco);
router.get('/api/lista-preco-Sem-Verificar/:listaId', productController.getListaPrecoSemVerificar);
router.get('/api/pedidos/:codigoPedido/notas-fiscais/:numeroNota/xml',orderController.downloadXmlNotaFiscal);

//banco de dados mogondb atlas

router.get('/api/eficiencia/:codgroup', eficienciaController.getEficienciaBycodgroup);
router.post('/api/eficiencia/salvar', eficienciaController.salvarEficiencia);

router.post('/api/devolucoes', devController.salvarDevolucao);
router.get('/api/devolucoes/:id', devController.buscarDevolucaoPorId);
router.put('/api/devolucoes/:id', devController.atualizarDevolucao);

router.post('/api/rebaixas', rebController.salvarRebaixa);
router.get('/api/rebaixas/:id', rebController.buscarRebaixaPorId);
router.put('/api/rebaixas/:id', rebController.atualizarRebaixa);


let authToken = null;
let tokenExpirationTime = null;

const ngLink = process.env.NG_LINK;
const usuarioDbCorp = process.env.USUARIO_DBCORP;
const senhabCorp = process.env.SENHA_DBCORP;

async function authenticate() {
    const response = await fetch(
        `${ngLink}/identidade-service/autenticar`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Origin: 'https://kidszone-ng.dbcorp.com.br'
            },
            body: JSON.stringify({
                usuario: usuarioDbCorp,
                senha: senhabCorp,
                origin: 'kidszone-ng'
            })
        }
    );

    const data = await response.json();

    authToken = data.tokenAcesso;
    tokenExpirationTime =
        Date.now() + (2 * 60 * 60 * 1000);
}

async function ensureAuthenticated() {
    if (
        !authToken ||
        !tokenExpirationTime ||
        Date.now() >= tokenExpirationTime
    ) {
        await authenticate();
    }
}

async function obterClientePorCnpj(cnpj) {

    await ensureAuthenticated();

    const response = await fetch(
        `${ngLink}/pessoa-service/cliente/documento/${cnpj}`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${authToken}`,
                'Content-Type': 'application/json',
                Origin: 'https://kidszone-ng.dbcorp.com.br'
            }
        }
    );

    if (!response.ok) {
        throw new Error(
            `Erro ao consultar cliente: ${response.status}`
        );
    }

    return await response.json();
}

router.get(
    '/investimentoComercialEditar',
    authMiddleware,
    (
        req,
        res
    ) => {
        return res.render(
            'investimentoComercialEditar'
        );
    }
);

router.get(
    '/api/investimentos-comerciais/:id/editar',
    authMiddleware,
    investPanelController
        .buscarInvestimentoParaEdicao
);

router.put(
    '/api/investimentos-comerciais/:id/editar',
    authMiddleware,
    investPanelController
        .editarInvestimentoPendente
);

router.get(
    '/api/catalogo-cliente/:clienteCodigo',
    productController.getCatalogoCliente
);



router.get(
    '/api/listarItens',
    authMiddleware,
    async (req, res) => {
        try {
            console.log(
                'Rota /api/listarItens iniciada.'
            );

            const itens = await estoqueController.listarItens();

            console.log(
                `Enviando ${itens.length} itens ao navegador.`
            );

            return res.status(200).json({
                dados: itens,
                total: itens.length
            });
        } catch (error) {
            console.error(
                'Erro na rota /api/listarItens:',
                error
            );

            return res.status(500).json({
                mensagem: error.message ||
                    'Erro ao carregar os itens.'
            });
        }
    }
);

function esperarImagem(tempo) {
    return new Promise((resolve) => {
        setTimeout(resolve, tempo);
    });
}

router.get(
    '/api/imagem-item',
    authMiddleware,
    async (req, res) => {
        const enderecoImagem = String(
            req.query.url || ''
        ).trim();

        try {
            if (!enderecoImagem) {
                return res.status(400).send(
                    'URL da imagem não informada.'
                );
            }

            const urlImagem = new URL(
                enderecoImagem
            );

            const hostsPermitidos = [
                'homolog-kidszone-api-integracao.dbcorp.com.br',
                'kidszone-api-integracao.dbcorp.com.br'
            ];

            if (
                !hostsPermitidos.includes(
                    urlImagem.hostname
                )
            ) {
                return res.status(403).send(
                    'Servidor de imagem não permitido.'
                );
            }

            for (
                let tentativa = 1;
                tentativa <= 4;
                tentativa += 1
            ) {
                const controller =
                    new AbortController();

                const timeout = setTimeout(
                    () => {
                        controller.abort();
                    },
                    15000
                );

                try {
                    const response = await fetch(
                        enderecoImagem,
                        {
                            method: 'GET',
                            headers: {
                                ApplicationToken:
                                    process.env.APPLICATION_TOKEN,

                                CompanyToken:
                                    process.env.COMPANY_TOKEN,

                                Accept:
                                    'image/png,image/jpeg,image/webp'
                            },
                            signal:
                                controller.signal
                        }
                    );

                    if (response.ok) {
                        const tipoImagem =
                            response.headers.get(
                                'content-type'
                            ) || 'image/png';

                        const imagem =
                            Buffer.from(
                                await response.arrayBuffer()
                            );

                        res.setHeader(
                            'Content-Type',
                            tipoImagem
                        );

                        res.setHeader(
                            'Cache-Control',
                            'public, max-age=86400'
                        );

                        clearTimeout(
                            timeout
                        );

                        return res.status(200).send(
                            imagem
                        );
                    }

                    const textoErro =
                        await response.text();

                    console.warn(
                        `Falha na imagem. Tentativa ${tentativa}. Status ${response.status}.`,
                        textoErro
                    );

                    if (response.status === 404) {
                        clearTimeout(
                            timeout
                        );

                        return res.status(404).send(
                            'Imagem não encontrada.'
                        );
                    }
                } catch (error) {
                    if (error.name === 'AbortError') {
                        console.warn(
                            `Tempo esgotado na tentativa ${tentativa} da imagem.`
                        );
                    } else {
                        console.warn(
                            `Erro na tentativa ${tentativa} da imagem:`,
                            error.message
                        );
                    }
                } finally {
                    clearTimeout(
                        timeout
                    );
                }

                if (tentativa < 4) {
                    const tempoEspera =
                        tentativa * 750;

                    await esperarImagem(
                        tempoEspera
                    );
                }
            }

            return res.status(502).send(
                'Servidor de imagens indisponível.'
            );
        } catch (error) {
            console.error(
                'Erro na rota de imagem:',
                enderecoImagem,
                error
            );

            if (res.headersSent) {
                return;
            }

            return res.status(500).send(
                'Erro ao processar imagem.'
            );
        }
    }
);

module.exports = router;

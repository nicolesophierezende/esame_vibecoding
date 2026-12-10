// Menu data for Alla Brasiliana (translations + catalog)
const TRANSLATIONS = {
  it: {
    brandSubtitle: "Boteco Brasileiro",
    table: "Tavolo",
    changeTable: "Cambia Tavolo",
    searchPlaceholder: "Cerca nel menu...",
    callWaiter: "Chiama Cameriere",
    waiterCalledTitle: "Cameriere Avvisato!",
    waiterCalledDesc: "Un membro dello staff sta arrivando al Tavolo",
    bill: "Conto",
    bag: "Ordine",
    stationMonitor: "Monitor Cucina / Bar",
    stationMonitorShort: "Area Staff",
    lightMode: "Modalità Chiara",
    darkMode: "Modalità Scura",
    categories: {
      drinks: {
        name: "Bevande",
        short: "Bevande",
        stationLabel: "Bar",
        bannerTitle: "BEVANDE & CHOPP GELATO",
        bannerDesc: "Caipirinha artigianale, birra alla spina ghiacciata e analcolici tropicali."
      },
      entradas: {
        name: "Antipasti",
        short: "Antipasti",
        stationLabel: "Cucina",
        bannerTitle: "ANTIPASTI DA BOTECO",
        bannerDesc: "Classici stuzzichini brasiliani caldi e croccanti perfetti da condividere."
      },
      plates: {
        name: "Piatti Principali",
        short: "Piatti",
        stationLabel: "Cucina",
        bannerTitle: "PIATTI PRINCIPALI",
        bannerDesc: "Feijoada tradizionale, escondidinho e burger alla brasiliana."
      },
      desserts: {
        name: "Dolci",
        short: "Dolci",
        stationLabel: "Cucina",
        bannerTitle: "DOLCI BRASILIANI",
        bannerDesc: "Chiudi in dolcezza con i nostri dessert artigianali fatti in casa."
      }
    },
    optionsCount: "opzioni",
    addToOrder: "Aggiungi",
    customizeTitle: "Personalizza Piatto",
    notesLabel: "Note per la preparazione",
    notesPlaceholder: "Scrivi qui eventuali richieste...",
    confirmAdd: "Aggiungi all’Ordine",
    cartTitle: "Il Tuo Ordine",
    cartEmpty: "Il tuo carrello è ancora vuoto.",
    cartEmptySub: "Esplora le categorie a sinistra e aggiungi drink o piatti.",
    barGroupTitle: "Destinazione: BAR (Bevande)",
    kitchenGroupTitle: "Destinazione: CUCINA (Piatti & Sfizi)",
    total: "Totale",
    sendOrderBtn: "Invia Ordine",
    orderSentTitle: "Ordine Inviato con Successo!",
    orderSentBar: "Inviato al Bar",
    orderSentKitchen: "Inviato alla Cucina",
    itemsWord: "articoli",
    itemWord: "articolo",
    billTitle: "Conto del Tavolo",
    billEmpty: "Nessun ordine confermato finora per questo tavolo.",
    statusPreparing: "In preparazione",
    statusReady: "Pronto / Servito",
    requestBillBtn: "Richiesta Conto al Tavolo",
    billRequestedToast: "Richiesta del conto inviata al cameriere!",
    kdsTitle: "Sistema Smistamento Comande (KDS)",
    kdsSubtitle: "Le comande vengono separate automaticamente: il Bar vede solo i Drink, la Cucina solo i piatti, la Cassa le richieste di conto.",
    barScreenTitle: "SCHERMO BAR",
    barScreenSub: "Solo Drink & Bevande • Nessun piatto cucina visibile",
    kitchenScreenTitle: "SCHERMO CUCINA",
    kitchenScreenSub: "Solo Entradas, Piatti & Dolci • Nessun drink visibile",
    noPendingOrders: "Nessuna comanda in coda",
    markReady: "Segna Pronto",
    completedBadge: "Pronto",
    noSearchResults: "Nessun prodotto trovato per la tua ricerca.",
    resetSearch: "Mostra tutto",
    optionRequired: "Obbligatorio",
    chooseOptions: "Scegli tutte le opzioni",
    paymentTitle: "Come desideri pagare?",
    payCash: "Contanti",
    payCard: "Carta",
    paySatispay: "Satispay",
    choosePayment: "Scegli un metodo di pagamento",
    billRequestedWith: "Pagamento",
    billPending: "Conto richiesto · in attesa della cassa",
    cashierScreenTitle: "CASSA",
    cashierScreenSub: "Tavoli, ordini, totale e metodo di pagamento",
    noBillRequests: "Nessuna richiesta di conto",
    markPaid: "Segna Pagato",
    paidBadge: "Pagato",
    staffArea: "Area Staff",
    staffLoginTitle: "Accesso Staff",
    staffLoginSub: "Solo per il personale: bar, cucina e cassa.",
    username: "Utente",
    password: "Password",
    loginBtn: "Entra",
    loginError: "Utente o password non corretti.",
    logout: "Esci",
    backToMenu: "Torna al menu",
    roleBar: "Bar",
    roleKitchen: "Cucina",
    roleCashier: "Cassa",
    roleManager: "Responsabile",
    orderedAt: "Ordinato alle",
    minutesAgo: "min fa",
    justNow: "adesso",
    tabOpen: "Conto aperto",
    tabRequested: "Conto richiesto",
    paymentNotChosen: "Metodo non ancora scelto",
    paymentMethod: "Metodo di pagamento",
    colQty: "Qtà",
    colItem: "Articolo",
    colUnit: "Prezzo",
    colTotal: "Totale",
    noOpenTables: "Nessun tavolo aperto",
    paidToday: "Pagati",
    inQueue: "in coda",
    openTables: "tavoli aperti",
    cashierSetMethod: "Scegli il metodo e segna pagato",
    scanTitle: "Scansiona la tua card",
    scanSubOrder: "Inquadra il QR della tua card per inviare l’ordine.",
    scanSubBill: "Inquadra il QR della tua card per vedere il tuo conto.",
    scanSubCashier: "Scansiona la card del cliente per vedere i suoi ordini.",
    scanManual: "Oppure inserisci il codice della card",
    scanConfirm: "Conferma",
    scanCancel: "Annulla",
    cameraUnavailable: "Fotocamera non disponibile: inserisci il codice a mano.",
    invalidCard: "Codice card non valido.",
    card: "Card",
    cardInUse: "Questa card è già in uso al tavolo",
    cardEmpty: "Nessun ordine aperto su questa card.",
    scanCardBtn: "Scansiona card",
    sendWithCard: "Scansiona la card e invia",
    cardBillTitle: "Conto della card",
    setupTitle: "Configura tablet",
    setupSub: "Facoltativo: scegli il tavolo di questo tablet. Senza tavolo gli ordini sono identificati solo dalla card.",
    setupChooseTable: "Tavolo di questo tablet",
    setupSave: "Collega tablet",
    setupRemove: "Nessun tavolo",
    setupManagerSub: "Per cambiare il tavolo di questo tablet serve l'accesso di un responsabile.",
    setupConfirm: "Conferma",
    setupRemoved: "Tablet senza tavolo",
    setupCurrent: "Tavolo attuale",
    noTable: "Senza tavolo",
    setupNotAllowed: "Solo un responsabile può configurare i tablet.",
    serverError: "Errore di connessione al server. Riprova.",
    offline: "Connessione persa, riconnessione…",
    printCards: "Stampa card QR",
    openCards: "card aperte",
    tooManyAttempts: "Troppi tentativi. Riprova tra qualche minuto.",
    cardsTitle: "Card QR per i clienti",
    cardsSub: "Stampa, ritaglia e consegna una card a ogni cliente.",
    cardsFrom: "Dalla card",
    cardsTo: "Alla card",
    cardsPrint: "Stampa",
    cardsHint: "Scansiona per ordinare e pagare",
    billOfCard: "Ordini della card",
    paidBy: "da"
  },
  pt: {
    brandSubtitle: "Boteco Brasileiro",
    table: "Mesa",
    changeTable: "Trocar Mesa",
    searchPlaceholder: "Buscar no cardápio...",
    callWaiter: "Chamar Garçom",
    waiterCalledTitle: "Garçom Chamado!",
    waiterCalledDesc: "Nossa equipe já está indo até a Mesa",
    bill: "Conta",
    bag: "Sacola",
    stationMonitor: "Monitor Cozinha / Bar",
    stationMonitorShort: "Área da Equipe",
    lightMode: "Modo Claro",
    darkMode: "Modo Escuro",
    categories: {
      drinks: {
        name: "Bebidas",
        short: "Bebidas",
        stationLabel: "Bar",
        bannerTitle: "BEBIDAS & CHOPP GELADO",
        bannerDesc: "Caipirinhas artesanais, chopp trincando e refrescos tropicais do Brasil."
      },
      entradas: {
        name: "Entradas",
        short: "Entradas",
        stationLabel: "Cozinha",
        bannerTitle: "ENTRADAS DE BOTECO",
        bannerDesc: "Salgados crocantes e petiscos clássicos para compartilhar na mesa."
      },
      plates: {
        name: "Pratos",
        short: "Pratos",
        stationLabel: "Cozinha",
        bannerTitle: "PRATOS DA CASA",
        bannerDesc: "Feijoada tradicional, escondidinho e hambúrgueres caprichados."
      },
      desserts: {
        name: "Sobremesas",
        short: "Sobremesas",
        stationLabel: "Cozinha",
        bannerTitle: "SOBREMESAS BRASILEIRAS",
        bannerDesc: "Doces tradicionais preparados artesanalmente para fechar com chave de ouro."
      }
    },
    optionsCount: "opções",
    addToOrder: "Adicionar",
    customizeTitle: "Personalizar Item",
    notesLabel: "Observações para o preparo",
    notesPlaceholder: "Digite aqui sua observação...",
    confirmAdd: "Adicionar ao Pedido",
    cartTitle: "Seu Pedido",
    cartEmpty: "Sua sacola está vazia.",
    cartEmptySub: "Escolha suas bebidas e pratos nas categorias ao lado.",
    barGroupTitle: "Envio direto: BAR (Bebidas)",
    kitchenGroupTitle: "Envio direto: COZINHA (Comidas)",
    total: "Total",
    sendOrderBtn: "Enviar Pedido",
    orderSentTitle: "Pedido Enviado!",
    orderSentBar: "Enviado para o Bar",
    orderSentKitchen: "Enviado para a Cozinha",
    itemsWord: "itens",
    itemWord: "item",
    billTitle: "Resumo da Conta",
    billEmpty: "Nenhum pedido enviado ainda nesta mesa.",
    statusPreparing: "Preparando",
    statusReady: "Pronto / Entregue",
    requestBillBtn: "Pedir Fechamento da Conta",
    billRequestedToast: "O garçom foi avisado para trazer a conta!",
    kdsTitle: "Painel de Roteamento (Cozinha vs. Bar)",
    kdsSubtitle: "Os pedidos são separados automaticamente: o Bar vê só bebidas, a Cozinha só comidas e o Caixa os pedidos de conta.",
    barScreenTitle: "TELA DO BAR",
    barScreenSub: "Apenas Drinks & Bebidas • Pedidos da cozinha ocultos",
    kitchenScreenTitle: "TELA DA COZINHA",
    kitchenScreenSub: "Apenas Entradas, Pratos & Sobremesas • Bebidas ocultas",
    noPendingOrders: "Nenhum pedido pendente",
    markReady: "Marcar Pronto",
    completedBadge: "Pronto",
    noSearchResults: "Nenhum item encontrado para sua busca.",
    resetSearch: "Limpar busca",
    optionRequired: "Obrigatório",
    chooseOptions: "Escolha todas as opções",
    paymentTitle: "Como você vai pagar?",
    payCash: "Dinheiro",
    payCard: "Cartão",
    paySatispay: "Satispay",
    choosePayment: "Escolha a forma de pagamento",
    billRequestedWith: "Pagamento",
    billPending: "Conta solicitada · aguardando o caixa",
    cashierScreenTitle: "CAIXA",
    cashierScreenSub: "Mesas, pedidos, total e forma de pagamento",
    noBillRequests: "Nenhum pedido de conta",
    markPaid: "Marcar Pago",
    paidBadge: "Pago",
    staffArea: "Área da Equipe",
    staffLoginTitle: "Acesso da Equipe",
    staffLoginSub: "Somente para funcionários: bar, cozinha e caixa.",
    username: "Usuário",
    password: "Senha",
    loginBtn: "Entrar",
    loginError: "Usuário ou senha incorretos.",
    logout: "Sair",
    backToMenu: "Voltar ao cardápio",
    roleBar: "Bar",
    roleKitchen: "Cozinha",
    roleCashier: "Caixa",
    roleManager: "Gerente",
    orderedAt: "Pedido às",
    minutesAgo: "min atrás",
    justNow: "agora",
    tabOpen: "Conta aberta",
    tabRequested: "Conta solicitada",
    paymentNotChosen: "Forma de pagamento ainda não escolhida",
    paymentMethod: "Forma de pagamento",
    colQty: "Qtd",
    colItem: "Item",
    colUnit: "Preço",
    colTotal: "Total",
    noOpenTables: "Nenhuma mesa aberta",
    paidToday: "Pagas",
    inQueue: "na fila",
    openTables: "mesas abertas",
    cashierSetMethod: "Escolha a forma e marque como pago",
    scanTitle: "Escaneie seu cartão",
    scanSubOrder: "Aponte a câmera para o QR do seu cartão para enviar o pedido.",
    scanSubBill: "Aponte a câmera para o QR do seu cartão para ver sua conta.",
    scanSubCashier: "Escaneie o cartão do cliente para ver os pedidos.",
    scanManual: "Ou digite o código do cartão",
    scanConfirm: "Confirmar",
    scanCancel: "Cancelar",
    cameraUnavailable: "Câmera indisponível: digite o código.",
    invalidCard: "Código de cartão inválido.",
    card: "Cartão",
    cardInUse: "Este cartão já está em uso na mesa",
    cardEmpty: "Nenhum pedido aberto neste cartão.",
    scanCardBtn: "Escanear cartão",
    sendWithCard: "Escanear cartão e enviar",
    cardBillTitle: "Conta do cartão",
    setupTitle: "Configurar tablet",
    setupSub: "Opcional: escolha a mesa deste tablet. Sem mesa, os pedidos são identificados só pelo cartão.",
    setupChooseTable: "Mesa deste tablet",
    setupSave: "Vincular tablet",
    setupRemove: "Sem mesa",
    setupManagerSub: "Para trocar a mesa deste tablet é preciso o login de um gerente.",
    setupConfirm: "Confirmar",
    setupRemoved: "Tablet sem mesa",
    setupCurrent: "Mesa atual",
    noTable: "Sem mesa",
    setupNotAllowed: "Somente um gerente pode configurar tablets.",
    serverError: "Erro de conexão com o servidor. Tente novamente.",
    offline: "Conexão perdida, reconectando…",
    printCards: "Imprimir cartões QR",
    openCards: "cartões abertos",
    tooManyAttempts: "Muitas tentativas. Tente novamente em alguns minutos.",
    cardsTitle: "Cartões QR para clientes",
    cardsSub: "Imprima, recorte e entregue um cartão para cada cliente.",
    cardsFrom: "Do cartão",
    cardsTo: "Até o cartão",
    cardsPrint: "Imprimir",
    cardsHint: "Escaneie para pedir e pagar",
    billOfCard: "Pedidos do cartão",
    paidBy: "por"
  },
  en: {
    brandSubtitle: "Boteco Brasileiro",
    table: "Table",
    changeTable: "Change Table",
    searchPlaceholder: "Search menu...",
    callWaiter: "Call Waiter",
    waiterCalledTitle: "Waiter Notified!",
    waiterCalledDesc: "A team member is heading to Table",
    bill: "Bill",
    bag: "Order Bag",
    stationMonitor: "Kitchen / Bar KDS",
    stationMonitorShort: "Staff Area",
    lightMode: "Light Mode",
    darkMode: "Dark Mode",
    categories: {
      drinks: {
        name: "Drinks",
        short: "Drinks",
        stationLabel: "Bar",
        bannerTitle: "DRINKS & ICE-COLD CHOPP",
        bannerDesc: "Signature Caipirinhas, frosty draft beer, and tropical Brazilian refreshments."
      },
      entradas: {
        name: "Starters",
        short: "Starters",
        stationLabel: "Kitchen",
        bannerTitle: "CLASSIC BOTECO STARTERS",
        bannerDesc: "Crispy golden Brazilian bar bites and savory starters made to share."
      },
      plates: {
        name: "Main Plates",
        short: "Main Plates",
        stationLabel: "Kitchen",
        bannerTitle: "SIGNATURE MAIN PLATES",
        bannerDesc: "Traditional feijoada, escondidinho and Brazilian-style burgers."
      },
      desserts: {
        name: "Desserts",
        short: "Desserts",
        stationLabel: "Kitchen",
        bannerTitle: "BRAZILIAN DESSERTS",
        bannerDesc: "Homemade traditional sweets to finish your Boteco experience."
      }
    },
    optionsCount: "options",
    addToOrder: "Add",
    customizeTitle: "Customize Item",
    notesLabel: "Preparation notes",
    notesPlaceholder: "Type special instructions here...",
    confirmAdd: "Add to Order",
    cartTitle: "Current Order",
    cartEmpty: "Your order bag is empty.",
    cartEmptySub: "Browse categories on the left to add drinks or plates.",
    barGroupTitle: "Routing to: BAR (Drinks)",
    kitchenGroupTitle: "Routing to: KITCHEN (Food)",
    total: "Total",
    sendOrderBtn: "Send Order",
    orderSentTitle: "Order Sent Successfully!",
    orderSentBar: "Sent to Bar",
    orderSentKitchen: "Sent to Kitchen",
    itemsWord: "items",
    itemWord: "item",
    billTitle: "Table Bill",
    billEmpty: "No confirmed orders yet for this table.",
    statusPreparing: "Preparing",
    statusReady: "Ready / Served",
    requestBillBtn: "Request Bill at Table",
    billRequestedToast: "Waiter notified to bring your bill!",
    kdsTitle: "Live Station Routing Monitor (KDS)",
    kdsSubtitle: "Orders split automatically: Bar sees only drinks, Kitchen only food, Cashier the bill requests.",
    barScreenTitle: "BAR DISPLAY",
    barScreenSub: "Drinks Only • Kitchen items hidden",
    kitchenScreenTitle: "KITCHEN DISPLAY",
    kitchenScreenSub: "Entradas, Plates & Desserts Only • Bar drinks hidden",
    noPendingOrders: "No active tickets",
    markReady: "Mark Ready",
    completedBadge: "Ready",
    noSearchResults: "No menu items match your search.",
    resetSearch: "Clear search",
    optionRequired: "Required",
    chooseOptions: "Choose all options",
    paymentTitle: "How would you like to pay?",
    payCash: "Cash",
    payCard: "Card",
    paySatispay: "Satispay",
    choosePayment: "Choose a payment method",
    billRequestedWith: "Payment",
    billPending: "Bill requested · waiting for the cashier",
    cashierScreenTitle: "CASHIER",
    cashierScreenSub: "Tables, orders, total and payment method",
    noBillRequests: "No bill requests",
    markPaid: "Mark Paid",
    paidBadge: "Paid",
    staffArea: "Staff Area",
    staffLoginTitle: "Staff Login",
    staffLoginSub: "Staff only: bar, kitchen and cashier.",
    username: "Username",
    password: "Password",
    loginBtn: "Log in",
    loginError: "Wrong username or password.",
    logout: "Log out",
    backToMenu: "Back to menu",
    roleBar: "Bar",
    roleKitchen: "Kitchen",
    roleCashier: "Cashier",
    roleManager: "Manager",
    orderedAt: "Ordered at",
    minutesAgo: "min ago",
    justNow: "just now",
    tabOpen: "Open tab",
    tabRequested: "Bill requested",
    paymentNotChosen: "Payment method not chosen yet",
    paymentMethod: "Payment method",
    colQty: "Qty",
    colItem: "Item",
    colUnit: "Price",
    colTotal: "Total",
    noOpenTables: "No open tables",
    paidToday: "Paid",
    inQueue: "in queue",
    openTables: "open tables",
    cashierSetMethod: "Choose the method and mark as paid",
    scanTitle: "Scan your card",
    scanSubOrder: "Point the camera at your card’s QR code to send the order.",
    scanSubBill: "Scan your card’s QR code to see your bill.",
    scanSubCashier: "Scan the customer’s card to see their orders.",
    scanManual: "Or type the card code",
    scanConfirm: "Confirm",
    scanCancel: "Cancel",
    cameraUnavailable: "Camera unavailable: type the code instead.",
    invalidCard: "Invalid card code.",
    card: "Card",
    cardInUse: "This card is already in use at table",
    cardEmpty: "No open orders on this card.",
    scanCardBtn: "Scan card",
    sendWithCard: "Scan card & send",
    cardBillTitle: "Card bill",
    setupTitle: "Tablet setup",
    setupSub: "Optional: choose this tablet’s table. Without a table, orders are identified by the card only.",
    setupChooseTable: "This tablet’s table",
    setupSave: "Link tablet",
    setupRemove: "No table",
    setupManagerSub: "A manager login is required to change this tablet's table.",
    setupConfirm: "Confirm",
    setupRemoved: "Tablet has no table",
    setupCurrent: "Current table",
    noTable: "No table",
    setupNotAllowed: "Only a manager can set up tablets.",
    serverError: "Server connection error. Please try again.",
    offline: "Connection lost, reconnecting…",
    printCards: "Print QR cards",
    openCards: "open cards",
    tooManyAttempts: "Too many attempts. Try again in a few minutes.",
    cardsTitle: "Customer QR cards",
    cardsSub: "Print, cut and hand one card to each customer.",
    cardsFrom: "From card",
    cardsTo: "To card",
    cardsPrint: "Print",
    cardsHint: "Scan to order and pay",
    billOfCard: "Orders on card",
    paidBy: "by"
  }
};

const MENU_ITEMS = [
  {
    id: "drk-1",
    category: "drinks",
    station: "bar",
    price: 9.5,
    tag: {
      it: "Scegli tu",
      pt: "Monte a Sua",
      en: "Build Your Own"
    },
    name: {
      it: "Caipirinha",
      pt: "Caipirinha",
      en: "Caipirinha"
    },
    description: {
      it: "Frutta fresca pestata, zucchero e ghiaccio. Scegli il gusto e l’alcol che preferisci.",
      pt: "Fruta fresca macerada, açúcar e gelo. Escolha o sabor e o destilado que preferir.",
      en: "Fresh muddled fruit, sugar and ice. Choose your favourite flavour and spirit."
    },
    illustrationType: "caipirinha",
    image: "images/bebidas/caipirinhasaba.mor.mara.lim.jpg",
    options: [
      {
        id: "flavor",
        label: {
          it: "Gusto",
          pt: "Sabor",
          en: "Flavour"
        },
        choices: [
          {
            id: "pineapple",
            label: {
              it: "Ananas",
              pt: "Abacaxi",
              en: "Pineapple"
            }
          },
          {
            id: "strawberry",
            label: {
              it: "Fragola",
              pt: "Morango",
              en: "Strawberry"
            }
          },
          {
            id: "passionfruit",
            label: {
              it: "Maracujá (frutto della passione)",
              pt: "Maracujá",
              en: "Brazilian Passion Fruit"
            }
          },
          {
            id: "lime",
            label: {
              it: "Lime",
              pt: "Limão",
              en: "Lime"
            }
          }
        ]
      },
      {
        id: "spirit",
        label: {
          it: "Alcol",
          pt: "Destilado",
          en: "Spirit"
        },
        choices: [
          {
            id: "vodka",
            label: {
              it: "Vodka",
              pt: "Vodka",
              en: "Vodka"
            }
          },
          {
            id: "cachaca",
            label: {
              it: "Cachaça",
              pt: "Cachaça",
              en: "Cachaça"
            }
          },
          {
            id: "sake",
            label: {
              it: "Sakè",
              pt: "Saquê",
              en: "Sake"
            },
            price: 1
          },
          {
            id: "gin",
            label: {
              it: "Gin",
              pt: "Gin",
              en: "Gin"
            },
            price: 1
          }
        ]
      }
    ],
    quickNotes: {
      it: [
        "Poco zucchero",
        "Più zucchero",
        "Poco ghiaccio",
        "Extra frutta",
        "Più forte"
      ],
      pt: [
        "Pouco açúcar",
        "Mais açúcar",
        "Pouco gelo",
        "Mais fruta",
        "Mais forte"
      ],
      en: [
        "Less sugar",
        "More sugar",
        "Light ice",
        "Extra fruit",
        "Stronger"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ],
    noteSurcharges: [
      0,
      0,
      0,
      1,
      0
    ]
  },
  {
    id: "drk-2",
    category: "drinks",
    station: "bar",
    price: 6,
    tag: {
      it: "Ghiacciata -2°C",
      pt: "Trincando -2°C",
      en: "Ice Cold -2°C"
    },
    name: {
      it: "Chopp Alla Brasiliana (400ml)",
      pt: "Chopp Gelado Alla Brasiliana (400ml)",
      en: "Alla Brasiliana Draft Chopp (400ml)"
    },
    description: {
      it: "Birra chiara alla spina servita nel calice ghiacciato con schiuma cremosa.",
      pt: "Chopp claro tirado na pressão com colarinho cremoso na caneca congelada.",
      en: "Crisp pilsner draft beer served in a frosted mug with a velvety foam head."
    },
    illustrationType: "chopp",
    image: "images/bebidas/chopp.jpeg",
    quickNotes: {
      it: [
        "Poca schiuma",
        "Senza schiuma",
        "Extra schiuma"
      ],
      pt: [
        "Pouco colarinho",
        "Sem colarinho",
        "Colarinho caprichado"
      ],
      en: [
        "Light foam",
        "No foam",
        "Extra foam"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1,
        2
      ]
    ]
  },
  {
    id: "drk-3",
    category: "drinks",
    station: "bar",
    price: 4.5,
    tag: {
      it: "Bottiglia 600ml",
      pt: "Garrafa 600ml",
      en: "600ml Bottle"
    },
    name: {
      it: "Brahma Chopp (600ml)",
      pt: "Brahma Chopp (600ml)",
      en: "Brahma Chopp (600ml)"
    },
    description: {
      it: "Classica lager brasiliana in bottiglia di vetro, servita ghiacciata.",
      pt: "A clássica cerveja brasileira na garrafa de vidro, bem gelada.",
      en: "The classic Brazilian lager in a glass bottle, served ice cold."
    },
    illustrationType: "chopp",
    image: "images/bebidas/brahmavidro.webp",
    quickNotes: {
      it: [
        "Bicchiere ghiacciato",
        "Senza bicchiere",
        "Bella fredda"
      ],
      pt: [
        "Copo congelado",
        "Sem copo",
        "Bem gelada"
      ],
      en: [
        "Frosted glass",
        "No glass",
        "Extra cold"
      ]
    }
  },
  {
    id: "drk-4",
    category: "drinks",
    station: "bar",
    price: 4,
    tag: {
      it: "Lattina",
      pt: "Lata",
      en: "Can"
    },
    name: {
      it: "Brahma Duplo Malte",
      pt: "Brahma Duplo Malte",
      en: "Brahma Duplo Malte"
    },
    description: {
      it: "Lager brasiliana doppio malto, più corposa e rotonda.",
      pt: "Cerveja puro malte com dois maltes, mais encorpada e saborosa.",
      en: "Brazilian double-malt lager, fuller and rounder in flavour."
    },
    illustrationType: "chopp",
    image: "images/bebidas/brahmaduplomalte.jpeg",
    quickNotes: {
      it: [
        "Bicchiere ghiacciato",
        "Senza bicchiere",
        "Bella fredda"
      ],
      pt: [
        "Copo congelado",
        "Sem copo",
        "Bem gelada"
      ],
      en: [
        "Frosted glass",
        "No glass",
        "Extra cold"
      ]
    }
  },
  {
    id: "drk-5",
    category: "drinks",
    station: "bar",
    price: 3.5,
    tag: {
      it: "Lattina",
      pt: "Lata",
      en: "Can"
    },
    name: {
      it: "Skol",
      pt: "Skol",
      en: "Skol"
    },
    description: {
      it: "Birra brasiliana leggera e rinfrescante.",
      pt: "A cerveja leve e refrescante que desce redondo.",
      en: "Light and refreshing Brazilian lager."
    },
    illustrationType: "chopp",
    image: "images/bebidas/skol.webp",
    quickNotes: {
      it: [
        "Bicchiere ghiacciato",
        "Senza bicchiere",
        "Bella fredda"
      ],
      pt: [
        "Copo congelado",
        "Sem copo",
        "Bem gelada"
      ],
      en: [
        "Frosted glass",
        "No glass",
        "Extra cold"
      ]
    }
  },
  {
    id: "drk-6",
    category: "drinks",
    station: "bar",
    price: 4.5,
    tag: {
      it: "Bottiglia",
      pt: "Long Neck",
      en: "Bottle"
    },
    name: {
      it: "Heineken",
      pt: "Heineken",
      en: "Heineken"
    },
    description: {
      it: "Lager premium puro malto in bottiglia.",
      pt: "Cerveja premium puro malte long neck.",
      en: "Premium pure malt lager in a bottle."
    },
    illustrationType: "chopp",
    image: "images/bebidas/heineken.webp",
    quickNotes: {
      it: [
        "Bicchiere ghiacciato",
        "Senza bicchiere",
        "Bella fredda"
      ],
      pt: [
        "Copo congelado",
        "Sem copo",
        "Bem gelada"
      ],
      en: [
        "Frosted glass",
        "No glass",
        "Extra cold"
      ]
    }
  },
  {
    id: "drk-7",
    category: "drinks",
    station: "bar",
    price: 5.5,
    tag: {
      it: "Artigianale",
      pt: "Artesanal",
      en: "Craft"
    },
    name: {
      it: "Patagonia IPA",
      pt: "Patagonia IPA",
      en: "Patagonia IPA"
    },
    description: {
      it: "India Pale Ale aromatica e luppolata, note agrumate.",
      pt: "India Pale Ale aromática e lupulada, com notas cítricas.",
      en: "Aromatic hoppy India Pale Ale with citrus notes."
    },
    illustrationType: "chopp",
    image: "images/bebidas/patagoniaipa.webp",
    quickNotes: {
      it: [
        "Bicchiere ghiacciato",
        "Senza bicchiere",
        "Bella fredda"
      ],
      pt: [
        "Copo congelado",
        "Sem copo",
        "Bem gelada"
      ],
      en: [
        "Frosted glass",
        "No glass",
        "Extra cold"
      ]
    }
  },
  {
    id: "drk-8",
    category: "drinks",
    station: "bar",
    price: 3,
    tag: {
      it: "Lattina",
      pt: "Lata",
      en: "Can"
    },
    name: {
      it: "Coca-Cola",
      pt: "Coca-Cola",
      en: "Coca-Cola"
    },
    description: {
      it: "Lattina 350ml servita fredda con ghiaccio e limone.",
      pt: "Lata 350ml servida gelada com gelo e limão.",
      en: "350ml can served cold with ice and lemon."
    },
    illustrationType: "chopp",
    image: "images/bebidas/cocacola.jpeg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Con limone",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Com limão",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "With lemon",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-9",
    category: "drinks",
    station: "bar",
    price: 3,
    tag: {
      it: "Senza Zucchero",
      pt: "Sem Açúcar",
      en: "Zero Sugar"
    },
    name: {
      it: "Coca-Cola Zero",
      pt: "Coca-Cola Zero",
      en: "Coca-Cola Zero"
    },
    description: {
      it: "Lattina 350ml, gusto Coca-Cola senza zucchero.",
      pt: "Lata 350ml, sabor Coca-Cola sem açúcar.",
      en: "350ml can, Coca-Cola taste with zero sugar."
    },
    illustrationType: "chopp",
    image: "images/bebidas/cocazero.jpeg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Con limone",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Com limão",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "With lemon",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-10",
    category: "drinks",
    station: "bar",
    price: 3,
    tag: {
      it: "Lattina",
      pt: "Lata",
      en: "Can"
    },
    name: {
      it: "Fanta Aranciata",
      pt: "Fanta Laranja",
      en: "Fanta Orange"
    },
    description: {
      it: "Lattina 350ml all’arancia.",
      pt: "Lata 350ml sabor laranja.",
      en: "350ml orange soda can."
    },
    illustrationType: "chopp",
    image: "images/bebidas/fanatalaranja.jpeg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Con limone",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Com limão",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "With lemon",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-11",
    category: "drinks",
    station: "bar",
    price: 3,
    tag: {
      it: "Gusto Brasile",
      pt: "Sabor Brasil",
      en: "Brazilian Flavour"
    },
    name: {
      it: "Fanta Uva",
      pt: "Fanta Uva",
      en: "Fanta Grape"
    },
    description: {
      it: "Lattina 350ml all’uva, tipica del Brasile.",
      pt: "Lata 350ml sabor uva.",
      en: "350ml grape soda can, a Brazilian favourite."
    },
    illustrationType: "chopp",
    image: "images/bebidas/fantauva.jpeg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Con limone",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Com limão",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "With lemon",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-12",
    category: "drinks",
    station: "bar",
    price: 3,
    tag: {
      it: "Lattina",
      pt: "Lata",
      en: "Can"
    },
    name: {
      it: "Sprite",
      pt: "Sprite",
      en: "Sprite"
    },
    description: {
      it: "Lattina 350ml al gusto limone e lime.",
      pt: "Lata 350ml sabor limão.",
      en: "350ml lemon-lime soda can."
    },
    illustrationType: "chopp",
    image: "images/bebidas/sprite.jpeg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Con limone",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Com limão",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "With lemon",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-13",
    category: "drinks",
    station: "bar",
    price: 3.5,
    tag: {
      it: "Originale del Brasile",
      pt: "Original do Brasil",
      en: "Original from Brazil"
    },
    name: {
      it: "Guaraná Antarctica",
      pt: "Guaraná Antarctica",
      en: "Guaraná Antarctica"
    },
    description: {
      it: "La bibita brasiliana per eccellenza, al guaranà (310ml).",
      pt: "O refrigerante mais brasileiro de todos, de guaraná (310ml).",
      en: "The most Brazilian soda of all, made with guaraná (310ml)."
    },
    illustrationType: "chopp",
    image: "images/bebidas/guarana.jpeg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Con limone",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Com limão",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "With lemon",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-14",
    category: "drinks",
    station: "bar",
    price: 3.5,
    tag: {
      it: "Santa Catarina",
      pt: "Santa Catarina",
      en: "Santa Catarina"
    },
    name: {
      it: "Guaraná Pureza",
      pt: "Guaraná Pureza",
      en: "Guaraná Pureza"
    },
    description: {
      it: "Bibita al guaranà con estratto naturale, da Santa Catarina (350ml).",
      pt: "Refrigerante de guaraná com extrato natural, de Santa Catarina (350ml).",
      en: "Guaraná soda with natural extract, from Santa Catarina (350ml)."
    },
    illustrationType: "chopp",
    image: "images/bebidas/pureza.jpeg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Con limone",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Com limão",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "With lemon",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-17",
    category: "drinks",
    station: "bar",
    price: 3,
    tag: {
      it: "Succo",
      pt: "Suco",
      en: "Juice"
    },
    name: {
      it: "Del Valle Maracujá",
      pt: "Del Valle Maracujá",
      en: "Del Valle Passion Fruit"
    },
    description: {
      it: "Nettare di frutto della passione Del Valle, lattina 290ml servita fredda.",
      pt: "Néctar de maracujá Del Valle, lata 290ml servida gelada.",
      en: "Del Valle passion fruit nectar, 290ml can served cold."
    },
    illustrationType: "chopp",
    image: "images/bebidas/delvallemaracuja.jpg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-18",
    category: "drinks",
    station: "bar",
    price: 3,
    tag: {
      it: "Succo",
      pt: "Suco",
      en: "Juice"
    },
    name: {
      it: "Del Valle Uva",
      pt: "Del Valle Uva",
      en: "Del Valle Grape"
    },
    description: {
      it: "Nettare d'uva Del Valle, lattina 290ml servita fredda.",
      pt: "Néctar de uva Del Valle, lata 290ml servida gelada.",
      en: "Del Valle grape nectar, 290ml can served cold."
    },
    illustrationType: "chopp",
    image: "images/bebidas/delvalleuva.jpg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-19",
    category: "drinks",
    station: "bar",
    price: 3,
    tag: {
      it: "Succo",
      pt: "Suco",
      en: "Juice"
    },
    name: {
      it: "Del Valle Goiaba",
      pt: "Del Valle Goiaba",
      en: "Del Valle Guava"
    },
    description: {
      it: "Nettare di guava Del Valle senza zuccheri aggiunti, lattina 290ml servita fredda.",
      pt: "Néctar de goiaba Del Valle sem adição de açúcares, lata 290ml servida gelada.",
      en: "Del Valle guava nectar with no added sugar, 290ml can served cold."
    },
    illustrationType: "chopp",
    image: "images/bebidas/delvallegoiaba.jpg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-20",
    category: "drinks",
    station: "bar",
    price: 3,
    tag: {
      it: "Succo",
      pt: "Suco",
      en: "Juice"
    },
    name: {
      it: "Del Valle Pesca",
      pt: "Del Valle Pêssego",
      en: "Del Valle Peach"
    },
    description: {
      it: "Nettare di pesca Del Valle, lattina 290ml servita fredda.",
      pt: "Néctar de pêssego Del Valle, lata 290ml servida gelada.",
      en: "Del Valle peach nectar, 290ml can served cold."
    },
    illustrationType: "chopp",
    image: "images/bebidas/delvallepessego.jpg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-21",
    category: "drinks",
    station: "bar",
    price: 3,
    tag: {
      it: "Succo",
      pt: "Suco",
      en: "Juice"
    },
    name: {
      it: "Del Valle Mango",
      pt: "Del Valle Manga",
      en: "Del Valle Mango"
    },
    description: {
      it: "Nettare di mango e mela Del Valle, lattina 290ml servita fredda.",
      pt: "Néctar misto de manga e maçã Del Valle, lata 290ml servida gelada.",
      en: "Del Valle mango and apple nectar, 290ml can served cold."
    },
    illustrationType: "chopp",
    image: "images/bebidas/delvallemanga.jpg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Senza ghiaccio",
        "Senza bicchiere"
      ],
      pt: [
        "Com gelo",
        "Sem gelo",
        "Sem copo"
      ],
      en: [
        "With ice",
        "No ice",
        "No glass"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "drk-15",
    category: "drinks",
    station: "bar",
    price: 2,
    tag: {
      it: "Naturale",
      pt: "Sem Gás",
      en: "Still"
    },
    name: {
      it: "Acqua Naturale",
      pt: "Água sem Gás",
      en: "Still Water"
    },
    description: {
      it: "Acqua minerale naturale (500ml).",
      pt: "Água mineral sem gás (500ml).",
      en: "Still mineral water (500ml)."
    },
    illustrationType: "chopp",
    image: "images/bebidas/aguanormal.jpeg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Con limone",
        "A temperatura ambiente"
      ],
      pt: [
        "Com gelo",
        "Com limão",
        "Natural (sem gelar)"
      ],
      en: [
        "With ice",
        "With lemon",
        "Room temperature"
      ]
    },
    exclusiveNotes: [
      [
        0,
        2
      ]
    ]
  },
  {
    id: "drk-16",
    category: "drinks",
    station: "bar",
    price: 2,
    tag: {
      it: "Frizzante",
      pt: "Com Gás",
      en: "Sparkling"
    },
    name: {
      it: "Acqua Frizzante",
      pt: "Água com Gás",
      en: "Sparkling Water"
    },
    description: {
      it: "Acqua minerale frizzante (500ml).",
      pt: "Água mineral com gás (500ml).",
      en: "Sparkling mineral water (500ml)."
    },
    illustrationType: "chopp",
    image: "images/bebidas/aguacomgas.jpeg",
    quickNotes: {
      it: [
        "Con ghiaccio",
        "Con limone",
        "A temperatura ambiente"
      ],
      pt: [
        "Com gelo",
        "Com limão",
        "Natural (sem gelar)"
      ],
      en: [
        "With ice",
        "With lemon",
        "Room temperature"
      ]
    },
    exclusiveNotes: [
      [
        0,
        2
      ]
    ]
  },
  {
    id: "ent-1",
    category: "entradas",
    station: "kitchen",
    price: 9,
    tag: {
      it: "Classico Boteco",
      pt: "Clássico de Boteco",
      en: "Boteco Classic"
    },
    name: {
      it: "Kibe Brasiliano",
      pt: "Porção de Kibe",
      en: "Brazilian Kibe"
    },
    description: {
      it: "Crocchette croccanti di carne speziata e grano bulgur, servite con maionese e spicchi di lime (300g).",
      pt: "Kibes crocantes de carne temperada com hortelã, acompanhados de maionese e limão (300g).",
      en: "Crispy spiced beef and bulgur croquettes, served with mayonnaise and fresh lime wedges (300g)."
    },
    illustrationType: "kibe",
    image: "images/entradas/porcaokibe.webp",
    quickNotes: {
      it: [
        "Senza maionese",
        "Extra lime",
        "Salse a parte",
        "Ben croccante"
      ],
      pt: [
        "Sem maionese",
        "Limão extra",
        "Molhos à parte",
        "Bem crocante"
      ],
      en: [
        "No mayonnaise",
        "Extra lime",
        "Sauces on the side",
        "Extra crispy"
      ]
    }
  },
  {
    id: "ent-2",
    category: "entradas",
    station: "kitchen",
    price: 8.5,
    tag: {
      it: "Più Venduto",
      pt: "Mais Pedida",
      en: "Best Seller"
    },
    name: {
      it: "Coxinha di Pollo",
      pt: "Porção de Coxinha",
      en: "Chicken Coxinha"
    },
    description: {
      it: "Gocce dorate ripiene di pollo sfilacciato cremoso, servite con maionese e ketchup (320g).",
      pt: "Coxinhas douradas e crocantes de frango desfiado, acompanhadas de maionese e ketchup (320g).",
      en: "Golden teardrop croquettes filled with seasoned shredded chicken, served with mayonnaise and ketchup (320g)."
    },
    illustrationType: "coxinha",
    image: "images/entradas/porcaocoxinha.jpeg",
    quickNotes: {
      it: [
        "Senza maionese",
        "Senza ketchup",
        "Salse a parte",
        "Ben croccante"
      ],
      pt: [
        "Sem maionese",
        "Sem ketchup",
        "Molhos à parte",
        "Bem crocante"
      ],
      en: [
        "No mayonnaise",
        "No ketchup",
        "Sauces on the side",
        "Extra crispy"
      ]
    }
  },
  {
    id: "ent-3",
    category: "entradas",
    station: "kitchen",
    price: 8.5,
    tag: {
      it: "Formaggio Filante",
      pt: "Queijo Derretido",
      en: "Melted Cheese"
    },
    name: {
      it: "Palline di Formaggio (Bolinha de Queijo)",
      pt: "Bolinha de Queijo",
      en: "Cheese Balls (Bolinha de Queijo)"
    },
    description: {
      it: "Bocconcini dorati e croccanti ripieni di formaggio filante, serviti con maionese e ketchup (300g).",
      pt: "Bolinhas douradas e crocantes recheadas com queijo derretido, acompanhadas de maionese e ketchup (300g).",
      en: "Golden crispy bites filled with melted cheese, served with mayonnaise and ketchup (300g)."
    },
    illustrationType: "bolinhaqueijo",
    image: "images/entradas/porcaobolinhadqueijo.webp",
    quickNotes: {
      it: [
        "Senza maionese",
        "Senza ketchup",
        "Salse a parte",
        "Ben croccante"
      ],
      pt: [
        "Sem maionese",
        "Sem ketchup",
        "Molhos à parte",
        "Bem crocante"
      ],
      en: [
        "No mayonnaise",
        "No ketchup",
        "Sauces on the side",
        "Extra crispy"
      ]
    }
  },
  {
    id: "ent-4",
    category: "entradas",
    station: "kitchen",
    price: 7.5,
    tag: {
      it: "Senza Glutine",
      pt: "Sem Glúten",
      en: "Gluten Free"
    },
    name: {
      it: "Polenta Fritta Croccante",
      pt: "Polenta Frita",
      en: "Crispy Fried Polenta"
    },
    description: {
      it: "Bastoncini di polenta dorati e croccanti fuori, morbidi dentro, serviti con ketchup (350g).",
      pt: "Palitos de polenta dourados e crocantes por fora, macios por dentro, acompanhados de ketchup (350g).",
      en: "Golden polenta sticks crispy on the outside and soft inside, served with ketchup (350g)."
    },
    illustrationType: "polenta",
    image: "images/entradas/polentafritacomket.jpg",
    quickNotes: {
      it: [
        "Senza ketchup",
        "Ketchup a parte",
        "Ben croccante",
        "Poco sale"
      ],
      pt: [
        "Sem ketchup",
        "Ketchup à parte",
        "Bem crocante",
        "Pouco sal"
      ],
      en: [
        "No ketchup",
        "Ketchup on the side",
        "Extra crispy",
        "Light salt"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "ent-5",
    category: "entradas",
    station: "kitchen",
    price: 9.5,
    tag: {
      it: "Speciale Casa",
      pt: "Especial da Casa",
      en: "House Special"
    },
    name: {
      it: "Dadinhos di Tapioca e Formaggio",
      pt: "Dadinho de Tapioca",
      en: "Tapioca Cheese Cubes (Dadinho)"
    },
    description: {
      it: "Cubetti croccanti di tapioca e formaggio coalho, serviti con confettura piccante di peperoncino (250g).",
      pt: "Cubinhos crocantes de tapioca com queijo coalho, acompanhados de geleia de pimenta (250g).",
      en: "Crispy tapioca and coalho cheese cubes, served with sweet & spicy chili jam (250g)."
    },
    illustrationType: "dadinho",
    image: "images/entradas/dadinho-de-tapioca.webp",
    quickNotes: {
      it: [
        "Senza confettura",
        "Confettura a parte",
        "Extra confettura",
        "Ben croccante"
      ],
      pt: [
        "Sem geleia",
        "Geleia à parte",
        "Geleia extra",
        "Bem crocante"
      ],
      en: [
        "No chili jam",
        "Chili jam on the side",
        "Extra chili jam",
        "Extra crispy"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1,
        2
      ]
    ]
  },
  {
    id: "ent-6",
    category: "entradas",
    station: "kitchen",
    price: 7,
    tag: {
      it: "Da Condividere",
      pt: "Para Compartilhar",
      en: "To Share"
    },
    name: {
      it: "Patate Rustiche (Batata Frita)",
      pt: "Batata Frita Canoa",
      en: "Seasoned Potato Wedges (Batata Frita)"
    },
    description: {
      it: "Spicchi di patate dorate e speziate, serviti con ketchup e maionese (400g).",
      pt: "Batatas rústicas douradas e crocantes, acompanhadas de ketchup e maionese (400g).",
      en: "Golden crispy seasoned potato wedges, served with ketchup and mayonnaise (400g)."
    },
    illustrationType: "batata",
    image: "images/entradas/batatacanoacommaio.jpeg",
    quickNotes: {
      it: [
        "Senza maionese",
        "Senza ketchup",
        "Salse a parte",
        "Poco sale"
      ],
      pt: [
        "Sem maionese",
        "Sem ketchup",
        "Molhos à parte",
        "Pouco sal"
      ],
      en: [
        "No mayonnaise",
        "No ketchup",
        "Sauces on the side",
        "Light salt"
      ]
    }
  },
  {
    id: "ent-7",
    category: "entradas",
    station: "kitchen",
    price: 7,
    tag: {
      it: "Senza Glutine",
      pt: "Sem Glúten",
      en: "Gluten Free"
    },
    name: {
      it: "Manioca Fritta (Aipim Frito)",
      pt: "Aipim Frito",
      en: "Fried Cassava (Aipim Frito)"
    },
    description: {
      it: "Bastoni di manioca cotti e poi fritti, croccanti fuori e burrosi dentro, serviti con senape e ketchup (400g).",
      pt: "Aipim cozido e frito em palitos, crocante por fora e amanteigado por dentro, com mostarda e ketchup (400g).",
      en: "Cassava sticks boiled then fried, crispy outside and buttery inside, served with mustard and ketchup (400g)."
    },
    illustrationType: "batata",
    image: "images/entradas/aipimfrito.jpg",
    quickNotes: {
      it: [
        "Senza senape",
        "Senza ketchup",
        "Salse a parte",
        "Poco sale"
      ],
      pt: [
        "Sem mostarda",
        "Sem ketchup",
        "Molhos à parte",
        "Pouco sal"
      ],
      en: [
        "No mustard",
        "No ketchup",
        "Sauces on the side",
        "Light salt"
      ]
    }
  },
  {
    id: "ent-8",
    category: "entradas",
    station: "kitchen",
    price: 7.5,
    tag: {
      it: "Ricetta della Nonna",
      pt: "Receita de Vó",
      en: "Grandma's Recipe"
    },
    name: {
      it: "Polpettine di Riso (Bolinho de Arroz)",
      pt: "Bolinho de Arroz",
      en: "Rice Fritters (Bolinho de Arroz)"
    },
    description: {
      it: "12 polpettine di riso con formaggio, prezzemolo ed erba cipollina, servite con maionese all'aglio (280g).",
      pt: "12 bolinhos de arroz com queijo, salsinha e cebolinha, acompanhados de maionese de alho (280g).",
      en: "12 rice fritters with cheese, parsley and chives, served with garlic mayonnaise (280g)."
    },
    illustrationType: "bolinhaqueijo",
    image: "images/entradas/bolinhodearroz.jpg",
    quickNotes: {
      it: [
        "Senza maionese",
        "Maionese a parte",
        "Ben croccante"
      ],
      pt: [
        "Sem maionese",
        "Maionese à parte",
        "Bem crocante"
      ],
      en: [
        "No mayonnaise",
        "Mayonnaise on the side",
        "Extra crispy"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "ent-9",
    category: "entradas",
    station: "kitchen",
    price: 8.5,
    tag: {
      it: "Tipico Carioca",
      pt: "Típico Carioca",
      en: "Rio Classic"
    },
    name: {
      it: "Polpette di Fagioli Neri (Bolinho de Feijão)",
      pt: "Bolinho de Feijão",
      en: "Black Bean Fritters (Bolinho de Feijão)"
    },
    description: {
      it: "4 polpette impanate di fagioli neri ripiene di cavolo saltato e pancetta, il sapore della feijoada in un boccone (360g).",
      pt: "4 bolinhos empanados de feijão preto recheados com couve refogada e bacon, o sabor da feijoada numa mordida (360g).",
      en: "4 breaded black bean fritters filled with sautéed collards and bacon, feijoada flavour in one bite (360g)."
    },
    illustrationType: "coxinha",
    image: "images/entradas/bolinhodefeijao.jpg",
    quickNotes: {
      it: [
        "Senza pancetta",
        "Extra lime",
        "Con salsa piccante",
        "Ben croccante"
      ],
      pt: [
        "Sem bacon",
        "Limão extra",
        "Com molho de pimenta",
        "Bem crocante"
      ],
      en: [
        "No bacon",
        "Extra lime",
        "With hot sauce",
        "Extra crispy"
      ]
    }
  },
  {
    id: "ent-10",
    category: "entradas",
    station: "kitchen",
    price: 8,
    tag: {
      it: "Croccante",
      pt: "Pururuca",
      en: "Crackling"
    },
    name: {
      it: "Ciccioli di Maiale (Torresmo)",
      pt: "Torresmo com Limão",
      en: "Pork Crackling (Torresmo)"
    },
    description: {
      it: "Cubetti di pancetta di maiale fritti fino a diventare dorati e scrocchianti, serviti con lime fresco (250g).",
      pt: "Torresmo de barriga suína frito até ficar dourado e pururuca, servido com limão (250g).",
      en: "Pork belly cubes fried until golden and puffed, served with fresh lime (250g)."
    },
    illustrationType: "kibe",
    image: "images/entradas/torresmocomlimao.jpg",
    quickNotes: {
      it: [
        "Extra lime",
        "Poco sale",
        "Con salsa piccante",
        "Extra croccante"
      ],
      pt: [
        "Limão extra",
        "Pouco sal",
        "Com molho de pimenta",
        "Bem pururuca"
      ],
      en: [
        "Extra lime",
        "Light salt",
        "With hot sauce",
        "Extra crunchy"
      ]
    }
  },
  {
    id: "ent-11",
    category: "entradas",
    station: "kitchen",
    price: 11,
    tag: {
      it: "Da Condividere",
      pt: "Para Compartilhar",
      en: "To Share"
    },
    name: {
      it: "Pollo a Pezzetti (Frango a Passarinho)",
      pt: "Frango a Passarinho",
      en: "Garlic Fried Chicken Bites (Frango a Passarinho)"
    },
    description: {
      it: "Pezzi di pollo con l'osso marinati in aglio e lime, fritti e dorati, serviti su lattuga con salsa piccante (500g).",
      pt: "Frango em pedaços com osso, marinado no alho e limão, frito e dourado, servido na alface com molho de pimenta (500g).",
      en: "Bone-in chicken pieces marinated in garlic and lime, fried golden, served on lettuce with hot sauce (500g)."
    },
    illustrationType: "coxinha",
    image: "images/principal/frangoapassarinho.jpg",
    quickNotes: {
      it: [
        "Senza salsa piccante",
        "Salsa a parte",
        "Extra aglio fritto",
        "Senza lattuga"
      ],
      pt: [
        "Sem molho de pimenta",
        "Molho à parte",
        "Alho frito extra",
        "Sem alface"
      ],
      en: [
        "No hot sauce",
        "Sauce on the side",
        "Extra fried garlic",
        "No lettuce"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "ent-12",
    category: "entradas",
    station: "kitchen",
    price: 18,
    tag: {
      it: "Per 2-3 Persone",
      pt: "Serve 2-3 Pessoas",
      en: "Serves 2-3"
    },
    name: {
      it: "Tagliere Misto del Boteco",
      pt: "Porção Mista na Chapa",
      en: "Mixed Boteco Platter"
    },
    description: {
      it: "Piastra con manzo, salsiccia calabrese e pollo saltati, cipolla stufata e patatine fritte (900g).",
      pt: "Chapa com carne, linguiça calabresa e frango acebolados, servida com batata frita (900g).",
      en: "Sizzling plate with beef, calabresa sausage and chicken with sautéed onions and fries (900g)."
    },
    illustrationType: "batata",
    image: "images/principal/porcaomistacarnelinguicaefrangocomcebolaebatatafr.jpg",
    quickNotes: {
      it: [
        "Senza cipolla",
        "Senza salsiccia",
        "Patatine a parte",
        "Carne ben cotta"
      ],
      pt: [
        "Sem cebola",
        "Sem linguiça",
        "Batata à parte",
        "Carne bem passada"
      ],
      en: [
        "No onions",
        "No sausage",
        "Fries on the side",
        "Meat well done"
      ]
    }
  },
  {
    id: "plt-2",
    category: "plates",
    station: "kitchen",
    price: 19.5,
    tag: {
      it: "Tradizione",
      pt: "Tradição",
      en: "Traditional"
    },
    name: {
      it: "Feijoada Completa do Boteco",
      pt: "Feijoada Completa do Boteco",
      en: "Traditional Boteco Feijoada"
    },
    description: {
      it: "Stufato di fagioli neri con carni affumicate, riso bianco, cavolo saltato, farofa e arancia.",
      pt: "Feijão preto cozido lentamente com carnes nobres, arroz, couve refogada, farofa e laranja.",
      en: "Slow-simmered black bean stew with smoked meats, white rice, sautéed collards, and orange."
    },
    illustrationType: "feijoada",
    image: "images/principal/feijoadaindividualcomacompanhamentos.jpg",
    quickNotes: {
      it: [
        "Senza farofa",
        "Senza cavolo",
        "Senza arancia",
        "Riso a parte"
      ],
      pt: [
        "Sem farofa",
        "Sem couve",
        "Sem laranja",
        "Arroz à parte"
      ],
      en: [
        "No farofa",
        "No collard greens",
        "No orange",
        "Rice on the side"
      ]
    }
  },
  {
    id: "plt-5",
    category: "plates",
    station: "kitchen",
    price: 16,
    tag: {
      it: "Tipico Nordeste",
      pt: "Típico Nordestino",
      en: "Northeastern Classic"
    },
    name: {
      it: "Escondidinho di Carne Seca",
      pt: "Escondidinho de Carne Seca",
      en: "Escondidinho with Dried Beef"
    },
    description: {
      it: "Carne seca sfilacciata sotto una crema di manioca gratinata al formaggio.",
      pt: "Carne seca desfiada coberta com purê de mandioca gratinado com queijo.",
      en: "Shredded dried beef under a cheesy gratinated cassava purée."
    },
    illustrationType: "parmegiana",
    image: "images/principal/escondidinhocarneseca.webp",
    quickNotes: {
      it: [
        "Senza vinaigrette",
        "Poco formaggio",
        "Ben gratinato"
      ],
      pt: [
        "Sem vinagrete",
        "Pouco queijo",
        "Bem gratinado"
      ],
      en: [
        "No vinaigrette",
        "Less cheese",
        "Extra golden crust"
      ]
    }
  },
  {
    id: "plt-6",
    category: "plates",
    station: "kitchen",
    price: 14,
    tag: {
      it: "Burger",
      pt: "Burger",
      en: "Burger"
    },
    name: {
      it: "Hamburger Bacon",
      pt: "Hambúrguer com Bacon",
      en: "Bacon Burger"
    },
    description: {
      it: "Hamburger di manzo da 180g con bacon croccante e formaggio fuso, nel pane brioche.",
      pt: "Hambúrguer bovino de 180g com bacon crocante e queijo derretido no pão brioche.",
      en: "180g beef patty with crispy bacon and melted cheese in a brioche bun."
    },
    illustrationType: "parmegiana",
    image: "images/principal/hamburguercombacon.jpeg",
    quickNotes: {
      it: [
        "Carne al sangue",
        "Carne media",
        "Carne ben cotta",
        "Senza formaggio",
        "Bacon extra croccante"
      ],
      pt: [
        "Carne mal passada",
        "Carne ao ponto",
        "Carne bem passada",
        "Sem queijo",
        "Bacon bem crocante"
      ],
      en: [
        "Rare",
        "Medium",
        "Well done",
        "No cheese",
        "Extra crispy bacon"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1,
        2
      ]
    ]
  },
  {
    id: "plt-7",
    category: "plates",
    station: "kitchen",
    price: 14,
    tag: {
      it: "Burger",
      pt: "Burger",
      en: "Burger"
    },
    name: {
      it: "Hamburger Cipolla Caramellata",
      pt: "Hambúrguer com Cebola Caramelizada",
      en: "Caramelized Onion Burger"
    },
    description: {
      it: "Hamburger di manzo da 180g con cipolla caramellata e formaggio fuso.",
      pt: "Hambúrguer bovino de 180g com cebola caramelizada e queijo derretido.",
      en: "180g beef patty with caramelized onions and melted cheese."
    },
    illustrationType: "parmegiana",
    image: "images/principal/hamburguercebolacaram.jpeg",
    quickNotes: {
      it: [
        "Carne al sangue",
        "Carne media",
        "Carne ben cotta",
        "Senza formaggio",
        "Cipolla a parte"
      ],
      pt: [
        "Carne mal passada",
        "Carne ao ponto",
        "Carne bem passada",
        "Sem queijo",
        "Cebola à parte"
      ],
      en: [
        "Rare",
        "Medium",
        "Well done",
        "No cheese",
        "Onions on the side"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1,
        2
      ]
    ]
  },
  {
    id: "plt-8",
    category: "plates",
    station: "kitchen",
    price: 15,
    tag: {
      it: "Burger",
      pt: "Burger",
      en: "Burger"
    },
    name: {
      it: "Hamburger Formaggio Impanato",
      pt: "Hambúrguer com Queijo à Milanesa",
      en: "Breaded Cheese Burger"
    },
    description: {
      it: "Hamburger di manzo da 200g con formaggio impanato e fritto.",
      pt: "Hambúrguer bovino de 200g com queijo empanado à milanesa.",
      en: "200g beef patty topped with crispy breaded fried cheese."
    },
    illustrationType: "parmegiana",
    image: "images/principal/hamburguercomqueijomilanesa.webp",
    quickNotes: {
      it: [
        "Carne al sangue",
        "Carne media",
        "Carne ben cotta",
        "Formaggio a parte"
      ],
      pt: [
        "Carne mal passada",
        "Carne ao ponto",
        "Carne bem passada",
        "Queijo à parte"
      ],
      en: [
        "Rare",
        "Medium",
        "Well done",
        "Cheese on the side"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1,
        2
      ]
    ]
  },
  {
    id: "plt-9",
    category: "plates",
    station: "kitchen",
    price: 13,
    tag: {
      it: "Burger",
      pt: "Burger",
      en: "Burger"
    },
    name: {
      it: "Hamburger Insalata",
      pt: "Hambúrguer Salada",
      en: "Salad Burger"
    },
    description: {
      it: "Hamburger di manzo da 150g con lattuga, pomodoro e formaggio.",
      pt: "Hambúrguer bovino de 150g com alface, tomate e queijo.",
      en: "150g beef patty with lettuce, tomato and cheese."
    },
    illustrationType: "parmegiana",
    image: "images/principal/hamburguersalada.jpeg",
    quickNotes: {
      it: [
        "Carne al sangue",
        "Carne media",
        "Carne ben cotta",
        "Senza pomodoro",
        "Senza lattuga",
        "Senza formaggio"
      ],
      pt: [
        "Carne mal passada",
        "Carne ao ponto",
        "Carne bem passada",
        "Sem tomate",
        "Sem alface",
        "Sem queijo"
      ],
      en: [
        "Rare",
        "Medium",
        "Well done",
        "No tomato",
        "No lettuce",
        "No cheese"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1,
        2
      ]
    ]
  },
  {
    id: "plt-10",
    category: "plates",
    station: "kitchen",
    price: 18,
    tag: {
      it: "Frutti di Mare",
      pt: "Frutos do Mar",
      en: "Seafood"
    },
    name: {
      it: "Escondidinho di Gamberi",
      pt: "Escondidinho de Camarão",
      en: "Shrimp Escondidinho"
    },
    description: {
      it: "Gamberi saltati con pomodoro e coriandolo sotto una crema di manioca al catupiry, gratinata al forno (450g).",
      pt: "Camarão refogado com tomate e coentro sob purê de mandioca com catupiry, gratinado no forno (450g).",
      en: "Shrimp sautéed with tomato and coriander under a catupiry cassava purée, oven-gratinated (450g)."
    },
    illustrationType: "parmegiana",
    image: "images/principal/escondidinhocamarao.jpg",
    quickNotes: {
      it: [
        "Senza coriandolo",
        "Poco formaggio",
        "Ben gratinato"
      ],
      pt: [
        "Sem coentro",
        "Pouco queijo",
        "Bem gratinado"
      ],
      en: [
        "No coriander",
        "Less cheese",
        "Extra golden crust"
      ]
    }
  },
  {
    id: "plt-11",
    category: "plates",
    station: "kitchen",
    price: 15,
    tag: {
      it: "Cremoso",
      pt: "Cremoso",
      en: "Creamy"
    },
    name: {
      it: "Escondidinho di Pollo e Requeijão",
      pt: "Escondidinho de Frango com Requeijão",
      en: "Chicken & Requeijão Escondidinho"
    },
    description: {
      it: "Pollo sfilacciato con crema di formaggio requeijão sotto un purè di manioca gratinato con mozzarella (420g).",
      pt: "Frango desfiado com requeijão cremoso sob purê de mandioca gratinado com mussarela (420g).",
      en: "Shredded chicken with creamy requeijão cheese under a cassava purée gratinated with mozzarella (420g)."
    },
    illustrationType: "parmegiana",
    image: "images/principal/escondidinhofrangoerequeijao.avif",
    quickNotes: {
      it: [
        "Senza mozzarella",
        "Extra requeijão",
        "Ben gratinato"
      ],
      pt: [
        "Sem mussarela",
        "Requeijão extra",
        "Bem gratinado"
      ],
      en: [
        "No mozzarella",
        "Extra requeijão",
        "Extra golden crust"
      ]
    }
  },
  {
    id: "plt-12",
    category: "plates",
    station: "kitchen",
    price: 13,
    tag: {
      it: "Alla Brace",
      pt: "Na Brasa",
      en: "Chargrilled"
    },
    name: {
      it: "Spiedini di Manzo con Farofa",
      pt: "Espetinho de Carne com Farofa",
      en: "Beef Skewers with Farofa"
    },
    description: {
      it: "3 spiedini di controfiletto alla brace (360g di carne), serviti con farofa e vinaigrette brasiliana.",
      pt: "3 espetinhos de contrafilé na brasa (360g de carne), acompanhados de farofa e vinagrete.",
      en: "3 chargrilled sirloin skewers (360g of meat), served with farofa and Brazilian vinaigrette."
    },
    illustrationType: "feijoada",
    image: "images/principal/espetinhodecarnecomfarofa.jpg",
    quickNotes: {
      it: [
        "Carne al sangue",
        "Carne media",
        "Carne ben cotta",
        "Senza farofa",
        "Senza vinaigrette"
      ],
      pt: [
        "Carne mal passada",
        "Carne ao ponto",
        "Carne bem passada",
        "Sem farofa",
        "Sem vinagrete"
      ],
      en: [
        "Rare",
        "Medium",
        "Well done",
        "No farofa",
        "No vinaigrette"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1,
        2
      ]
    ]
  },
  {
    id: "plt-13",
    category: "plates",
    station: "kitchen",
    price: 11,
    tag: {
      it: "Leggero",
      pt: "Leve",
      en: "Light"
    },
    name: {
      it: "Spiedini di Pollo con Farofa",
      pt: "Espetinho de Frango com Farofa",
      en: "Chicken Skewers with Farofa"
    },
    description: {
      it: "3 spiedini di petto di pollo marinato alle erbe (330g), alla brace, serviti con farofa e vinaigrette brasiliana.",
      pt: "3 espetinhos de peito de frango marinado em ervas (330g), na brasa, com farofa e vinagrete.",
      en: "3 herb-marinated chicken breast skewers (330g), chargrilled, served with farofa and Brazilian vinaigrette."
    },
    illustrationType: "feijoada",
    image: "images/principal/espetinhofrangocomfarofa.jpg",
    quickNotes: {
      it: [
        "Senza farofa",
        "Senza vinaigrette",
        "Ben dorato",
        "Con salsa piccante"
      ],
      pt: [
        "Sem farofa",
        "Sem vinagrete",
        "Bem douradinho",
        "Com molho de pimenta"
      ],
      en: [
        "No farofa",
        "No vinaigrette",
        "Extra golden",
        "With hot sauce"
      ]
    }
  },
  {
    id: "plt-14",
    category: "plates",
    station: "kitchen",
    price: 11,
    tag: {
      it: "Da Churrasco",
      pt: "De Churrasco",
      en: "BBQ Favourite"
    },
    name: {
      it: "Spiedini di Cuori di Pollo con Farofa",
      pt: "Espetinho de Coração com Farofa",
      en: "Chicken Heart Skewers with Farofa"
    },
    description: {
      it: "3 spiedini di cuori di pollo con aglio e sale grosso (300g), alla brace, serviti con farofa e vinaigrette.",
      pt: "3 espetinhos de coração de frango com alho e sal grosso (300g), na brasa, com farofa e vinagrete.",
      en: "3 chicken heart skewers with garlic and rock salt (300g), chargrilled, served with farofa and vinaigrette."
    },
    illustrationType: "feijoada",
    image: "images/principal/espetinhodecoracaocomfarofa.jpg",
    quickNotes: {
      it: [
        "Senza farofa",
        "Senza vinaigrette",
        "Ben cotto",
        "Extra lime"
      ],
      pt: [
        "Sem farofa",
        "Sem vinagrete",
        "Bem passado",
        "Limão extra"
      ],
      en: [
        "No farofa",
        "No vinaigrette",
        "Well done",
        "Extra lime"
      ]
    }
  },
  {
    id: "plt-15",
    category: "plates",
    station: "kitchen",
    price: 12.5,
    tag: {
      it: "Succoso",
      pt: "Suculento",
      en: "Juicy"
    },
    name: {
      it: "Spiedini di Costine di Maiale con Farofa",
      pt: "Espetinho de Costelinha Suína com Farofa",
      en: "Pork Rib Skewers with Farofa"
    },
    description: {
      it: "3 spiedini di costine di maiale marinate al lime e aglio (380g), alla brace, serviti con farofa e vinaigrette.",
      pt: "3 espetinhos de costelinha suína marinada no limão e alho (380g), na brasa, com farofa e vinagrete.",
      en: "3 pork rib skewers marinated in lime and garlic (380g), chargrilled, served with farofa and vinaigrette."
    },
    illustrationType: "feijoada",
    image: "images/principal/espetinhocostelinhasuinacomfarofa.jpg",
    quickNotes: {
      it: [
        "Senza farofa",
        "Senza vinaigrette",
        "Ben dorato",
        "Con salsa barbecue"
      ],
      pt: [
        "Sem farofa",
        "Sem vinagrete",
        "Bem douradinho",
        "Com molho barbecue"
      ],
      en: [
        "No farofa",
        "No vinaigrette",
        "Extra golden",
        "With BBQ sauce"
      ]
    }
  },
  {
    id: "plt-16",
    category: "plates",
    station: "kitchen",
    price: 14,
    tag: {
      it: "Un Po' di Tutto",
      pt: "Um Pouco de Tudo",
      en: "A Bit of Everything"
    },
    name: {
      it: "Spiedini Misti con Farofa",
      pt: "Espetinho Misto com Farofa",
      en: "Mixed Skewers with Farofa"
    },
    description: {
      it: "3 spiedini con manzo, maiale e salsiccia calabrese alternati (400g), alla brace, serviti con farofa e vinaigrette.",
      pt: "3 espetinhos intercalando carne bovina, suína e linguiça calabresa (400g), na brasa, com farofa e vinagrete.",
      en: "3 skewers alternating beef, pork and calabresa sausage (400g), chargrilled, served with farofa and vinaigrette."
    },
    illustrationType: "feijoada",
    image: "images/principal/espetinhomisto.jpg",
    quickNotes: {
      it: [
        "Carne al sangue",
        "Carne media",
        "Carne ben cotta",
        "Senza salsiccia",
        "Senza farofa"
      ],
      pt: [
        "Carne mal passada",
        "Carne ao ponto",
        "Carne bem passada",
        "Sem linguiça",
        "Sem farofa"
      ],
      en: [
        "Rare",
        "Medium",
        "Well done",
        "No sausage",
        "No farofa"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1,
        2
      ]
    ]
  },
  {
    id: "dst-1",
    category: "desserts",
    station: "kitchen",
    price: 6.5,
    tag: {
      it: "Fatto in Casa",
      pt: "Caseiro",
      en: "Homemade"
    },
    name: {
      it: "Pudim de Leite Condensado",
      pt: "Pudim de Leite Condensado",
      en: "Brazilian Caramel Flan"
    },
    description: {
      it: "Soffice budino al latte condensato con salsa al caramello ambrato.",
      pt: "Clássico pudim lisinho e cremoso com calda dourada de caramelo.",
      en: "Silky condensed milk flan bathed in rich golden amber caramel syrup."
    },
    illustrationType: "pudim",
    image: "images/sobremesa/pudim.jpeg",
    quickNotes: {
      it: [
        "Extra caramello",
        "Caramello a parte",
        "Due cucchiaini"
      ],
      pt: [
        "Calda extra",
        "Calda à parte",
        "Duas colheres"
      ],
      en: [
        "Extra caramel",
        "Caramel on the side",
        "Two spoons"
      ]
    },
    exclusiveNotes: [
      [
        0,
        1
      ]
    ]
  },
  {
    id: "dst-2",
    category: "desserts",
    station: "kitchen",
    price: 7,
    tag: {
      it: "Icona Brasiliana",
      pt: "Ícone Brasileiro",
      en: "Iconic Sweet"
    },
    name: {
      it: "Trio di Brigadeiro Gourmet",
      pt: "Trio de Brigadeiro Gourmet",
      en: "Gourmet Brigadeiro Trio"
    },
    description: {
      it: "Tre tartufi cremosi al cioccolato belga fondente, cocco tostato e pistacchio.",
      pt: "Três brigadeiros cremosos: chocolate belga, coco queimado e pistache.",
      en: "Three rich chocolate fudge truffles: Belgian dark chocolate, toasted coconut, and pistachio."
    },
    illustrationType: "brigadeiro",
    image: "images/sobremesa/brigadeiro.webp",
    quickNotes: {
      it: [
        "Solo cioccolato",
        "Senza pistacchio",
        "Senza cocco"
      ],
      pt: [
        "Só chocolate",
        "Sem pistache",
        "Sem coco"
      ],
      en: [
        "Chocolate only",
        "No pistachio",
        "No coconut"
      ]
    }
  },
  {
    id: "dst-4",
    category: "desserts",
    station: "kitchen",
    price: 6,
    tag: {
      it: "Fatto in Casa",
      pt: "Caseiro",
      en: "Homemade"
    },
    name: {
      it: "Torta di Carote con Cioccolato",
      pt: "Bolo de Cenoura com Chocolate",
      en: "Carrot Cake with Chocolate"
    },
    description: {
      it: "Soffice torta di carote brasiliana con copertura al cioccolato.",
      pt: "Bolo de cenoura fofinho com cobertura de chocolate.",
      en: "Fluffy Brazilian carrot cake with chocolate topping."
    },
    illustrationType: "pudim",
    image: "images/sobremesa/bolodecenoura.jpg",
    quickNotes: {
      it: [
        "Extra cioccolato",
        "Senza copertura",
        "Due cucchiaini"
      ],
      pt: [
        "Chocolate extra",
        "Sem cobertura",
        "Duas colheres"
      ],
      en: [
        "Extra chocolate",
        "No topping",
        "Two spoons"
      ]
    }
  }
];

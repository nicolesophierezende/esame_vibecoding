import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Bell,
  Receipt,
  ShoppingBag,
  Plus,
  Minus,
  CheckCircle2,
  ChefHat,
  Wine,
  UtensilsCrossed,
  Flame,
  IceCream,
  X,
  Clock,
  Check,
  Monitor,
  ArrowRight,
  SlidersHorizontal,
  Sun,
  Moon
} from 'lucide-react';

// ============================================================================
// 1. TRANSLATIONS & LOCALIZATION (IT / PT / EN)
// ============================================================================
const TRANSLATIONS = {
  it: {
    brandSubtitle: 'Boteco Brasileiro',
    table: 'Tavolo',
    changeTable: 'Cambia Tavolo',
    searchPlaceholder: 'Cerca nel menu...',
    callWaiter: 'Chiama Cameriere',
    waiterCalledTitle: 'Cameriere Avvisato!',
    waiterCalledDesc: 'Un membro dello staff sta arrivando al Tavolo',
    bill: 'Conto',
    bag: 'Ordine',
    stationMonitor: 'Monitor Cucina / Bar',
    stationMonitorShort: 'Cucina & Bar',
    lightMode: 'Modalità Chiara',
    darkMode: 'Modalità Scura',
    categories: {
      drinks: {
        name: 'Bevande',
        short: 'Bevande',
        stationLabel: 'Bar',
        bannerTitle: 'BEVANDE & CHOPP GELATO',
        bannerDesc: 'Caipirinha artigianale, birra alla spina ghiacciata e analcolici tropicali.'
      },
      entradas: {
        name: 'Antipasti',
        short: 'Antipasti',
        stationLabel: 'Cucina',
        bannerTitle: 'ANTIPASTI DA BOTECO',
        bannerDesc: 'Classici stuzzichini brasiliani caldi e croccanti perfetti da condividere.'
      },
      plates: {
        name: 'Piatti Principali',
        short: 'Piatti',
        stationLabel: 'Cucina',
        bannerTitle: 'PIATTI PRINCIPALI',
        bannerDesc: 'Tagli alla piastra, Feijoada tradizionale e sapori autentici del Brasile.'
      },
      desserts: {
        name: 'Dolci',
        short: 'Dolci',
        stationLabel: 'Cucina',
        bannerTitle: 'DOLCI BRASILIANI',
        bannerDesc: 'Chiudi in dolcezza con i nostri dessert artigianali fatti in casa.'
      }
    },
    optionsCount: 'opzioni',
    addToOrder: 'Aggiungi',
    customizeTitle: 'Personalizza Piatto',
    notesLabel: 'Note per la preparazione (es. senza ghiaccio, ben cotto...)',
    notesPlaceholder: 'Scrivi qui eventuali richieste...',
    quickNotes: ['Senza ghiaccio', 'Poco zucchero', 'Ben cotto', 'Senza cipolla', 'Extra lime'],
    confirmAdd: 'Aggiungi all’Ordine',
    cartTitle: 'Il Tuo Ordine',
    cartEmpty: 'Il tuo carrello è ancora vuoto.',
    cartEmptySub: 'Esplora le categorie a sinistra e aggiungi drink o piatti.',
    barGroupTitle: 'Destinazione: BAR (Bevande)',
    kitchenGroupTitle: 'Destinazione: CUCINA (Piatti & Sfizi)',
    total: 'Totale',
    sendOrderBtn: 'Invia Ordine',
    orderSentTitle: 'Ordine Inviato con Successo!',
    orderSentBar: 'Inviato al Bar',
    orderSentKitchen: 'Inviato alla Cucina',
    itemsWord: 'articoli',
    itemWord: 'articolo',
    billTitle: 'Conto del Tavolo',
    billEmpty: 'Nessun ordine confermato finora per questo tavolo.',
    statusPreparing: 'In preparazione',
    statusReady: 'Pronto / Servito',
    requestBillBtn: 'Richiesta Conto al Tavolo',
    billRequestedToast: 'Richiesta del conto inviata al cameriere!',
    kdsTitle: 'Sistema Smistamento Comande (KDS)',
    kdsSubtitle: 'Le comande vengono separate automaticamente: il Bar vede solo i Drink, la Cucina solo Entradas, Piatti e Dolci.',
    barScreenTitle: 'SCHERMO BAR',
    barScreenSub: 'Solo Drink & Bevande • Nessun piatto cucina visibile',
    kitchenScreenTitle: 'SCHERMO CUCINA',
    kitchenScreenSub: 'Solo Entradas, Piatti & Dolci • Nessun drink visibile',
    noPendingOrders: 'Nessuna comanda in coda',
    markReady: 'Segna Pronto',
    completedBadge: 'Pronto',
    noSearchResults: 'Nessun prodotto trovato per la tua ricerca.',
    resetSearch: 'Mostra tutto'
  },
  pt: {
    brandSubtitle: 'Boteco Brasileiro',
    table: 'Mesa',
    changeTable: 'Trocar Mesa',
    searchPlaceholder: 'Buscar no cardápio...',
    callWaiter: 'Chamar Garçom',
    waiterCalledTitle: 'Garçom Chamado!',
    waiterCalledDesc: 'Nossa equipe já está indo até a Mesa',
    bill: 'Conta',
    bag: 'Sacola',
    stationMonitor: 'Monitor Cozinha / Bar',
    stationMonitorShort: 'Cozinha & Bar',
    lightMode: 'Modo Claro',
    darkMode: 'Modo Escuro',
    categories: {
      drinks: {
        name: 'Bebidas',
        short: 'Bebidas',
        stationLabel: 'Bar',
        bannerTitle: 'BEBIDAS & CHOPP GELADO',
        bannerDesc: 'Caipirinhas artesanais, chopp trincando e refrescos tropicais do Brasil.'
      },
      entradas: {
        name: 'Entradas',
        short: 'Entradas',
        stationLabel: 'Cozinha',
        bannerTitle: 'ENTRADAS DE BOTECO',
        bannerDesc: 'Salgados crocantes e petiscos clássicos para compartilhar na mesa.'
      },
      plates: {
        name: 'Pratos',
        short: 'Pratos',
        stationLabel: 'Cozinha',
        bannerTitle: 'PRATOS DA CASA',
        bannerDesc: 'Carnes na chapa, Feijoada completa e o melhor da culinária brasileira.'
      },
      desserts: {
        name: 'Sobremesas',
        short: 'Sobremesas',
        stationLabel: 'Cozinha',
        bannerTitle: 'SOBREMESAS BRASILEIRAS',
        bannerDesc: 'Doces tradicionais preparados artesanalmente para fechar com chave de ouro.'
      }
    },
    optionsCount: 'opções',
    addToOrder: 'Adicionar',
    customizeTitle: 'Personalizar Item',
    notesLabel: 'Observações (ex: sem gelo, bem passado, sem cebola...)',
    notesPlaceholder: 'Digite aqui sua observação...',
    quickNotes: ['Sem gelo', 'Pouco açúcar', 'Bem passado', 'Sem cebola', 'Limão extra'],
    confirmAdd: 'Adicionar ao Pedido',
    cartTitle: 'Seu Pedido',
    cartEmpty: 'Sua sacola está vazia.',
    cartEmptySub: 'Escolha suas bebidas e pratos nas categorias ao lado.',
    barGroupTitle: 'Envio direto: BAR (Bebidas)',
    kitchenGroupTitle: 'Envio direto: COZINHA (Comidas)',
    total: 'Total',
    sendOrderBtn: 'Enviar Pedido',
    orderSentTitle: 'Pedido Enviado!',
    orderSentBar: 'Enviado para o Bar',
    orderSentKitchen: 'Enviado para a Cozinha',
    itemsWord: 'itens',
    itemWord: 'item',
    billTitle: 'Resumo da Conta',
    billEmpty: 'Nenhum pedido enviado ainda nesta mesa.',
    statusPreparing: 'Preparando',
    statusReady: 'Pronto / Entregue',
    requestBillBtn: 'Pedir Fechamento da Conta',
    billRequestedToast: 'O garçom foi avisado para trazer a conta!',
    kdsTitle: 'Painel de Roteamento (Cozinha vs. Bar)',
    kdsSubtitle: 'Os pedidos são separados por categoria: o Bar não vê pedidos da Cozinha e vice-versa.',
    barScreenTitle: 'TELA DO BAR',
    barScreenSub: 'Apenas Drinks & Bebidas • Pedidos da cozinha ocultos',
    kitchenScreenTitle: 'TELA DA COZINHA',
    kitchenScreenSub: 'Apenas Entradas, Pratos & Sobremesas • Bebidas ocultas',
    noPendingOrders: 'Nenhum pedido pendente',
    markReady: 'Marcar Pronto',
    completedBadge: 'Pronto',
    noSearchResults: 'Nenhum item encontrado para sua busca.',
    resetSearch: 'Limpar busca'
  },
  en: {
    brandSubtitle: 'Boteco Brasileiro',
    table: 'Table',
    changeTable: 'Change Table',
    searchPlaceholder: 'Search menu...',
    callWaiter: 'Call Waiter',
    waiterCalledTitle: 'Waiter Notified!',
    waiterCalledDesc: 'A team member is heading to Table',
    bill: 'Bill',
    bag: 'Order Bag',
    stationMonitor: 'Kitchen / Bar KDS',
    stationMonitorShort: 'Kitchen & Bar',
    lightMode: 'Light Mode',
    darkMode: 'Dark Mode',
    categories: {
      drinks: {
        name: 'Drinks',
        short: 'Drinks',
        stationLabel: 'Bar',
        bannerTitle: 'DRINKS & ICE-COLD CHOPP',
        bannerDesc: 'Signature Caipirinhas, frosty draft beer, and tropical Brazilian refreshments.'
      },
      entradas: {
        name: 'Starters',
        short: 'Starters',
        stationLabel: 'Kitchen',
        bannerTitle: 'CLASSIC BOTECO STARTERS',
        bannerDesc: 'Crispy golden Brazilian bar bites and savory starters made to share.'
      },
      plates: {
        name: 'Main Plates',
        short: 'Main Plates',
        stationLabel: 'Kitchen',
        bannerTitle: 'SIGNATURE MAIN PLATES',
        bannerDesc: 'Sizzling grill cuts, traditional Feijoada, and authentic Brazilian favorites.'
      },
      desserts: {
        name: 'Desserts',
        short: 'Desserts',
        stationLabel: 'Kitchen',
        bannerTitle: 'BRAZILIAN DESSERTS',
        bannerDesc: 'Homemade traditional sweets to finish your Boteco experience.'
      }
    },
    optionsCount: 'options',
    addToOrder: 'Add',
    customizeTitle: 'Customize Item',
    notesLabel: 'Preparation notes (e.g., no ice, well done, no onions...)',
    notesPlaceholder: 'Type special instructions here...',
    quickNotes: ['No ice', 'Less sugar', 'Well done', 'No onions', 'Extra lime'],
    confirmAdd: 'Add to Order',
    cartTitle: 'Current Order',
    cartEmpty: 'Your order bag is empty.',
    cartEmptySub: 'Browse categories on the left to add drinks or plates.',
    barGroupTitle: 'Routing to: BAR (Drinks)',
    kitchenGroupTitle: 'Routing to: KITCHEN (Food)',
    total: 'Total',
    sendOrderBtn: 'Send Order',
    orderSentTitle: 'Order Sent Successfully!',
    orderSentBar: 'Sent to Bar',
    orderSentKitchen: 'Sent to Kitchen',
    itemsWord: 'items',
    itemWord: 'item',
    billTitle: 'Table Bill',
    billEmpty: 'No confirmed orders yet for this table.',
    statusPreparing: 'Preparing',
    statusReady: 'Ready / Served',
    requestBillBtn: 'Request Bill at Table',
    billRequestedToast: 'Waiter notified to bring your bill!',
    kdsTitle: 'Live Station Routing Monitor (KDS)',
    kdsSubtitle: 'Orders split automatically by category: Bar never sees Kitchen tickets and vice versa.',
    barScreenTitle: 'BAR DISPLAY',
    barScreenSub: 'Drinks Only • Kitchen items hidden',
    kitchenScreenTitle: 'KITCHEN DISPLAY',
    kitchenScreenSub: 'Entradas, Plates & Desserts Only • Bar drinks hidden',
    noPendingOrders: 'No active tickets',
    markReady: 'Mark Ready',
    completedBadge: 'Ready',
    noSearchResults: 'No menu items match your search.',
    resetSearch: 'Clear search'
  }
};

// ============================================================================
// 2. MENU CATALOG (Drinks -> Bar | Entradas, Plates, Desserts -> Kitchen)
// ============================================================================
const MENU_ITEMS = [
  // --- DRINKS (station: 'bar') ---
  {
    id: 'drk-1',
    category: 'drinks',
    station: 'bar',
    price: 9.5,
    tag: { it: 'Classico', pt: 'Clássica', en: 'Signature' },
    name: {
      it: 'Caipirinha (Lime, Fragola, Maracuja, Ananas)',
      pt: 'Caipirinha (Limão, Morango, Maracujá, Abacaxi)',
      en: 'Caipirinha (Lime, Strawberry, Passion Fruit, Pineapple)'
    },
    description: {
      it: 'Cachaça artigianale, frutta fresca pestata a scelta tra lime, fragola, maracuja o ananas, zucchero e ghiaccio.',
      pt: 'Cachaça artesanal com fruta fresca macerada: limão, morango, maracujá ou abacaxi, açúcar e gelo.',
      en: 'Artisanal cachaça with muddled fresh fruit of your choice: lime, strawberry, passion fruit or pineapple, sugar and ice.'
    },
    illustrationType: 'caipirinha',
    image: '/images/bebidas/caipirinhasaba.mor.mara.lim.jpg'
  },
  {
    id: 'drk-2',
    category: 'drinks',
    station: 'bar',
    price: 6.0,
    tag: { it: 'Ghiacciata -2°C', pt: 'Trincando -2°C', en: 'Ice Cold -2°C' },
    name: {
      it: 'Chopp Alla Brasiliana (400ml)',
      pt: 'Chopp Gelado Alla Brasiliana (400ml)',
      en: 'Alla Brasiliana Draft Chopp (400ml)'
    },
    description: {
      it: 'Birra chiara alla spina servita nel calice ghiacciato con schiuma cremosa.',
      pt: 'Chopp claro tirado na pressão com colarinho cremoso na caneca congelada.',
      en: 'Crisp pilsner draft beer served in a frosted mug with a velvety foam head.'
    },
    illustrationType: 'chopp',
    image: '/images/bebidas/chopp.jpeg'
  },
  {
    id: 'drk-3',
    category: 'drinks',
    station: 'bar',
    price: 4.5,
    tag: { it: 'Bottiglia 600ml', pt: 'Garrafa 600ml', en: '600ml Bottle' },
    name: { it: 'Brahma Chopp (600ml)', pt: 'Brahma Chopp (600ml)', en: 'Brahma Chopp (600ml)' },
    description: { it: 'Classica lager brasiliana in bottiglia di vetro, servita ghiacciata.', pt: 'A clássica cerveja brasileira na garrafa de vidro, bem gelada.', en: 'The classic Brazilian lager in a glass bottle, served ice cold.' },
    illustrationType: 'chopp',
    image: '/images/bebidas/brahmavidro.webp'
  },
  {
    id: 'drk-4',
    category: 'drinks',
    station: 'bar',
    price: 4.0,
    tag: { it: 'Lattina', pt: 'Lata', en: 'Can' },
    name: { it: 'Brahma Duplo Malte', pt: 'Brahma Duplo Malte', en: 'Brahma Duplo Malte' },
    description: { it: 'Lager brasiliana doppio malto, più corposa e rotonda.', pt: 'Cerveja puro malte com dois maltes, mais encorpada e saborosa.', en: 'Brazilian double-malt lager, fuller and rounder in flavour.' },
    illustrationType: 'chopp',
    image: '/images/bebidas/brahmaduplomalte.jpeg'
  },
  {
    id: 'drk-5',
    category: 'drinks',
    station: 'bar',
    price: 3.5,
    tag: { it: 'Lattina', pt: 'Lata', en: 'Can' },
    name: { it: 'Skol', pt: 'Skol', en: 'Skol' },
    description: { it: 'Birra brasiliana leggera e rinfrescante.', pt: 'A cerveja leve e refrescante que desce redondo.', en: 'Light and refreshing Brazilian lager.' },
    illustrationType: 'chopp',
    image: '/images/bebidas/skol.webp'
  },
  {
    id: 'drk-6',
    category: 'drinks',
    station: 'bar',
    price: 4.5,
    tag: { it: 'Bottiglia', pt: 'Long Neck', en: 'Bottle' },
    name: { it: 'Heineken', pt: 'Heineken', en: 'Heineken' },
    description: { it: 'Lager premium puro malto in bottiglia.', pt: 'Cerveja premium puro malte long neck.', en: 'Premium pure malt lager in a bottle.' },
    illustrationType: 'chopp',
    image: '/images/bebidas/heineken.webp'
  },
  {
    id: 'drk-7',
    category: 'drinks',
    station: 'bar',
    price: 5.5,
    tag: { it: 'Artigianale', pt: 'Artesanal', en: 'Craft' },
    name: { it: 'Patagonia IPA', pt: 'Patagonia IPA', en: 'Patagonia IPA' },
    description: { it: 'India Pale Ale aromatica e luppolata, note agrumate.', pt: 'India Pale Ale aromática e lupulada, com notas cítricas.', en: 'Aromatic hoppy India Pale Ale with citrus notes.' },
    illustrationType: 'chopp',
    image: '/images/bebidas/patagoniaipa.webp'
  },
  {
    id: 'drk-8',
    category: 'drinks',
    station: 'bar',
    price: 3.0,
    tag: { it: 'Lattina', pt: 'Lata', en: 'Can' },
    name: { it: 'Coca-Cola', pt: 'Coca-Cola', en: 'Coca-Cola' },
    description: { it: 'Lattina 350ml servita fredda con ghiaccio e limone.', pt: 'Lata 350ml servida gelada com gelo e limão.', en: '350ml can served cold with ice and lemon.' },
    illustrationType: 'chopp',
    image: '/images/bebidas/cocacola.jpeg'
  },
  {
    id: 'drk-9',
    category: 'drinks',
    station: 'bar',
    price: 3.0,
    tag: { it: 'Senza Zucchero', pt: 'Sem Açúcar', en: 'Zero Sugar' },
    name: { it: 'Coca-Cola Zero', pt: 'Coca-Cola Zero', en: 'Coca-Cola Zero' },
    description: { it: 'Lattina 350ml, gusto Coca-Cola senza zucchero.', pt: 'Lata 350ml, sabor Coca-Cola sem açúcar.', en: '350ml can, Coca-Cola taste with zero sugar.' },
    illustrationType: 'chopp',
    image: '/images/bebidas/cocazero.jpeg'
  },
  {
    id: 'drk-10',
    category: 'drinks',
    station: 'bar',
    price: 3.0,
    tag: { it: 'Lattina', pt: 'Lata', en: 'Can' },
    name: { it: 'Fanta Aranciata', pt: 'Fanta Laranja', en: 'Fanta Orange' },
    description: { it: 'Lattina 350ml all’arancia.', pt: 'Lata 350ml sabor laranja.', en: '350ml orange soda can.' },
    illustrationType: 'chopp',
    image: '/images/bebidas/fanatalaranja.jpeg'
  },
  {
    id: 'drk-11',
    category: 'drinks',
    station: 'bar',
    price: 3.0,
    tag: { it: 'Gusto Brasile', pt: 'Sabor Brasil', en: 'Brazilian Flavour' },
    name: { it: 'Fanta Uva', pt: 'Fanta Uva', en: 'Fanta Grape' },
    description: { it: 'Lattina 350ml all’uva, tipica del Brasile.', pt: 'Lata 350ml sabor uva.', en: '350ml grape soda can, a Brazilian favourite.' },
    illustrationType: 'chopp',
    image: '/images/bebidas/fantauva.jpeg'
  },
  {
    id: 'drk-12',
    category: 'drinks',
    station: 'bar',
    price: 3.0,
    tag: { it: 'Lattina', pt: 'Lata', en: 'Can' },
    name: { it: 'Sprite', pt: 'Sprite', en: 'Sprite' },
    description: { it: 'Lattina 350ml al gusto limone e lime.', pt: 'Lata 350ml sabor limão.', en: '350ml lemon-lime soda can.' },
    illustrationType: 'chopp',
    image: '/images/bebidas/sprite.jpeg'
  },
  {
    id: 'drk-13',
    category: 'drinks',
    station: 'bar',
    price: 3.5,
    tag: { it: 'Originale del Brasile', pt: 'Original do Brasil', en: 'Original from Brazil' },
    name: { it: 'Guaraná Antarctica', pt: 'Guaraná Antarctica', en: 'Guaraná Antarctica' },
    description: { it: 'La bibita brasiliana per eccellenza, al guaranà (310ml).', pt: 'O refrigerante mais brasileiro de todos, de guaraná (310ml).', en: 'The most Brazilian soda of all, made with guaraná (310ml).' },
    illustrationType: 'chopp',
    image: '/images/bebidas/guarana.jpeg'
  },
  {
    id: 'drk-14',
    category: 'drinks',
    station: 'bar',
    price: 3.5,
    tag: { it: 'Santa Catarina', pt: 'Santa Catarina', en: 'Santa Catarina' },
    name: { it: 'Guaraná Pureza', pt: 'Guaraná Pureza', en: 'Guaraná Pureza' },
    description: { it: 'Bibita al guaranà con estratto naturale, da Santa Catarina (350ml).', pt: 'Refrigerante de guaraná com extrato natural, de Santa Catarina (350ml).', en: 'Guaraná soda with natural extract, from Santa Catarina (350ml).' },
    illustrationType: 'chopp',
    image: '/images/bebidas/pureza.jpeg'
  },
  {
    id: 'drk-15',
    category: 'drinks',
    station: 'bar',
    price: 2.0,
    tag: { it: 'Naturale', pt: 'Sem Gás', en: 'Still' },
    name: { it: 'Acqua Naturale', pt: 'Água sem Gás', en: 'Still Water' },
    description: { it: 'Acqua minerale naturale (500ml).', pt: 'Água mineral sem gás (500ml).', en: 'Still mineral water (500ml).' },
    illustrationType: 'chopp',
    image: '/images/bebidas/aguanormal.jpeg'
  },
  {
    id: 'drk-16',
    category: 'drinks',
    station: 'bar',
    price: 2.0,
    tag: { it: 'Frizzante', pt: 'Com Gás', en: 'Sparkling' },
    name: { it: 'Acqua Frizzante', pt: 'Água com Gás', en: 'Sparkling Water' },
    description: { it: 'Acqua minerale frizzante (500ml).', pt: 'Água mineral com gás (500ml).', en: 'Sparkling mineral water (500ml).' },
    illustrationType: 'chopp',
    image: '/images/bebidas/aguacomgas.jpeg'
  },
  // --- STARTERS / ANTIPASTI / ENTRADAS (station: 'kitchen') ---
  {
    id: 'ent-1',
    category: 'entradas',
    station: 'kitchen',
    price: 9.0,
    tag: { it: 'Classico Boteco', pt: 'Clássico de Boteco', en: 'Boteco Classic' },
    name: {
      it: 'Kibe Brasiliano',
      pt: 'Porção de Kibe',
      en: 'Brazilian Kibe'
    },
    description: {
      it: 'Crocchette croccanti di carne speziata e grano bulgur, servite con maionese e spicchi di lime (Xgr).',
      pt: 'Kibes crocantes de carne temperada com hortelã, acompanhados de maionese e limão (Xgr).',
      en: 'Crispy spiced beef and bulgur croquettes, served with mayonnaise and fresh lime wedges (Xgr).'
    },
    illustrationType: 'kibe',
    image: '/images/entradas/porcaokibe.webp'
  },
  {
    id: 'ent-2',
    category: 'entradas',
    station: 'kitchen',
    price: 8.5,
    tag: { it: 'Più Venduto', pt: 'Mais Pedida', en: 'Best Seller' },
    name: {
      it: 'Coxinha di Pollo',
      pt: 'Porção de Coxinha',
      en: 'Chicken Coxinha'
    },
    description: {
      it: 'Gocce dorate ripiene di pollo sfilacciato cremoso, servite con maionese e ketchup (Xgr).',
      pt: 'Coxinhas douradas e crocantes de frango desfiado, acompanhadas de maionese e ketchup (Xgr).',
      en: 'Golden teardrop croquettes filled with seasoned shredded chicken, served with mayonnaise and ketchup (Xgr).'
    },
    illustrationType: 'coxinha',
    image: '/images/entradas/porcaocoxinha.jpeg'
  },
  {
    id: 'ent-3',
    category: 'entradas',
    station: 'kitchen',
    price: 8.5,
    tag: { it: 'Formaggio Filante', pt: 'Queijo Derretido', en: 'Melted Cheese' },
    name: {
      it: 'Palline di Formaggio (Bolinha de Queijo)',
      pt: 'Bolinha de Queijo',
      en: 'Cheese Balls (Bolinha de Queijo)'
    },
    description: {
      it: 'Bocconcini dorati e croccanti ripieni di formaggio filante, serviti con maionese e ketchup (Xgr).',
      pt: 'Bolinhas douradas e crocantes recheadas com queijo derretido, acompanhadas de maionese e ketchup (Xgr).',
      en: 'Golden crispy bites filled with melted cheese, served with mayonnaise and ketchup (Xgr).'
    },
    illustrationType: 'bolinhaqueijo',
    image: '/images/entradas/porcaobolinhadqueijo.webp'
  },
  {
    id: 'ent-4',
    category: 'entradas',
    station: 'kitchen',
    price: 7.5,
    tag: { it: 'Senza Glutine', pt: 'Sem Glúten', en: 'Gluten Free' },
    name: {
      it: 'Polenta Fritta Croccante',
      pt: 'Polenta Frita',
      en: 'Crispy Fried Polenta'
    },
    description: {
      it: 'Bastoncini di polenta dorati e croccanti fuori, morbidi dentro, serviti con ketchup (Xgr).',
      pt: 'Palitos de polenta dourados e crocantes por fora, macios por dentro, acompanhados de ketchup (Xgr).',
      en: 'Golden polenta sticks crispy on the outside and soft inside, served with ketchup (Xgr).'
    },
    illustrationType: 'polenta',
    image: '/images/entradas/polentafritacomket.jpg'
  },
  {
    id: 'ent-5',
    category: 'entradas',
    station: 'kitchen',
    price: 9.5,
    tag: { it: 'Speciale Casa', pt: 'Especial da Casa', en: 'House Special' },
    name: {
      it: 'Dadinhos di Tapioca e Formaggio',
      pt: 'Dadinho de Tapioca',
      en: 'Tapioca Cheese Cubes (Dadinho)'
    },
    description: {
      it: 'Cubetti croccanti di tapioca e formaggio coalho, serviti con confettura piccante di peperoncino (Xgr).',
      pt: 'Cubinhos crocantes de tapioca com queijo coalho, acompanhados de geleia de pimenta (Xgr).',
      en: 'Crispy tapioca and coalho cheese cubes, served with sweet & spicy chili jam (Xgr).'
    },
    illustrationType: 'dadinho',
    image: '/images/entradas/dadinho-de-tapioca.webp'
  },
  {
    id: 'ent-6',
    category: 'entradas',
    station: 'kitchen',
    price: 7.0,
    tag: { it: 'Da Condividere', pt: 'Para Compartilhar', en: 'To Share' },
    name: {
      it: 'Patate Rustiche (Batata Frita)',
      pt: 'Batata Frita Canoa',
      en: 'Seasoned Potato Wedges (Batata Frita)'
    },
    description: {
      it: 'Spicchi di patate dorate e speziate, serviti con ketchup e maionese (Xgr).',
      pt: 'Batatas rústicas douradas e crocantes, acompanhadas de ketchup e maionese (Xgr).',
      en: 'Golden crispy seasoned potato wedges, served with ketchup and mayonnaise (Xgr).'
    },
    illustrationType: 'batata',
    image: '/images/entradas/batatacanoacommaio.jpeg'
  },

  // --- PLATES (station: 'kitchen') ---
  {
    id: 'plt-1',
    category: 'plates',
    station: 'kitchen',
    price: 24.0,
    tag: { it: 'Chef Special', pt: 'Especial da Casa', en: 'Chef Special' },
    name: {
      it: 'Picanha na Chapa alla Brasiliana',
      pt: 'Picanha na Chapa à Moda da Casa',
      en: 'Sizzling Picanha Steak Skillet'
    },
    description: {
      it: 'Tagliata di Picanha alla piastra con aglio dorato, farofa croccante, riso e vinaigrette.',
      pt: 'Picanha fatiada na chapa com alho dourado, farofa na manteiga, arroz e vinagrete.',
      en: 'Grilled Brazilian top sirloin cap served sizzling with toasted farofa, rice, and vinaigrette.'
    },
    illustrationType: 'picanha'
  },
  {
    id: 'plt-2',
    category: 'plates',
    station: 'kitchen',
    price: 19.5,
    tag: { it: 'Tradizione', pt: 'Tradição', en: 'Traditional' },
    name: {
      it: 'Feijoada Completa do Boteco',
      pt: 'Feijoada Completa do Boteco',
      en: 'Traditional Boteco Feijoada'
    },
    description: {
      it: 'Stufato di fagioli neri con carni affumicate, riso bianco, cavolo saltato, farofa e arancia.',
      pt: 'Feijão preto cozido lentamente com carnes nobres, arroz, couve refogada, farofa e laranja.',
      en: 'Slow-simmered black bean stew with smoked meats, white rice, sautéed collards, and orange.'
    },
    illustrationType: 'feijoada',
    image: '/images/principal/feijoadaindividualcomacompanhamentos.jpg'
  },
  {
    id: 'plt-3',
    category: 'plates',
    station: 'kitchen',
    price: 22.0,
    tag: { it: 'Mare', pt: 'Frutos do Mar', en: 'Seafood' },
    name: {
      it: 'Moqueca Baiana di Gamberi',
      pt: 'Moqueca Baiana de Camarão',
      en: 'Bahian Shrimp Moqueca'
    },
    description: {
      it: 'Gamberi cotti nel coccio con latte di cocco, olio di dendê, peperoni, coriandolo e riso.',
      pt: 'Camarões no leite de coco, azeite de dendê, pimentões e coentro, acompanhado de arroz.',
      en: 'Clay-pot shrimp stew in coconut milk, dendê palm oil, sweet peppers, and fragrant rice.'
    },
    illustrationType: 'moqueca'
  },
  {
    id: 'plt-4',
    category: 'plates',
    station: 'kitchen',
    price: 18.0,
    tag: { it: 'Comfort Food', pt: 'Clássico', en: 'Classic' },
    name: {
      it: 'Parmegiana di Filetto al Boteco',
      pt: 'Filé à Parmegiana do Boteco',
      en: 'Boteco Beef Parmigiana'
    },
    description: {
      it: 'Controfiletto panato croccante con salsa di pomodoro artigianale, mozzarella fusa e patatine.',
      pt: 'Filé empanado crocante coberto com molho de tomate rústico, queijo gratinado e fritas.',
      en: 'Crispy breaded beef cutlet topped with house tomato sauce, melted cheese, and fries.'
    },
    illustrationType: 'parmegiana'
  },
  {
    id: 'plt-5',
    category: 'plates',
    station: 'kitchen',
    price: 16.0,
    tag: { it: 'Tipico Nordeste', pt: 'Típico Nordestino', en: 'Northeastern Classic' },
    name: { it: 'Escondidinho di Carne Seca', pt: 'Escondidinho de Carne Seca', en: 'Escondidinho with Dried Beef' },
    description: { it: 'Carne seca sfilacciata sotto una crema di manioca gratinata al formaggio.', pt: 'Carne seca desfiada coberta com purê de mandioca gratinado com queijo.', en: 'Shredded dried beef under a cheesy gratinated cassava purée.' },
    illustrationType: 'parmegiana',
    image: '/images/principal/escondidinhocarneseca.webp'
  },
  {
    id: 'plt-6',
    category: 'plates',
    station: 'kitchen',
    price: 14.0,
    tag: { it: 'Burger', pt: 'Burger', en: 'Burger' },
    name: { it: 'Hamburger Bacon', pt: 'Hambúrguer com Bacon', en: 'Bacon Burger' },
    description: { it: 'Hamburger di manzo con bacon croccante e formaggio fuso.', pt: 'Hambúrguer bovino com bacon crocante e queijo derretido.', en: 'Beef burger with crispy bacon and melted cheese.' },
    illustrationType: 'parmegiana',
    image: '/images/principal/hamburguercombacon.jpeg'
  },
  {
    id: 'plt-7',
    category: 'plates',
    station: 'kitchen',
    price: 14.0,
    tag: { it: 'Burger', pt: 'Burger', en: 'Burger' },
    name: { it: 'Hamburger Cipolla Caramellata', pt: 'Hambúrguer com Cebola Caramelizada', en: 'Caramelized Onion Burger' },
    description: { it: 'Hamburger di manzo con cipolla caramellata e formaggio.', pt: 'Hambúrguer bovino com cebola caramelizada e queijo.', en: 'Beef burger with caramelized onions and cheese.' },
    illustrationType: 'parmegiana',
    image: '/images/principal/hamburguercebolacaram.jpeg'
  },
  {
    id: 'plt-8',
    category: 'plates',
    station: 'kitchen',
    price: 15.0,
    tag: { it: 'Burger', pt: 'Burger', en: 'Burger' },
    name: { it: 'Hamburger Formaggio Impanato', pt: 'Hambúrguer com Queijo à Milanesa', en: 'Breaded Cheese Burger' },
    description: { it: 'Hamburger di manzo con formaggio impanato e fritto.', pt: 'Hambúrguer bovino com queijo empanado à milanesa.', en: 'Beef burger topped with crispy breaded fried cheese.' },
    illustrationType: 'parmegiana',
    image: '/images/principal/hamburguercomqueijomilanesa.webp'
  },
  {
    id: 'plt-9',
    category: 'plates',
    station: 'kitchen',
    price: 13.0,
    tag: { it: 'Burger', pt: 'Burger', en: 'Burger' },
    name: { it: 'Hamburger Insalata', pt: 'Hambúrguer Salada', en: 'Salad Burger' },
    description: { it: 'Hamburger di manzo con lattuga, pomodoro e formaggio.', pt: 'Hambúrguer bovino com alface, tomate e queijo.', en: 'Beef burger with lettuce, tomato and cheese.' },
    illustrationType: 'parmegiana',
    image: '/images/principal/hamburguersalada.jpeg'
  },

  // --- DESSERTS (station: 'kitchen') ---
  {
    id: 'dst-1',
    category: 'desserts',
    station: 'kitchen',
    price: 6.5,
    tag: { it: 'Fatto in Casa', pt: 'Caseiro', en: 'Homemade' },
    name: {
      it: 'Pudim de Leite Condensado',
      pt: 'Pudim de Leite Condensado',
      en: 'Brazilian Caramel Flan'
    },
    description: {
      it: 'Soffice budino al latte condensato con salsa al caramello ambrato.',
      pt: 'Clássico pudim lisinho e cremoso com calda dourada de caramelo.',
      en: 'Silky condensed milk flan bathed in rich golden amber caramel syrup.'
    },
    illustrationType: 'pudim',
    image: '/images/sobremesa/pudim.jpeg'
  },
  {
    id: 'dst-2',
    category: 'desserts',
    station: 'kitchen',
    price: 7.0,
    tag: { it: 'Icona Brasiliana', pt: 'Ícone Brasileiro', en: 'Iconic Sweet' },
    name: {
      it: 'Trio di Brigadeiro Gourmet',
      pt: 'Trio de Brigadeiro Gourmet',
      en: 'Gourmet Brigadeiro Trio'
    },
    description: {
      it: 'Tre tartufi cremosi al cioccolato belga fondente, cocco tostato e pistacchio.',
      pt: 'Três brigadeiros cremosos: chocolate belga, coco queimado e pistache.',
      en: 'Three rich chocolate fudge truffles: Belgian dark chocolate, toasted coconut, and pistachio.'
    },
    illustrationType: 'brigadeiro',
    image: '/images/sobremesa/brigadeiro.webp'
  },
  {
    id: 'dst-3',
    category: 'desserts',
    station: 'kitchen',
    price: 7.5,
    tag: { it: 'Caldo & Freddo', pt: 'Quente & Frio', en: 'Warm & Cold' },
    name: {
      it: 'Petit Gâteau con Gelato al Cocco',
      pt: 'Petit Gâteau com Sorvete de Coco',
      en: 'Chocolate Lava Cake & Coconut Gelato'
    },
    description: {
      it: 'Tortino caldo al cioccolato dal cuore fondente servito con gelato artigianale al cocco.',
      pt: 'Bolo quente de chocolate com recheio cremoso acompanhado de sorvete de coco.',
      en: 'Warm molten chocolate cake paired with artisanal coconut gelato.'
    },
    illustrationType: 'petitgateau'
  },
  {
    id: 'dst-4',
    category: 'desserts',
    station: 'kitchen',
    price: 6.0,
    tag: { it: 'Fatto in Casa', pt: 'Caseiro', en: 'Homemade' },
    name: { it: 'Torta di Carote con Cioccolato', pt: 'Bolo de Cenoura com Chocolate', en: 'Carrot Cake with Chocolate' },
    description: { it: 'Soffice torta di carote brasiliana con copertura al cioccolato.', pt: 'Bolo de cenoura fofinho com cobertura de chocolate.', en: 'Fluffy Brazilian carrot cake with chocolate topping.' },
    illustrationType: 'pudim',
    image: '/images/sobremesa/bolodecenoura.jpg'
  }
];

// ============================================================================
// 3. EXACT USER LOGO (HEART-SHAPED BRAZILIAN FLAG WITH BRUSHSTROKE SWOOSHES)
//    Palette: #038C33 (Forest Green), #F6DB50 (Gold Yellow), #163573 (Royal Navy)
// ============================================================================
const AllaBrasilianaLogo = ({ subtitle, isDark }) => (
  <div className="flex flex-col items-center text-center select-none">
    <div
      className={`relative w-20 h-20 rounded-2xl flex items-center justify-center p-1.5 transition-all shadow-md ${
        isDark
          ? 'bg-[#FFFBDB]/95 border-2 border-[#F6DB50]/80 shadow-[#060E20]/80'
          : 'bg-white border-2 border-[#038C33]/25 shadow-[#163573]/10'
      }`}
    >
      <svg viewBox="0 0 200 190" className="w-full h-full overflow-visible">
        {/* Outer Golden-Yellow Brushstroke Heart Swoosh (#F6DB50) */}
        <path
          d="M 96 42 C 92 22, 68 12, 46 24 C 14 42, 10 92, 40 130 C 62 156, 86 172, 98 182 C 99 178, 99 173, 101 169 C 87 159, 63 142, 45 119 C 20 87, 24 44, 52 29 C 69 20, 86 28, 90 45 C 88 49, 85 52, 82 55 C 88 51, 93 47, 96 42 Z"
          fill="#F6DB50"
        />
        <path
          d="M 101 38 C 118 24, 148 22, 168 42 C 194 68, 188 114, 156 144 C 136 162, 115 174, 104 182 C 103 179, 104 175, 106 171 C 122 160, 140 147, 155 132 C 181 106, 184 68, 161 46 C 144 30, 118 30, 101 42 Z"
          fill="#F6DB50"
        />

        {/* Main Deep Brazilian Forest Green Brushstroke Heart (#038C33) */}
        <path
          d="M 98 46 C 85 24, 52 24, 36 46 C 18 70, 26 108, 54 134 C 72 151, 88 161, 101 169 C 114 160, 132 148, 149 132 C 175 107, 182 70, 163 47 C 146 27, 114 28, 98 46 Z"
          fill="#038C33"
        />
        {/* Dynamic White Brushstroke Accents inside Right Heart Edge */}
        <path
          d="M 122 36 C 142 34, 162 46, 167 68 C 169 78, 167 90, 162 100 C 165 89, 166 78, 163 68 C 158 49, 140 39, 122 36 Z"
          fill="#FFFFFF"
        />
        <path
          d="M 159 107 C 154 116, 147 124, 139 131 C 145 123, 152 115, 157 106 Z"
          fill="#FFFFFF"
        />

        {/* Centered Brazilian Gold Diamond (#F6DB50) */}
        <polygon points="100,56 162,96 100,136 38,96" fill="#F6DB50" />

        {/* Deep Royal Navy Blue Globe Circle (#163573) */}
        <defs>
          <clipPath id="brazilGlobeClip">
            <circle cx="100" cy="96" r="26" />
          </clipPath>
        </defs>
        <circle cx="100" cy="96" r="26" fill="#163573" />

        {/* Curved White Banner across Globe with "ORDEM E PROGRESSO" */}
        <g clipPath="url(#brazilGlobeClip)">
          <path
            d="M 71 89 Q 100 81 129 97"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="5.2"
          />
          <text
            x="100"
            y="91"
            textAnchor="middle"
            fill="#038C33"
            fontSize="4.1"
            fontWeight="900"
            letterSpacing="0.3"
            transform="rotate(9 100 91)"
          >
            ORDEM E PROGRESSO
          </text>
        </g>

        {/* White Southern Cross & Constellation Stars */}
        <circle cx="112" cy="83" r="1.1" fill="#FFFFFF" />
        <circle cx="88" cy="96" r="1.2" fill="#FFFFFF" />
        <circle cx="94" cy="102" r="1.1" fill="#FFFFFF" />
        <circle cx="100" cy="98" r="1.3" fill="#FFFFFF" />
        <circle cx="100" cy="105" r="1.3" fill="#FFFFFF" />
        <circle cx="97" cy="101" r="1.0" fill="#FFFFFF" />
        <circle cx="103" cy="101" r="1.0" fill="#FFFFFF" />
        <circle cx="100" cy="111" r="1.4" fill="#FFFFFF" />
        <circle cx="110" cy="104" r="1.1" fill="#FFFFFF" />
        <circle cx="115" cy="108" r="1.2" fill="#FFFFFF" />
        <circle cx="107" cy="112" r="1.0" fill="#FFFFFF" />
        <circle cx="84" cy="106" r="1.1" fill="#FFFFFF" />
      </svg>
    </div>

    <div className="mt-2 leading-tight">
      <span
        className={`block font-serif font-extrabold tracking-wide text-xs sm:text-sm ${
          isDark ? 'text-[#FFFBDB]' : 'text-[#163573]'
        }`}
      >
        ALLA BRASILIANA
      </span>
      <span
        className={`block text-[9px] sm:text-[10px] uppercase tracking-[0.18em] font-extrabold mt-0.5 ${
          isDark ? 'text-[#F6DB50]' : 'text-[#038C33]'
        }`}
      >
        {subtitle}
      </span>
    </div>
  </div>
);

// ============================================================================
// 4. ARTISANAL FOOD & DRINK ILLUSTRATIONS (Themed to Brand Palette)
// ============================================================================
const DishArtwork = ({ type, isDark }) => {
  const plateBg = isDark ? '#0B1938' : '#FFF7C2';
  const dishShadow = isDark ? '#163573' : '#E9D985';

  switch (type) {
    case 'caipirinha':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <circle cx="60" cy="45" r="34" fill="#4FC177" opacity="0.25" />
          <polygon
            points="40,24 80,24 75,72 45,72"
            fill={isDark ? '#FFFBDB' : '#FFFFFF'}
            fillOpacity={isDark ? '0.16' : '0.75'}
            stroke="#038C33"
            strokeWidth="1.5"
          />
          <polygon points="42,36 78,36 74,70 46,70" fill="#4FC177" fillOpacity="0.55" />
          <rect x="47" y="39" width="11" height="11" rx="2" fill="#FFFBDB" fillOpacity="0.65" transform="rotate(-10 47 39)" />
          <rect x="61" y="42" width="11" height="11" rx="2" fill="#FFFBDB" fillOpacity="0.55" transform="rotate(12 61 42)" />
          <circle cx="55" cy="58" r="7" fill="#038C33" stroke="#F6DB50" strokeWidth="1.5" />
          <circle cx="66" cy="56" r="6" fill="#4FC177" stroke="#FFFBDB" strokeWidth="1.5" />
          <line x1="68" y1="14" x2="54" y2="66" stroke="#F6DB50" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'chopp':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <circle cx="60" cy="45" r="34" fill="#F6DB50" opacity="0.25" />
          <path
            d="M74,34 L84,34 C87,34 89,36 89,39 L89,56 C89,59 87,61 84,61 L74,61"
            fill="none"
            stroke={isDark ? '#FFFBDB' : '#163573'}
            strokeWidth="3"
            strokeOpacity="0.65"
          />
          <rect x="44" y="24" width="30" height="48" rx="4" fill="#F6DB50" stroke="#163573" strokeWidth="1.2" />
          <rect x="44" y="24" width="11" height="48" rx="3" fill="#FFFBDB" fillOpacity="0.45" />
          <path d="M42,26 C42,18 49,16 59,16 C69,16 76,18 76,26 Z" fill="#FFFFFF" stroke="#163573" strokeWidth="1" />
          <circle cx="49" cy="21" r="4" fill="#FFFFFF" />
          <circle cx="69" cy="21" r="4" fill="#FFFFFF" />
        </svg>
      );
    case 'passionfruit':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <circle cx="60" cy="45" r="34" fill="#F6DB50" opacity="0.28" />
          <polygon
            points="41,24 79,24 74,72 46,72"
            fill={isDark ? '#FFFBDB' : '#FFFFFF'}
            fillOpacity={isDark ? '0.15' : '0.75'}
            stroke="#163573"
            strokeWidth="1.5"
          />
          <polygon points="43,34 77,34 73,70 47,70" fill="#F6DB50" />
          <circle cx="53" cy="45" r="1.6" fill="#163573" />
          <circle cx="63" cy="42" r="1.6" fill="#163573" />
          <circle cx="58" cy="53" r="1.6" fill="#163573" />
          <circle cx="66" cy="57" r="1.6" fill="#163573" />
          <circle cx="51" cy="60" r="1.6" fill="#163573" />
          <line x1="48" y1="14" x2="62" y2="65" stroke="#038C33" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'guarana':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <circle cx="60" cy="45" r="34" fill="#038C33" opacity="0.22" />
          <rect x="46" y="20" width="28" height="52" rx="5" fill="#038C33" stroke="#4FC177" strokeWidth="1.5" />
          <circle cx="60" cy="46" r="10" fill="#D00000" stroke="#FFFBDB" strokeWidth="1.5" />
          <circle cx="60" cy="46" r="4" fill="#FFFBDB" />
          <rect x="48" y="17" width="24" height="4" rx="2" fill="#F6DB50" />
        </svg>
      );
    case 'kibe':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="67" rx="42" ry="11" fill={dishShadow} />
          {/* Crispy Spiced Kibe Torpedoes */}
          <path d="M26,52 Q40,40 54,52 Q40,64 26,52 Z" fill="#78350F" stroke="#451A03" strokeWidth="1" />
          <path d="M66,52 Q80,40 94,52 Q80,64 66,52 Z" fill="#92400E" stroke="#451A03" strokeWidth="1" />
          <path d="M44,41 Q60,29 76,41 Q60,53 44,41 Z" fill="#78350F" stroke="#F6DB50" strokeWidth="0.9" />
          {/* Mayo Dip Bowl & Lime Wedges */}
          <ellipse cx="60" cy="60" rx="12" ry="6" fill="#FFFBDB" stroke="#163573" strokeWidth="1.2" />
          <path d="M28,63 A8,8 0 0,0 40,63 Z" fill="#038C33" stroke="#F6DB50" strokeWidth="1" />
          <path d="M80,63 A8,8 0 0,0 92,63 Z" fill="#4FC177" stroke="#038C33" strokeWidth="1" />
        </svg>
      );
    case 'coxinha':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="67" rx="40" ry="10" fill={dishShadow} />
          {/* Golden Teardrop Coxinhas */}
          <path d="M42,32 C48,44 54,52 54,58 C54,64 48,67 42,67 C36,67 30,64 30,58 C30,52 36,44 42,32 Z" fill="#E09F1F" />
          <path d="M62,28 C69,42 76,50 76,57 C76,64 69,68 62,68 C55,68 48,64 48,57 C48,50 55,42 62,28 Z" fill="#F6DB50" stroke="#163573" strokeWidth="1" />
          {/* Mayo & Ketchup Ramekins */}
          <circle cx="84" cy="54" r="6.5" fill="#DC2626" stroke="#FFFBDB" strokeWidth="1.2" />
          <circle cx="88" cy="64" r="6.5" fill="#FFFBDB" stroke="#163573" strokeWidth="1.2" />
        </svg>
      );
    case 'bolinhaqueijo':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="67" rx="40" ry="11" fill={dishShadow} />
          {/* Golden Crispy Cheese Balls */}
          <circle cx="42" cy="55" r="12" fill="#E5B83B" />
          <circle cx="66" cy="56" r="12" fill="#D99B26" />
          <circle cx="54" cy="41" r="13" fill="#F6DB50" stroke="#163573" strokeWidth="1" />
          {/* Melted Cheese Pull Accent */}
          <path d="M49,39 Q54,34 59,40" fill="none" stroke="#FFFBDB" strokeWidth="2.5" strokeLinecap="round" />
          {/* Mayo & Ketchup Ramekins */}
          <circle cx="84" cy="53" r="6" fill="#DC2626" stroke="#FFFBDB" strokeWidth="1.2" />
          <circle cx="86" cy="64" r="6" fill="#FFFBDB" stroke="#163573" strokeWidth="1.2" />
        </svg>
      );
    case 'polenta':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="67" rx="42" ry="10" fill={dishShadow} />
          {/* Golden Polenta Fries Sticks */}
          <rect x="30" y="42" width="42" height="7" rx="2.5" fill="#F6DB50" stroke="#163573" strokeWidth="0.9" transform="rotate(-16 30 42)" />
          <rect x="36" y="49" width="44" height="7" rx="2.5" fill="#EAB308" transform="rotate(8 36 49)" />
          <rect x="32" y="56" width="44" height="7" rx="2.5" fill="#F6DB50" stroke="#163573" strokeWidth="0.9" />
          {/* Ketchup Bowl */}
          <circle cx="85" cy="56" r="9" fill="#DC2626" stroke="#FFFBDB" strokeWidth="1.5" />
          <line x1="46" y1="45" x2="52" y2="43" stroke="#038C33" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'dadinho':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="67" rx="42" ry="10" fill={dishShadow} />
          {/* Golden Crispy Tapioca Cubes */}
          <rect x="33" y="46" width="16" height="16" rx="3" fill="#EAB308" stroke="#163573" strokeWidth="1" />
          <rect x="52" y="47" width="16" height="16" rx="3" fill="#F6DB50" stroke="#163573" strokeWidth="1" />
          <rect x="42" y="31" width="17" height="16" rx="3" fill="#FDE047" stroke="#163573" strokeWidth="1" />
          {/* Spicy Chili Jam Bowl */}
          <rect x="73" y="50" width="18" height="12" rx="4" fill="#DC2626" stroke="#FFFBDB" strokeWidth="1.4" />
          <circle cx="48" cy="37" r="1.2" fill="#92400E" />
          <circle cx="53" cy="40" r="1.2" fill="#92400E" />
          <circle cx="39" cy="52" r="1.2" fill="#92400E" />
          <circle cx="59" cy="54" r="1.2" fill="#92400E" />
        </svg>
      );
    case 'batata':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="67" rx="42" ry="10" fill={dishShadow} />
          {/* Seasoned Potato Wedges (Batata Canoa) */}
          <path d="M28,56 Q44,38 60,54 Q44,62 28,56 Z" fill="#F6DB50" stroke="#163573" strokeWidth="1" />
          <path d="M38,44 Q56,28 72,44 Q56,51 38,44 Z" fill="#EAB308" stroke="#163573" strokeWidth="0.9" />
          <path d="M34,62 Q52,48 68,62 Q52,68 34,62 Z" fill="#FDE047" stroke="#163573" strokeWidth="0.9" />
          {/* Mayo & Ketchup Dip Cups */}
          <circle cx="83" cy="51" r="7" fill="#FFFBDB" stroke="#163573" strokeWidth="1.3" />
          <circle cx="85" cy="63" r="7" fill="#DC2626" stroke="#FFFBDB" strokeWidth="1.3" />
        </svg>
      );
    case 'picanha':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="58" rx="42" ry="16" fill="#163573" stroke="#4FC177" strokeWidth="1.5" />
          <ellipse cx="54" cy="54" rx="22" ry="11" fill="#991B1B" />
          <path d="M34,48 Q54,40 74,48" fill="none" stroke="#FFFBDB" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="45" y1="46" x2="43" y2="62" stroke="#450A0A" strokeWidth="2" />
          <line x1="54" y1="45" x2="52" y2="63" stroke="#450A0A" strokeWidth="2" />
          <line x1="63" y1="46" x2="61" y2="62" stroke="#450A0A" strokeWidth="2" />
          <circle cx="82" cy="56" r="8" fill="#F6DB50" />
          <circle cx="80" cy="53" r="2.2" fill="#038C33" />
        </svg>
      );
    case 'feijoada':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <path d="M32,44 L88,44 L82,68 C81,72 77,74 72,74 L48,74 C43,74 39,72 38,68 Z" fill="#163573" />
          <ellipse cx="60" cy="44" rx="28" ry="8" fill="#0F172A" stroke="#F6DB50" strokeWidth="1.8" />
          <circle cx="52" cy="44" r="4" fill="#B91C1C" />
          <circle cx="66" cy="43" r="4.5" fill="#D97706" />
          <circle cx="86" cy="64" r="8" fill="#F6DB50" stroke="#038C33" strokeWidth="1.5" />
        </svg>
      );
    case 'moqueca':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="54" rx="34" ry="16" fill="#163573" stroke="#F6DB50" strokeWidth="1.5" />
          <ellipse cx="60" cy="52" rx="29" ry="12" fill="#EA580C" />
          <path d="M46,50 C46,44 56,44 56,50" fill="none" stroke="#F6DB50" strokeWidth="4" strokeLinecap="round" />
          <path d="M62,53 C62,47 72,47 72,53" fill="none" stroke="#FFFBDB" strokeWidth="4" strokeLinecap="round" />
          <circle cx="58" cy="54" r="3" fill="#4FC177" />
        </svg>
      );
    case 'parmegiana':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="62" rx="40" ry="13" fill={dishShadow} />
          <rect x="34" y="44" width="38" height="18" rx="8" fill="#DC2626" />
          <path d="M38,48 Q53,42 68,48 Q64,56 52,55 Q42,57 38,48 Z" fill="#F6DB50" />
          <rect x="74" y="48" width="14" height="4" rx="2" fill="#F6DB50" stroke="#163573" strokeWidth="0.6" />
          <rect x="76" y="54" width="14" height="4" rx="2" fill="#EAB308" />
        </svg>
      );
    case 'pudim':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="66" rx="38" ry="10" fill={dishShadow} />
          <path d="M40,62 L46,38 L74,38 L80,62 Z" fill="#F6DB50" stroke="#163573" strokeWidth="1" />
          <path d="M45,38 L75,38 L73,44 Q60,48 47,44 Z" fill="#92400E" />
        </svg>
      );
    case 'brigadeiro':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="66" rx="40" ry="10" fill={dishShadow} />
          <circle cx="42" cy="54" r="10" fill="#163573" stroke="#F6DB50" strokeWidth="1.5" />
          <circle cx="60" cy="50" r="11" fill="#038C33" stroke="#FFFBDB" strokeWidth="1.5" />
          <circle cx="78" cy="54" r="10" fill="#F6DB50" stroke="#163573" strokeWidth="1.5" />
        </svg>
      );
    case 'petitgateau':
    default:
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full">
          <rect width="120" height="90" fill={plateBg} />
          <ellipse cx="60" cy="66" rx="38" ry="10" fill={dishShadow} />
          <rect x="38" y="42" width="24" height="20" rx="4" fill="#163573" />
          <path d="M48,54 Q56,62 66,62" fill="none" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
          <circle cx="74" cy="54" r="10" fill="#FFFBDB" stroke="#038C33" strokeWidth="1.5" />
        </svg>
      );
  }
};

// ============================================================================
// 5. MAIN APPLICATION COMPONENT (WITH LIGHT & DARK MODE)
// ============================================================================
// Shows the real dish photo when available, otherwise the SVG illustration.
const DishImage = ({ item, isDark }) => {
  const [failed, setFailed] = useState(false);
  if (item.image && !failed) {
    return (
      <img
        src={item.image}
        alt={item.name?.pt || item.id}
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    );
  }
  return <DishArtwork type={item.illustrationType} isDark={isDark} />;
};

export default function App() {
  // Theme Mode: 'light' | 'dark'
  const [theme, setTheme] = useState('light');
  const isDark = theme === 'dark';

  // Language & Table State
  const [lang, setLang] = useState('it'); // 'it' | 'pt' | 'en'
  const [tableNumber, setTableNumber] = useState('08');
  const [showTableSelector, setShowTableSelector] = useState(false);

  // Navigation & Filtering
  const [activeCategory, setActiveCategory] = useState('drinks');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart & Customization Modal State
  const [cart, setCart] = useState([]);
  const [customizingItem, setCustomizingItem] = useState(null);
  const [itemNote, setItemNote] = useState('');
  const [itemQty, setItemQty] = useState(1);

  // Drawers & Modals
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isBillOpen, setIsBillOpen] = useState(false);
  const [isKdsOpen, setIsKdsOpen] = useState(false);

  // Sent Orders & Live Station Queues
  const [sentTickets, setSentTickets] = useState([
    {
      id: 'BAR-104',
      table: '05',
      timestamp: '12:42',
      station: 'bar',
      status: 'preparing',
      items: [
        {
          name: {
            it: 'Caipirinha Classica di Lime',
            pt: 'Caipirinha Clássica de Limão',
            en: 'Classic Lime Caipirinha'
          },
          qty: 2,
          note: ''
        },
        {
          name: {
            it: 'Chopp Alla Brasiliana (400ml)',
            pt: 'Chopp Gelado Alla Brasiliana (400ml)',
            en: 'Alla Brasiliana Draft Chopp (400ml)'
          },
          qty: 1,
          note: ''
        }
      ]
    },
    {
      id: 'KIT-105',
      table: '05',
      timestamp: '12:42',
      station: 'kitchen',
      status: 'preparing',
      items: [
        {
          name: {
            it: 'Coxinha de Frango com Catupiry (4 pz)',
            pt: 'Coxinha de Frango com Catupiry (4 un)',
            en: 'Chicken & Catupiry Croquettes (4 pcs)'
          },
          qty: 1,
          note: ''
        },
        {
          name: {
            it: 'Picanha na Chapa alla Brasiliana',
            pt: 'Picanha na Chapa à Moda da Casa',
            en: 'Sizzling Picanha Steak Skillet'
          },
          qty: 1,
          note: 'Ben cotto'
        }
      ]
    }
  ]);

  const [tableConfirmedOrders, setTableConfirmedOrders] = useState([]);
  const [toast, setToast] = useState(null);

  const t = TRANSLATIONS[lang];

  const triggerToast = (title, subtitle, accent = 'green') => {
    setToast({ title, subtitle, accent });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Filtered Menu Items
  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchesCat = searchQuery.trim() !== '' ? true : item.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCat;
      const inName =
        item.name.it.toLowerCase().includes(q) ||
        item.name.pt.toLowerCase().includes(q) ||
        item.name.en.toLowerCase().includes(q);
      const inDesc =
        item.description.it.toLowerCase().includes(q) ||
        item.description.pt.toLowerCase().includes(q) ||
        item.description.en.toLowerCase().includes(q);
      return inName || inDesc;
    });
  }, [activeCategory, searchQuery]);

  // Cart Calculations
  const cartTotalCount = useMemo(() => cart.reduce((acc, item) => acc + item.qty, 0), [cart]);
  const cartTotalAmount = useMemo(
    () => cart.reduce((acc, item) => acc + item.price * item.qty, 0),
    [cart]
  );

  const barCartItems = useMemo(() => cart.filter((i) => i.station === 'bar'), [cart]);
  const kitchenCartItems = useMemo(() => cart.filter((i) => i.station === 'kitchen'), [cart]);

  const handleQuickAdd = (item) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((c) => c.id === item.id && !c.note);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].qty += 1;
        return updated;
      }
      return [...prev, { ...item, cartItemId: `${item.id}-${Date.now()}`, qty: 1, note: '' }];
    });
  };

  const openCustomizeModal = (item) => {
    setCustomizingItem(item);
    setItemNote('');
    setItemQty(1);
  };

  const confirmCustomAdd = () => {
    if (!customizingItem) return;
    setCart((prev) => [
      ...prev,
      {
        ...customizingItem,
        cartItemId: `${customizingItem.id}-${Date.now()}`,
        qty: itemQty,
        note: itemNote.trim()
      }
    ]);
    setCustomizingItem(null);
  };

  const updateCartQty = (cartItemId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.cartItemId === cartItemId ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  // ============================================================================
  // 6. CORE ORDER ROUTING LOGIC (SPLITS DRINKS TO BAR & FOOD TO KITCHEN)
  // ============================================================================
  const handleSendOrder = () => {
    if (cart.length === 0) return;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const randomCode = Math.floor(106 + Math.random() * 890);

    const barItems = cart.filter((item) => item.station === 'bar');
    const kitchenItems = cart.filter((item) => item.station === 'kitchen');

    const newTickets = [];

    if (barItems.length > 0) {
      newTickets.push({
        id: `BAR-${randomCode}`,
        table: tableNumber,
        timestamp: timeStr,
        station: 'bar',
        status: 'preparing',
        items: barItems.map((i) => ({ name: i.name, qty: i.qty, note: i.note }))
      });
    }

    if (kitchenItems.length > 0) {
      newTickets.push({
        id: `KIT-${randomCode}`,
        table: tableNumber,
        timestamp: timeStr,
        station: 'kitchen',
        status: 'preparing',
        items: kitchenItems.map((i) => ({ name: i.name, qty: i.qty, note: i.note }))
      });
    }

    setSentTickets((prev) => [...newTickets, ...prev]);

    const orderRecord = {
      id: `TBL-${randomCode}`,
      table: tableNumber,
      timestamp: timeStr,
      items: cart.map((i) => ({
        ...i,
        ticketId: i.station === 'bar' ? `BAR-${randomCode}` : `KIT-${randomCode}`
      })),
      total: cartTotalAmount
    };
    setTableConfirmedOrders((prev) => [orderRecord, ...prev]);

    const barCount = barItems.reduce((sum, i) => sum + i.qty, 0);
    const kitchenCount = kitchenItems.reduce((sum, i) => sum + i.qty, 0);
    const parts = [];
    if (barCount > 0) {
      parts.push(`${t.orderSentBar}: ${barCount} ${barCount === 1 ? t.itemWord : t.itemsWord}`);
    }
    if (kitchenCount > 0) {
      parts.push(`${t.orderSentKitchen}: ${kitchenCount} ${kitchenCount === 1 ? t.itemWord : t.itemsWord}`);
    }

    triggerToast(t.orderSentTitle, parts.join('  •  '), 'green');
    setCart([]);
    setIsCartOpen(false);
  };

  const markTicketReady = (ticketId) => {
    setSentTickets((prev) =>
      prev.map((ticket) => (ticket.id === ticketId ? { ...ticket, status: 'ready' } : ticket))
    );
  };

  const handleCallWaiter = () => {
    triggerToast(t.waiterCalledTitle, `${t.waiterCalledDesc} ${tableNumber}`, 'gold');
  };

  const categoryList = [
    { id: 'drinks', icon: Wine, station: 'bar' },
    { id: 'entradas', icon: Flame, station: 'kitchen' },
    { id: 'plates', icon: UtensilsCrossed, station: 'kitchen' },
    { id: 'desserts', icon: IceCream, station: 'kitchen' }
  ];

  const barQueue = useMemo(() => sentTickets.filter((t) => t.station === 'bar'), [sentTickets]);
  const kitchenQueue = useMemo(() => sentTickets.filter((t) => t.station === 'kitchen'), [sentTickets]);

  const tableBillTotal = useMemo(
    () =>
      tableConfirmedOrders
        .filter((o) => o.table === tableNumber)
        .reduce((sum, o) => sum + o.total, 0),
    [tableConfirmedOrders, tableNumber]
  );

  const currentTableOrders = useMemo(
    () => tableConfirmedOrders.filter((o) => o.table === tableNumber),
    [tableConfirmedOrders, tableNumber]
  );

  const formatPrice = (val) => `€ ${val.toFixed(2).replace('.', ',')}`;

  return (
    <div
      className={`min-h-screen w-full flex items-center justify-center p-2 sm:p-4 font-sans transition-colors duration-300 ${
        isDark
          ? 'bg-[#060E20] text-[#FFFBDB] selection:bg-[#4FC177] selection:text-[#163573]'
          : 'bg-[#E9E3B8] text-[#163573] selection:bg-[#038C33] selection:text-[#FFFBDB]'
      }`}
    >
      {/* ===================================================================== */}
      {/* TABLET LANDSCAPE SHELL                                                */}
      {/* ===================================================================== */}
      <div
        className={`w-full max-w-[1380px] h-[94vh] min-h-[600px] rounded-[28px] border-[6px] flex overflow-hidden relative transition-colors duration-300 ${
          isDark
            ? 'bg-[#0B1938] border-[#163573] shadow-[0_25px_70px_rgba(3,8,20,0.9)]'
            : 'bg-[#FFFBDB] border-[#163573] shadow-[0_25px_70px_rgba(22,53,115,0.22)]'
        }`}
      >
        {/* =================================================================== */}
      {/* TABLET LANDSCAPE SHELL                                                */}
      {/* =================================================================== */}
        <aside
          className={`w-28 sm:w-36 md:w-44 border-r flex flex-col justify-between py-4 px-2.5 shrink-0 z-20 transition-colors duration-300 ${
            isDark
              ? 'bg-[#08132B] border-[#163573]'
              : 'bg-[#FFF7C2] border-[#163573]/15'
          }`}
        >
          {/* Top Brand Logo (User's Exact Heart-Shaped Brazilian Flag Logo) */}
          <div>
            <AllaBrasilianaLogo subtitle={t.brandSubtitle} isDark={isDark} />
          </div>

          {/* Category Navigation Tabs */}
          <nav className="flex flex-col gap-2 my-2 overflow-y-auto no-scrollbar">
            {categoryList.map(({ id, icon: Icon, station }) => {
              const isActive = activeCategory === id && searchQuery.trim() === '';
              const catMeta = t.categories[id];
              return (
                <button
                  key={id}
                  onClick={() => {
                    setActiveCategory(id);
                    setSearchQuery('');
                  }}
                  className={`group relative flex flex-col items-center justify-center py-3 px-2 rounded-2xl transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#038C33] text-[#FFFBDB] shadow-lg shadow-[#038C33]/35 scale-[1.02] ring-2 ring-[#F6DB50]'
                      : isDark
                      ? 'bg-[#10244E]/80 text-[#FFFBDB]/75 hover:bg-[#163573] hover:text-[#FFFBDB]'
                      : 'bg-white/80 text-[#163573]/80 hover:bg-white hover:text-[#163573] border border-[#163573]/10'
                  }`}
                >
                  <Icon
                    className={`w-6 h-6 mb-1.5 ${
                      isActive
                        ? 'text-[#F6DB50]'
                        : isDark
                        ? 'text-[#4FC177]'
                        : 'text-[#038C33]'
                    }`}
                  />
                  <span className="text-xs sm:text-[13px] font-extrabold tracking-tight text-center leading-tight">
                    {catMeta.short}
                  </span>
                  <span
                    className={`mt-1 text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold ${
                      isActive
                        ? 'bg-[#F6DB50] text-[#163573]'
                        : station === 'bar'
                        ? isDark
                          ? 'bg-[#F6DB50]/20 text-[#F6DB50]'
                          : 'bg-[#F6DB50]/65 text-[#163573]'
                        : isDark
                        ? 'bg-[#4FC177]/20 text-[#4FC177]'
                        : 'bg-[#4FC177]/25 text-[#038C33]'
                    }`}
                  >
                    {catMeta.stationLabel}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Bottom Controls: Trilingual Flag Switcher + Station KDS Button */}
          <div
            className={`flex flex-col gap-2.5 pt-2.5 border-t ${
              isDark ? 'border-[#163573]' : 'border-[#163573]/15'
            }`}
          >
            {/* Language Switcher: IT / PT / EN */}
            <div
              className={`flex items-center justify-center gap-1.5 p-1.5 rounded-xl border ${
                isDark
                  ? 'bg-[#0B1938] border-[#163573]'
                  : 'bg-white/90 border-[#163573]/15'
              }`}
            >
              {[
                { code: 'it', label: 'IT', flag: '🇮🇹' },
                { code: 'pt', label: 'PT', flag: '🇧🇷' },
                { code: 'en', label: 'EN', flag: '🇬🇧' }
              ].map((item) => (
                <button
                  key={item.code}
                  onClick={() => setLang(item.code)}
                  title={item.label}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold flex flex-col items-center justify-center transition-all cursor-pointer ${
                    lang === item.code
                      ? 'bg-[#163573] text-[#F6DB50] shadow-md'
                      : isDark
                      ? 'text-[#FFFBDB]/70 hover:bg-[#163573]/50 hover:text-[#FFFBDB]'
                      : 'text-[#163573]/70 hover:bg-[#FFFBDB] hover:text-[#163573]'
                  }`}
                >
                  <span className="text-sm leading-none">{item.flag}</span>
                  <span className="text-[9px] mt-0.5">{item.label}</span>
                </button>
              ))}
            </div>

            {/* Station Routing Monitor Toggle (Kitchen vs Bar Demo) */}
            <button
              onClick={() => setIsKdsOpen(true)}
              className={`w-full py-2 px-2 rounded-xl border flex items-center justify-center gap-1.5 text-[11px] font-extrabold transition-all cursor-pointer ${
                isDark
                  ? 'bg-[#10244E] hover:bg-[#163573] border-[#4FC177]/35 text-[#4FC177]'
                  : 'bg-[#163573] hover:bg-[#1E4491] border-[#163573] text-[#FFFBDB]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 shrink-0 text-[#F6DB50]" />
              <span className="truncate">{t.stationMonitorShort}</span>
              {sentTickets.filter((x) => x.status === 'preparing').length > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#4FC177] animate-pulse shrink-0" />
              )}
            </button>
          </div>
        </aside>

        {/* =================================================================== */}
        {/* MAIN CONTENT AREA (Top Header + Hero Banner + Menu Grid)            */}
        {/* =================================================================== */}
        <div className="flex-1 flex flex-col min-w-0 relative">
          {/* TOP HEADER BAR */}
          <header
            className={`h-16 sm:h-[72px] px-4 sm:px-6 border-b backdrop-blur-md flex items-center justify-between gap-2.5 sm:gap-3 shrink-0 z-10 transition-colors duration-300 ${
              isDark
                ? 'bg-[#0B1938]/95 border-[#163573]'
                : 'bg-[#FFFBDB]/95 border-[#163573]/15'
            }`}
          >
            {/* Left: Table Badge + Search Input */}
            <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
              <div className="relative">
                <button
                  onClick={() => setShowTableSelector(!showTableSelector)}
                  className="bg-[#038C33] hover:bg-[#049E3B] text-[#FFFBDB] px-3.5 py-2 rounded-xl font-extrabold text-xs sm:text-sm tracking-wide shadow-md shadow-[#038C33]/30 flex items-center gap-1.5 shrink-0 transition-transform active:scale-95 cursor-pointer"
                >
                  <span>{t.table}</span>
                  <span className="bg-[#F6DB50] text-[#163573] px-1.5 py-0.5 rounded-md font-black">
                    {tableNumber}
                  </span>
                </button>

                {/* Quick Table Selector Popover */}
                {showTableSelector && (
                  <div
                    className={`absolute left-0 mt-2 w-48 border rounded-2xl p-3 shadow-2xl z-50 ${
                      isDark
                        ? 'bg-[#10244E] border-[#4FC177]/40'
                        : 'bg-white border-[#163573]/20'
                    }`}
                  >
                    <div
                      className={`text-[11px] font-extrabold uppercase tracking-wider mb-2 ${
                        isDark ? 'text-[#4FC177]' : 'text-[#163573]'
                      }`}
                    >
                      {t.changeTable}
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {['01', '02', '04', '05', '08', '10', '12', '15'].map((num) => (
                        <button
                          key={num}
                          onClick={() => {
                            setTableNumber(num);
                            setShowTableSelector(false);
                          }}
                          className={`py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                            tableNumber === num
                              ? 'bg-[#038C33] text-[#FFFBDB]'
                              : isDark
                              ? 'bg-[#0B1938] text-[#FFFBDB] hover:bg-[#163573]'
                              : 'bg-[#FFFBDB] text-[#163573] hover:bg-[#F6DB50]/50'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Search Bar */}
              <div className="relative flex-1 max-w-xs sm:max-w-sm">
                <Search
                  className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                    isDark ? 'text-[#4FC177]' : 'text-[#163573]/60'
                  }`}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className={`w-full border rounded-xl pl-10 pr-8 py-2 text-xs sm:text-sm outline-none transition-colors ${
                    isDark
                      ? 'bg-[#10244E] border-[#163573] focus:border-[#4FC177] text-[#FFFBDB] placeholder-[#FFFBDB]/45'
                      : 'bg-white border-[#163573]/20 focus:border-[#038C33] text-[#163573] placeholder-[#163573]/45'
                  }`}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer ${
                      isDark ? 'text-[#FFFBDB]/70 hover:text-white' : 'text-[#163573]/60 hover:text-[#163573]'
                    }`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Right: Dark/Light Mode Toggle, Call Waiter, Table Bill, Order Bag */}
            <div className="flex items-center gap-2 shrink-0">
              {/* DARK / LIGHT MODE TOGGLE BUTTON */}
              <button
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                title={isDark ? t.lightMode : t.darkMode}
                aria-label={isDark ? t.lightMode : t.darkMode}
                className={`p-2.5 rounded-xl border transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 text-xs font-extrabold ${
                  isDark
                    ? 'bg-[#10244E] hover:bg-[#163573] border-[#F6DB50]/40 text-[#F6DB50]'
                    : 'bg-white hover:bg-[#FFF7C2] border-[#163573]/20 text-[#163573]'
                }`}
              >
                {isDark ? <Sun className="w-4 h-4 text-[#F6DB50]" /> : <Moon className="w-4 h-4 text-[#163573]" />}
                <span className="hidden xl:inline">{isDark ? t.lightMode : t.darkMode}</span>
              </button>

              {/* Call Waiter */}
              <button
                onClick={handleCallWaiter}
                className={`px-3 py-2 rounded-xl border flex items-center gap-2 text-xs font-extrabold transition-all active:scale-95 cursor-pointer ${
                  isDark
                    ? 'bg-[#10244E] hover:bg-[#163573] border-[#163573] text-[#FFFBDB]'
                    : 'bg-white hover:bg-[#FFF7C2] border-[#163573]/20 text-[#163573]'
                }`}
              >
                <Bell className={`w-4 h-4 ${isDark ? 'text-[#F6DB50]' : 'text-[#038C33]'}`} />
                <span className="hidden md:inline">{t.callWaiter}</span>
              </button>

              {/* Table Bill */}
              <button
                onClick={() => setIsBillOpen(true)}
                className={`px-3 py-2 rounded-xl border flex items-center gap-2 text-xs font-extrabold transition-all active:scale-95 cursor-pointer relative ${
                  isDark
                    ? 'bg-[#10244E] hover:bg-[#163573] border-[#163573] text-[#FFFBDB]'
                    : 'bg-white hover:bg-[#FFF7C2] border-[#163573]/20 text-[#163573]'
                }`}
              >
                <Receipt className={`w-4 h-4 ${isDark ? 'text-[#4FC177]' : 'text-[#038C33]'}`} />
                <span className="hidden sm:inline">{t.bill}</span>
                {currentTableOrders.length > 0 && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#038C33] ring-2 ring-[#F6DB50]" />
                )}
              </button>

              {/* Order Bag */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[#F6DB50] hover:brightness-105 text-[#163573] border border-[#163573]/20 flex items-center gap-2 text-xs sm:text-sm font-black shadow-lg shadow-[#163573]/20 transition-all active:scale-95 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#163573]" />
                <span className="hidden sm:inline">{t.bag}</span>
                <span className="bg-[#163573] text-[#FFFBDB] px-2 py-0.5 rounded-lg text-xs font-extrabold">
                  {cartTotalCount}
                </span>
              </button>
            </div>
          </header>

          {/* TOAST NOTIFICATION BANNER */}
          {toast && (
            <div
              className={`mx-4 sm:mx-6 mt-3 px-4 py-3 rounded-2xl border-2 shadow-2xl flex items-center justify-between gap-3 z-30 ${
                isDark
                  ? 'bg-[#10244E] border-[#4FC177] text-[#FFFBDB]'
                  : 'bg-white border-[#038C33] text-[#163573]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    toast.accent === 'green'
                      ? 'bg-[#038C33] text-[#FFFBDB]'
                      : 'bg-[#F6DB50] text-[#163573]'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-extrabold">{toast.title}</div>
                  <div
                    className={`text-[11px] sm:text-xs font-medium ${
                      isDark ? 'text-[#FFFBDB]/80' : 'text-[#163573]/80'
                    }`}
                  >
                    {toast.subtitle}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setToast(null)}
                className="opacity-70 hover:opacity-100 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* SCROLLABLE MENU BODY */}
          <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-5">
            {/* HERO CATEGORY BANNER */}
            {searchQuery.trim() === '' && (
              <div
                className={`relative rounded-2xl overflow-hidden border p-4 sm:p-5 flex items-center justify-between gap-4 shadow-sm ${
                  isDark
                    ? 'bg-gradient-to-r from-[#163573] via-[#102A5C] to-[#0B253A] border-[#4FC177]/30'
                    : 'bg-gradient-to-r from-[#038C33] via-[#049638] to-[#163573] border-[#163573]/20'
                }`}
              >
                {/* Decorative Brazilian Gold Glow */}
                <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-[#F6DB50]/20 blur-2xl pointer-events-none" />
                <div className="space-y-1.5 max-w-xl relative z-10">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F6DB50] text-[#163573] text-[10px] font-black uppercase tracking-wider shadow-sm">
                    {activeCategory === 'drinks' ? (
                      <Wine className="w-3 h-3" />
                    ) : (
                      <ChefHat className="w-3 h-3" />
                    )}
                    <span>
                      {t.categories[activeCategory].stationLabel} • {filteredItems.length} {t.optionsCount}
                    </span>
                  </div>
                  <h1 className="text-lg sm:text-2xl font-black tracking-tight text-[#FFFBDB]">
                    {t.categories[activeCategory].bannerTitle}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#FFFBDB]/90 leading-relaxed">
                    {t.categories[activeCategory].bannerDesc}
                  </p>
                </div>

                {/* Decorative Emblem on Right */}
                <div className="hidden md:flex items-center justify-center w-20 h-20 rounded-2xl bg-[#FFFBDB]/15 border border-[#F6DB50]/40 shrink-0 backdrop-blur-sm">
                  {activeCategory === 'drinks' && <Wine className="w-10 h-10 text-[#F6DB50]" />}
                  {activeCategory === 'entradas' && <Flame className="w-10 h-10 text-[#F6DB50]" />}
                  {activeCategory === 'plates' && <UtensilsCrossed className="w-10 h-10 text-[#F6DB50]" />}
                  {activeCategory === 'desserts' && <IceCream className="w-10 h-10 text-[#F6DB50]" />}
                </div>
              </div>
            )}

            {/* MENU ITEMS GRID */}
            {filteredItems.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <p className={`text-sm font-semibold ${isDark ? 'text-[#FFFBDB]/70' : 'text-[#163573]/70'}`}>
                  {t.noSearchResults}
                </p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 rounded-xl bg-[#038C33] text-[#FFFBDB] text-xs font-extrabold cursor-pointer"
                >
                  {t.resetSearch}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-6">
                {filteredItems.map((item) => {
                  const qtyInCart = cart
                    .filter((c) => c.id === item.id)
                    .reduce((sum, c) => sum + c.qty, 0);

                  return (
                    <div
                      key={item.id}
                      className={`group rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 border ${
                        isDark
                          ? 'bg-[#10244E] hover:bg-[#142D61] border-[#163573] hover:border-[#4FC177] shadow-lg shadow-[#050B18]/60'
                          : 'bg-white hover:bg-[#FFFDF2] border-[#163573]/15 hover:border-[#038C33] shadow-md shadow-[#163573]/5'
                      }`}
                    >
                      {/* Top Artwork + Badges */}
                      <div>
                        <div
                          className={`relative h-32 sm:h-36 w-full overflow-hidden border-b ${
                            isDark ? 'border-[#163573]' : 'border-[#163573]/10'
                          }`}
                        >
                          <DishImage item={item} isDark={isDark} />

                          {/* Top Left Dietary / Highlight Tag */}
                          <span
                            className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg text-[10px] font-extrabold backdrop-blur-sm ${
                              isDark
                                ? 'bg-[#0B1938]/90 text-[#F6DB50] border border-[#F6DB50]/30'
                                : 'bg-[#163573] text-[#FFFBDB]'
                            }`}
                          >
                            {item.tag[lang]}
                          </span>

                          {/* Top Right Station Routing Indicator (Bar vs Kitchen) */}
                          <span
                            className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm ${
                              item.station === 'bar'
                                ? 'bg-[#F6DB50] text-[#163573]'
                                : 'bg-[#038C33] text-[#FFFBDB]'
                            }`}
                          >
                            {item.station === 'bar' ? (
                              <>
                                <Wine className="w-3 h-3" /> Bar
                              </>
                            ) : (
                              <>
                                <ChefHat className="w-3 h-3" /> {t.categories.plates.stationLabel}
                              </>
                            )}
                          </span>

                          {/* Quantity Pill if already in Cart */}
                          {qtyInCart > 0 && (
                            <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#163573] text-[#F6DB50] border border-[#F6DB50] text-xs font-black shadow-lg">
                              {qtyInCart}x
                            </span>
                          )}
                        </div>

                        {/* Item Name & Description */}
                        <div className="p-3.5 pb-2">
                          <h3
                            className={`font-extrabold text-sm sm:text-[15px] leading-snug ${
                              isDark ? 'text-[#FFFBDB]' : 'text-[#163573]'
                            }`}
                          >
                            {item.name[lang]}
                          </h3>
                          <p
                            className={`mt-1 text-xs line-clamp-2 leading-relaxed ${
                              isDark ? 'text-[#FFFBDB]/75' : 'text-[#163573]/75'
                            }`}
                          >
                            {item.description[lang]}
                          </p>
                        </div>
                      </div>

                      {/* Bottom Price & Action Buttons */}
                      <div className="px-3.5 pb-3.5 pt-2 flex items-center justify-between gap-2">
                        <span
                          className={`text-base sm:text-lg font-black ${
                            isDark ? 'text-[#F6DB50]' : 'text-[#038C33]'
                          }`}
                        >
                          {formatPrice(item.price)}
                        </span>

                        <div className="flex items-center gap-2">
                          {/* Customize Notes Button */}
                          <button
                            onClick={() => openCustomizeModal(item)}
                            title={t.customizeTitle}
                            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                              isDark
                                ? 'bg-[#0B1938] hover:bg-[#163573] text-[#4FC177]'
                                : 'bg-[#FFFBDB] hover:bg-[#F6DB50]/50 text-[#163573] border border-[#163573]/15'
                            }`}
                          >
                            <SlidersHorizontal className="w-4 h-4" />
                          </button>

                          {/* Prominent Circular + Add Button */}
                          <button
                            onClick={() => handleQuickAdd(item)}
                            aria-label={t.addToOrder}
                            className="w-10 h-10 rounded-full bg-[#038C33] hover:bg-[#4FC177] text-[#FFFBDB] hover:text-[#163573] flex items-center justify-center shadow-md shadow-[#038C33]/30 transition-all active:scale-90 cursor-pointer"
                          >
                            <Plus className="w-5 h-5 stroke-[2.75]" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>

        {/* =================================================================== */}
        {/* MODAL 1: CUSTOMIZE ITEM & NOTES                                     */}
        {/* =================================================================== */}
        {customizingItem && (
          <div className="absolute inset-0 bg-[#060E20]/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div
              className={`w-full max-w-md border-2 rounded-3xl overflow-hidden shadow-2xl ${
                isDark
                  ? 'bg-[#10244E] border-[#4FC177]/50 text-[#FFFBDB]'
                  : 'bg-[#FFFBDB] border-[#163573] text-[#163573]'
              }`}
            >
              <div className="h-32 relative">
                <DishImage item={customizingItem} isDark={isDark} />
                <button
                  onClick={() => setCustomizingItem(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#163573] text-[#FFFBDB] flex items-center justify-center hover:brightness-110 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-black">{customizingItem.name[lang]}</h3>
                    <span
                      className={`text-base font-black ${
                        isDark ? 'text-[#F6DB50]' : 'text-[#038C33]'
                      }`}
                    >
                      {formatPrice(customizingItem.price)}
                    </span>
                  </div>
                  <p className="text-xs opacity-80 mt-1">{customizingItem.description[lang]}</p>
                </div>

                {/* Quick Note Pills */}
                <div className="space-y-2">
                  <label className="block text-xs font-extrabold">{t.notesLabel}</label>
                  <div className="flex flex-wrap gap-1.5">
                    {t.quickNotes.map((qn) => (
                      <button
                        key={qn}
                        type="button"
                        onClick={() => setItemNote((prev) => (prev ? `${prev}, ${qn}` : qn))}
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                          isDark
                            ? 'bg-[#0B1938] hover:bg-[#163573] border-[#4FC177]/30 text-[#FFFBDB]'
                            : 'bg-white hover:bg-[#F6DB50]/40 border-[#163573]/20 text-[#163573]'
                        }`}
                      >
                        + {qn}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={itemNote}
                    onChange={(e) => setItemNote(e.target.value)}
                    placeholder={t.notesPlaceholder}
                    className={`w-full border rounded-xl px-3.5 py-2.5 text-xs outline-none ${
                      isDark
                        ? 'bg-[#0B1938] border-[#163573] focus:border-[#4FC177] text-[#FFFBDB]'
                        : 'bg-white border-[#163573]/25 focus:border-[#038C33] text-[#163573]'
                    }`}
                  />
                </div>

                {/* Quantity & Confirm */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <div
                    className={`flex items-center gap-3 border rounded-xl px-3 py-2 ${
                      isDark
                        ? 'bg-[#0B1938] border-[#163573]'
                        : 'bg-white border-[#163573]/20'
                    }`}
                  >
                    <button
                      onClick={() => setItemQty(Math.max(1, itemQty - 1))}
                      className="opacity-75 hover:opacity-100 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-black text-sm w-5 text-center">{itemQty}</span>
                    <button
                      onClick={() => setItemQty(itemQty + 1)}
                      className="text-[#038C33] hover:brightness-110 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={confirmCustomAdd}
                    className="flex-1 py-3 px-4 rounded-xl bg-[#038C33] hover:bg-[#049E3B] text-[#FFFBDB] font-black text-xs sm:text-sm shadow-lg cursor-pointer"
                  >
                    {t.confirmAdd} • {formatPrice(customizingItem.price * itemQty)}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* DRAWER 2: ORDER BAG WITH LIVE BAR vs KITCHEN ROUTING PREVIEW        */}
        {/* =================================================================== */}
        {isCartOpen && (
          <div className="absolute inset-0 bg-[#060E20]/75 backdrop-blur-sm z-50 flex justify-end">
            <div
              className={`w-full max-w-md border-l-2 h-full flex flex-col justify-between shadow-2xl ${
                isDark
                  ? 'bg-[#0B1938] border-[#163573] text-[#FFFBDB]'
                  : 'bg-[#FFFBDB] border-[#163573] text-[#163573]'
              }`}
            >
              {/* Header */}
              <div
                className={`p-5 border-b flex items-center justify-between ${
                  isDark ? 'border-[#163573]' : 'border-[#163573]/15'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className={`w-5 h-5 ${isDark ? 'text-[#F6DB50]' : 'text-[#038C33]'}`} />
                  <h2 className="text-lg font-black">
                    {t.cartTitle} ({t.table} {tableNumber})
                  </h2>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                    isDark ? 'bg-[#10244E] text-[#FFFBDB]' : 'bg-white text-[#163573]'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Cart Items Split Visually into Bar vs Kitchen */}
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <ShoppingBag className="w-12 h-12 opacity-30 mb-3" />
                    <p className="font-extrabold text-sm">{t.cartEmpty}</p>
                    <p className="text-xs opacity-70 mt-1 max-w-xs">{t.cartEmptySub}</p>
                  </div>
                ) : (
                  <>
                    {/* BAR SECTION (Drinks Only) */}
                    {barCartItems.length > 0 && (
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider bg-[#F6DB50] text-[#163573] px-3 py-1.5 rounded-xl">
                          <Wine className="w-4 h-4" />
                          <span>{t.barGroupTitle}</span>
                        </div>
                        {barCartItems.map((item) => (
                          <div
                            key={item.cartItemId}
                            className={`border rounded-2xl p-3 flex items-center justify-between gap-3 ${
                              isDark
                                ? 'bg-[#10244E] border-[#163573]'
                                : 'bg-white border-[#163573]/15'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-extrabold truncate">
                                {item.name[lang]}
                              </div>
                              {item.note && (
                                <div className="text-[11px] text-[#038C33] font-bold mt-0.5">
                                  Note: {item.note}
                                </div>
                              )}
                              <div
                                className={`text-xs font-bold mt-0.5 ${
                                  isDark ? 'text-[#F6DB50]' : 'text-[#038C33]'
                                }`}
                              >
                                {formatPrice(item.price * item.qty)}
                              </div>
                            </div>
                            <div
                              className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 border ${
                                isDark
                                  ? 'bg-[#0B1938] border-[#163573]'
                                  : 'bg-[#FFFBDB] border-[#163573]/15'
                              }`}
                            >
                              <button
                                onClick={() => updateCartQty(item.cartItemId, -1)}
                                className="opacity-75 hover:opacity-100 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-black w-4 text-center">{item.qty}</span>
                              <button
                                onClick={() => updateCartQty(item.cartItemId, 1)}
                                className="text-[#038C33] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* KITCHEN SECTION (Entradas, Plates, Desserts) */}
                    {kitchenCartItems.length > 0 && (
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider bg-[#038C33] text-[#FFFBDB] px-3 py-1.5 rounded-xl">
                          <ChefHat className="w-4 h-4 text-[#F6DB50]" />
                          <span>{t.kitchenGroupTitle}</span>
                        </div>
                        {kitchenCartItems.map((item) => (
                          <div
                            key={item.cartItemId}
                            className={`border rounded-2xl p-3 flex items-center justify-between gap-3 ${
                              isDark
                                ? 'bg-[#10244E] border-[#163573]'
                                : 'bg-white border-[#163573]/15'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-extrabold truncate">
                                {item.name[lang]}
                              </div>
                              {item.note && (
                                <div className="text-[11px] text-[#038C33] font-bold mt-0.5">
                                  Note: {item.note}
                                </div>
                              )}
                              <div
                                className={`text-xs font-bold mt-0.5 ${
                                  isDark ? 'text-[#4FC177]' : 'text-[#038C33]'
                                }`}
                              >
                                {formatPrice(item.price * item.qty)}
                              </div>
                            </div>
                            <div
                              className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 border ${
                                isDark
                                  ? 'bg-[#0B1938] border-[#163573]'
                                  : 'bg-[#FFFBDB] border-[#163573]/15'
                              }`}
                            >
                              <button
                                onClick={() => updateCartQty(item.cartItemId, -1)}
                                className="opacity-75 hover:opacity-100 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-black w-4 text-center">{item.qty}</span>
                              <button
                                onClick={() => updateCartQty(item.cartItemId, 1)}
                                className="text-[#038C33] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Footer Checkout */}
              {cart.length > 0 && (
                <div
                  className={`p-5 border-t space-y-3 ${
                    isDark
                      ? 'border-[#163573] bg-[#08132B]'
                      : 'border-[#163573]/15 bg-[#FFF7C2]'
                  }`}
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold opacity-80">{t.total}</span>
                    <span className="text-xl font-black">{formatPrice(cartTotalAmount)}</span>
                  </div>
                  <button
                    onClick={handleSendOrder}
                    className="w-full py-3.5 rounded-2xl bg-[#038C33] hover:bg-[#049E3B] text-[#FFFBDB] font-black text-sm shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
                  >
                    <span>{t.sendOrderBtn}</span>
                    <ArrowRight className="w-4 h-4 text-[#F6DB50]" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* DRAWER 3: TABLE BILL & LIVE ORDER TRACKER                           */}
        {/* =================================================================== */}
        {isBillOpen && (
          <div className="absolute inset-0 bg-[#060E20]/75 backdrop-blur-sm z-50 flex justify-end">
            <div
              className={`w-full max-w-md border-l-2 h-full flex flex-col justify-between shadow-2xl ${
                isDark
                  ? 'bg-[#0B1938] border-[#163573] text-[#FFFBDB]'
                  : 'bg-[#FFFBDB] border-[#163573] text-[#163573]'
              }`}
            >
              <div
                className={`p-5 border-b flex items-center justify-between ${
                  isDark ? 'border-[#163573]' : 'border-[#163573]/15'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Receipt className={`w-5 h-5 ${isDark ? 'text-[#4FC177]' : 'text-[#038C33]'}`} />
                  <h2 className="text-lg font-black">
                    {t.billTitle} • {t.table} {tableNumber}
                  </h2>
                </div>
                <button
                  onClick={() => setIsBillOpen(false)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                    isDark ? 'bg-[#10244E] text-[#FFFBDB]' : 'bg-white text-[#163573]'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {currentTableOrders.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <Receipt className="w-12 h-12 opacity-30 mb-3" />
                    <p className="text-sm font-semibold opacity-75">{t.billEmpty}</p>
                  </div>
                ) : (
                  currentTableOrders.map((order) => (
                    <div
                      key={order.id}
                      className={`border rounded-2xl p-4 space-y-2.5 ${
                        isDark
                          ? 'bg-[#10244E] border-[#163573]'
                          : 'bg-white border-[#163573]/15'
                      }`}
                    >
                      <div
                        className={`flex items-center justify-between text-xs border-b pb-2 ${
                          isDark ? 'border-[#163573]' : 'border-[#163573]/10'
                        }`}
                      >
                        <span className="font-black">{order.id}</span>
                        <span className="opacity-70">{order.timestamp}</span>
                      </div>
                      {order.items.map((item, idx) => {
                        const liveTicket = sentTickets.find((tk) => tk.id === item.ticketId);
                        const isReady = liveTicket?.status === 'ready';
                        return (
                          <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <span
                                className={`font-black mr-1.5 ${
                                  isDark ? 'text-[#F6DB50]' : 'text-[#038C33]'
                                }`}
                              >
                                {item.qty}x
                              </span>
                              <span className="font-semibold">{item.name[lang]}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                  isReady
                                    ? 'bg-[#038C33] text-[#FFFBDB]'
                                    : 'bg-[#F6DB50] text-[#163573]'
                                }`}
                              >
                                {isReady ? t.statusReady : t.statusPreparing}
                              </span>
                              <span className="font-extrabold">
                                {formatPrice(item.price * item.qty)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>

              {currentTableOrders.length > 0 && (
                <div
                  className={`p-5 border-t space-y-3 ${
                    isDark
                      ? 'border-[#163573] bg-[#08132B]'
                      : 'border-[#163573]/15 bg-[#FFF7C2]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold opacity-80">{t.total}</span>
                    <span className="text-xl font-black">{formatPrice(tableBillTotal)}</span>
                  </div>
                  <button
                    onClick={() => {
                      setIsBillOpen(false);
                      triggerToast(t.billRequestedToast, `${t.table} ${tableNumber}`, 'gold');
                    }}
                    className="w-full py-3.5 rounded-2xl bg-[#163573] hover:bg-[#1E4491] text-[#FFFBDB] font-black text-sm cursor-pointer"
                  >
                    {t.requestBillBtn}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* MODAL 4: SPLIT STATION KDS MONITOR (BAR DISPLAY vs KITCHEN DISPLAY) */}
        {/* =================================================================== */}
        {isKdsOpen && (
          <div className="absolute inset-0 bg-[#060E20]/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-5">
            <div
              className={`w-full h-full border-2 rounded-3xl flex flex-col overflow-hidden shadow-2xl ${
                isDark
                  ? 'bg-[#0B1938] border-[#4FC177]/40 text-[#FFFBDB]'
                  : 'bg-[#FFFBDB] border-[#163573] text-[#163573]'
              }`}
            >
              {/* KDS Top Header */}
              <div
                className={`px-5 py-4 border-b flex items-center justify-between gap-4 ${
                  isDark
                    ? 'bg-[#08132B] border-[#163573]'
                    : 'bg-[#163573] text-[#FFFBDB] border-[#163573]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Monitor className="w-5 h-5 text-[#F6DB50]" />
                    <h2 className="text-base sm:text-lg font-black">{t.kdsTitle}</h2>
                  </div>
                  <p className="text-xs opacity-80 mt-0.5">{t.kdsSubtitle}</p>
                </div>
                <button
                  onClick={() => setIsKdsOpen(false)}
                  className="w-9 h-9 rounded-full bg-[#FFFBDB]/15 hover:bg-[#FFFBDB]/25 text-[#FFFBDB] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Dual Independent Displays: LEFT = BAR ONLY | RIGHT = KITCHEN ONLY */}
              <div
                className={`flex-1 grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x overflow-hidden ${
                  isDark ? 'divide-[#163573]' : 'divide-[#163573]/20'
                }`}
              >
                {/* ---------------- BAR TERMINAL (DRINKS ONLY) ---------------- */}
                <div className="flex flex-col h-full overflow-hidden">
                  <div className="px-5 py-3 bg-[#F6DB50] text-[#163573] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#163573] text-[#F6DB50] flex items-center justify-center">
                        <Wine className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black tracking-wide">{t.barScreenTitle}</h3>
                        <p className="text-[11px] font-bold opacity-80">{t.barScreenSub}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#163573] text-[#FFFBDB] text-xs font-black">
                      {barQueue.length}
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {barQueue.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs opacity-60">
                        {t.noPendingOrders}
                      </div>
                    ) : (
                      barQueue.map((ticket) => (
                        <div
                          key={ticket.id}
                          className={`rounded-2xl p-4 border-2 transition-all ${
                            ticket.status === 'ready'
                              ? 'opacity-65 border-[#4FC177]/40'
                              : isDark
                              ? 'bg-[#10244E] border-[#F6DB50]/60 shadow-lg'
                              : 'bg-white border-[#F6DB50] shadow-md'
                          }`}
                        >
                          <div
                            className={`flex items-center justify-between pb-2 mb-2 border-b ${
                              isDark ? 'border-[#163573]' : 'border-[#163573]/10'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-lg bg-[#163573] text-[#F6DB50] text-xs font-black">
                                {t.table} {ticket.table}
                              </span>
                              <span className="text-xs font-mono opacity-75">{ticket.id}</span>
                            </div>
                            <span className="text-xs opacity-75 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {ticket.timestamp}
                            </span>
                          </div>

                          <ul className="space-y-1.5 mb-3">
                            {ticket.items.map((it, i) => (
                              <li key={i} className="text-xs sm:text-sm">
                                <span
                                  className={`font-black mr-2 ${
                                    isDark ? 'text-[#F6DB50]' : 'text-[#038C33]'
                                  }`}
                                >
                                  {it.qty}x
                                </span>
                                <span className="font-bold">{it.name[lang]}</span>
                                {it.note && (
                                  <span className="block ml-6 text-[11px] text-[#038C33] font-bold italic">
                                    → {it.note}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>

                          {ticket.status === 'preparing' ? (
                            <button
                              onClick={() => markTicketReady(ticket.id)}
                              className="w-full py-2 rounded-xl bg-[#F6DB50] hover:brightness-105 text-[#163573] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Check className="w-4 h-4" /> {t.markReady}
                            </button>
                          ) : (
                            <div className="w-full py-1.5 rounded-xl bg-[#038C33]/20 text-[#038C33] font-extrabold text-xs text-center">
                              ✓ {t.completedBadge}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* -------- KITCHEN TERMINAL (ENTRADAS, PLATES, DESSERTS) -------- */}
                <div className="flex flex-col h-full overflow-hidden">
                  <div className="px-5 py-3 bg-[#038C33] text-[#FFFBDB] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#FFFBDB] text-[#038C33] flex items-center justify-center">
                        <ChefHat className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black tracking-wide">{t.kitchenScreenTitle}</h3>
                        <p className="text-[11px] opacity-85">{t.kitchenScreenSub}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#F6DB50] text-[#163573] text-xs font-black">
                      {kitchenQueue.length}
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {kitchenQueue.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs opacity-60">
                        {t.noPendingOrders}
                      </div>
                    ) : (
                      kitchenQueue.map((ticket) => (
                        <div
                          key={ticket.id}
                          className={`rounded-2xl p-4 border-2 transition-all ${
                            ticket.status === 'ready'
                              ? 'opacity-65 border-[#4FC177]/40'
                              : isDark
                              ? 'bg-[#10244E] border-[#4FC177]/60 shadow-lg'
                              : 'bg-white border-[#038C33]/50 shadow-md'
                          }`}
                        >
                          <div
                            className={`flex items-center justify-between pb-2 mb-2 border-b ${
                              isDark ? 'border-[#163573]' : 'border-[#163573]/10'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-lg bg-[#038C33] text-[#FFFBDB] text-xs font-black">
                                {t.table} {ticket.table}
                              </span>
                              <span className="text-xs font-mono opacity-75">{ticket.id}</span>
                            </div>
                            <span className="text-xs opacity-75 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {ticket.timestamp}
                            </span>
                          </div>

                          <ul className="space-y-1.5 mb-3">
                            {ticket.items.map((it, i) => (
                              <li key={i} className="text-xs sm:text-sm">
                                <span
                                  className={`font-black mr-2 ${
                                    isDark ? 'text-[#4FC177]' : 'text-[#038C33]'
                                  }`}
                                >
                                  {it.qty}x
                                </span>
                                <span className="font-bold">{it.name[lang]}</span>
                                {it.note && (
                                  <span className="block ml-6 text-[11px] text-[#038C33] font-bold italic">
                                    → {it.note}
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>

                          {ticket.status === 'preparing' ? (
                            <button
                              onClick={() => markTicketReady(ticket.id)}
                              className="w-full py-2 rounded-xl bg-[#038C33] hover:bg-[#4FC177] text-[#FFFBDB] hover:text-[#163573] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Check className="w-4 h-4" /> {t.markReady}
                            </button>
                          ) : (
                            <div className="w-full py-1.5 rounded-xl bg-[#038C33]/20 text-[#038C33] font-extrabold text-xs text-center">
                              ✓ {t.completedBadge}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
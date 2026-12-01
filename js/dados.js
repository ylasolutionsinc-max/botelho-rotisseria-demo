/* Dados da demo, tirados do Instagram público da Botelho (cardápio de fim de ano de 2025 e posts).
   Sem preços: os pedidos do dia a dia são feitos pelo iFood; datas especiais pelo WhatsApp. */
window.BOTELHO = {
  whats: "5534998641100",
  // link da loja no iFood. Vazio = os botões do iFood ficam escondidos (pedidos do dia a dia são só pelo iFood)
  ifood: "",
  // 0 = domingo ... 6 = sábado; [abre, fecha] em horas (14.5 = 14h30). Fonte: Google Maps da loja
  horario: { 0: [9, 14.5], 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [9, 20] },
  cardapio: [
    {
      id: "massas", nome: "Massas artesanais", itens: [
        { id: "lasanha", nome: "Lasanhas", det: "Bolonhesa, ao sugo, quatro queijos ou bacalhau", img: "massa-vinho" },
        { id: "rondeli", nome: "Rondeli, canelone e conchiglione", det: "Cinco queijos com nozes e passas ao molho branco, presunto com gorgonzola e pesto, frango com ervas, ricota com espinafre e castanhas", img: "massas-frescas" },
        { id: "nhoque", nome: "Nhoque recheado com muçarela", det: "Ao sugo, à bolonhesa ou com frango", img: "nhoque-panela" },
        { id: "ravioli", nome: "Raviolis", det: "Quatro queijos, muçarela ao pesto na massa de espinafre, bacalhau, alho-poró na massa de beterraba, búfala com limão e manjericão", img: "congelados" },
        { id: "minipizza", nome: "Mini pizzas", det: "Seis minutos na air fryer e estão prontas, crocantes", img: "minipizza" }
      ]
    },
    {
      id: "pratos", nome: "Pratos prontos", itens: [
        { id: "bacalhau", nome: "Bacalhau ao forno", det: "Com batatas, pimentões, tomate e azeitonas. A escolha certa para o domingo", img: "bacalhau" },
        { id: "file", nome: "Filé ao molho madeira", det: "Vendido por quilo, pronto para a mesa", img: "pratos-prontos" },
        { id: "pernil", nome: "Pernil de cordeiro assado", det: "Vendido por quilo, pronto para a mesa", img: "pratos-prontos" },
        { id: "lombo", nome: "Lombo e frango defumados", det: "Lombo defumado ou frango inteiro defumado", img: "pratos-prontos" },
        { id: "peru", nome: "Peru e chester", det: "Os assados do fim de ano, por encomenda", img: "pratos-prontos" }
      ]
    },
    {
      id: "acomp", nome: "Acompanhamentos", itens: [
        { id: "maionese", nome: "Maionese", det: "Vendida por quilo", img: null },
        { id: "salpicao", nome: "Salpicão", det: "Vendido por quilo", img: null },
        { id: "farofa", nome: "Farofa natalina", det: "Vendida por quilo", img: null },
        { id: "arroz", nome: "Arroz com amêndoas e passas", det: "Ou arroz branco. Vendido por quilo", img: null },
        { id: "tropeiro", nome: "Feijão tropeiro", det: "Vendido por quilo", img: null }
      ]
    },
    {
      id: "doces", nome: "Sobremesas", itens: [
        { id: "pudim", nome: "Pudins", det: "Leite condensado ou Romeu e Julieta", img: null },
        { id: "bolo", nome: "Bolos recheados", det: "Por quilo, sob encomenda", img: null },
        { id: "bombom", nome: "Bombons Desejo & Sabor", det: "Sob consulta", img: null }
      ]
    }
  ]
};

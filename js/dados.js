// Dados do restaurante. Fontes: Instagram @aguadecococaruarurestaurante e Google Maps, lidos em 16/12/2026.
export const casa = {
  preco100g: 5.49, // cartaz na parede e posts de março e maio de 2026. CONFIRMAR com a casa.
  endereco: 'Rua Silvino Macedo, 160, Maurício de Nassau, Caruaru', // post de março de 2026 e Google Maps
  mapa: 'https://www.google.com/maps/search/?api=1&query=Restaurante%20%C3%81gua%20de%20Coco%20Caruaru&query_place_id=ChIJZVJa6qaLqQcREiG5T39hJXA',
  instagram: 'https://www.instagram.com/aguadecococaruarurestaurante/',
  // 0 = domingo. O Instagram diz segunda a sexta; o Google ainda lista sábado. CONFIRMAR.
  horas: { 1: [11, 15], 2: [11, 15], 3: [11, 15], 4: [11, 15], 5: [11, 15] },
};

// Cada prato: id (= img/c/<id>.webp), nome, gramas de uma colherada (ESTIMATIVA), formato da cuba (g = larga).
// Nomes com * no comentário foram lidos nas plaquinhas do buffet; os outros, pela foto. CONFIRMAR.
export const pista = [
  { id: 'saladas', nome: 'Saladas', texto: 'A pista começa fria. Pegue a pinça e vá sem pressa.', base: 'inox', itens: [
    ['vinagrete', 'Vinagrete', 30, 'g'], ['rucula', 'Rúcula', 15], ['couveflor', 'Couve-flor com cenoura', 40],
    ['beterraba', 'Beterraba com laranja', 40], ['batata', 'Batata temperada', 50, 'g'], ['pepino', 'Pepino com gergelim', 35],
    ['alfacetomate', 'Alface com tomate', 30], ['folhasroxas', 'Folhas roxas com repolho', 25, 'g'], ['legumes', 'Legumes em cubos', 45],
    ['graodebico', 'Salada de grão-de-bico', 45], ['saladabatata', 'Salada de batata', 50], ['tomate', 'Tomate com coentro', 35, 'g'],
    ['frangosalada', 'Salada com frango desfiado', 45], ['batataovo', 'Salada de batata com ovo', 50], ['saladacores', 'Repolho colorido', 30],
    ['legumescozidos', 'Legumes cozidos', 45, 'g'] ] },
  { id: 'mesa', nome: 'Mesa de beliscar', texto: 'Fritura crocante, conserva e farofa, na toalha de sempre.', base: 'toalha', itens: [
    ['pastel', 'Pastel de frango', 35], // *
    ['chips', 'Chips da casa', 15], ['bolinhofrango', 'Bolinho de frango', 30], // *
    ['croquete', 'Croquete', 35], ['iscas', 'Iscas empanadas', 35], ['berinjela', 'Berinjela empanada', 35], // *
    ['bananadoce', 'Bolinho de banana', 30], // *
    ['farofacasa', 'Farofa da casa', 25], // *
    ['farofa', 'Farofa com cheiro-verde', 25], ['ovocodorna', 'Ovo de codorna', 30], ['azeitona', 'Azeitona com queijo', 25],
    ['cebolinha', 'Cebolinha em conserva', 20], ['rabanete', 'Cebola roxa em conserva', 20], ['milho', 'Milho cozido', 30], ['melancia', 'Melancia', 60] ] },
  { id: 'quentes', nome: 'Arroz, feijão e massa', texto: 'O meio do prato. Aqui mora o almoço de casa.', base: 'inox', itens: [
    ['arroz', 'Arroz branco', 80], ['feijao', 'Feijão de caldo', 80], ['pure', 'Purê de batata', 70, 'g'], ['macarrao', 'Macarrão', 80],
    ['arrozcenoura', 'Arroz com cenoura', 80], ['feijaopreto', 'Feijão preto', 80], ['arrozintegral', 'Arroz integral', 80],
    ['risotobrocolis', 'Risoto de brócolis', 80, 'g'], // *
    ['risotopeixe', 'Risoto de peixe', 80, 'g'], // *
    ['risotoervas', 'Risoto de ervas', 80], // *
    ['farofacarne', 'Farofa com cebola', 40] ] },
  { id: 'carnes', nome: 'Carnes e peixe', texto: 'Fim da pista, quando a colher fica mais generosa.', base: 'inox', itens: [
    ['peixefrito', 'Peixe empanado', 90, 'g', 'O queridinho da casa, às sextas'], ['escondidocarne', 'Escondido de carne', 100], // *
    ['frangomolho', 'Frango guisado', 100, 'g'], ['bifecebola', 'Bife acebolado', 90], ['carneacebolada', 'Carne acebolada', 90],
    ['escondidofrango', 'Escondido de frango', 100, 'g'], // *
    ['carneguisada', 'Carne guisada', 100], ['frangoassado', 'Frango assado', 100, 'g'], ['peixemolho', 'Peixe ao molho', 100],
    ['frangocreme', 'Frango cremoso', 100, 'g'], ['frangoacebolado', 'Frango acebolado', 100], ['carnepimentao', 'Carne em cubos', 90],
    ['strogonoff', 'Strogonoff de carne', 100], ['file', 'Filé empanado', 80] ] },
];

export const prontos = [
  ['Prato leve', ['rucula', 'alfacetomate', 'beterraba', 'legumescozidos', 'graodebico', 'peixefrito']],
  ['Prato de casa', ['arroz', 'feijao', 'vinagrete', 'farofacasa', 'carneguisada', 'macarrao']],
  ['Pratão', ['arroz', 'feijaopreto', 'macarrao', 'pure', 'escondidocarne', 'frangoassado', 'farofacasa', 'pastel', 'saladabatata']],
];

// Trechos literais de avaliações públicas do Google (nota 4,2 com 73 avaliações em 16/12/2026).
export const vozes = [
  ['Comida simples, bem nordestina.', 'Alda Marcia Lucena'], // no original: "Comida simples.bem nordestina."
  ['Comidinha feita com amor. Foi o que eu achei. Deliciosa e caseira.', 'Enny Andrade'],
  ['Grande variedade de pratos e saladas, bom atendimento, preços acessíveis, pratos muito saborosos.', 'João Neto'],
  ['Você percebe que é tudo feito com muita higiene e qualidade. Sempre que estou pelo centro, gosto de ir por lá.', 'Dáfni Priscila'],
  ['Bom tempero!! Muito boa refeição!! Bom preço!', 'Joaquim Santos'],
  ['Fica bem pertinho do Parque da Estação, em Caruaru, fácil de achar.', 'Jair Tiago'],
];

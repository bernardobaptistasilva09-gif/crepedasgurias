// EDITE AQUI. Troque tudo que estiver como "xxxx".
const CONFIG = {
  whatsapp: "555182321451",   // 55 + DDD + número, só dígitos
  lojas: [
    { nome: "Ecoville", end: "Av. Ecoville, 865", horas: "13h às 20h, todos os dias" },
    { nome: "Cidade Baixa", end: "Rua General Lima e Silva, 594/01", horas: "15h às 22h, todos os dias" }
  ],
  crepes: [ // nome, preço, máximo de sabores
    ["Simples",18,1], ["Duplo",25,2], ["Triplo",30,3] ],
  recheio: ["Catupiry","Cheddar"],
  // "*" = escolhe catupiry ou cheddar; número = acréscimo
  salgados: ["Calabresa e queijo","Presunto e queijo","Queijo e orégano","Salaminho e queijo","Salsicha e queijo","4 queijos","Strogonoff","Carne de panela*","Camarão*+2","Frango*","Bacon*","Milho*","Brócolis*","Palmito*","Tomate seco e queijo"],
  doces: ["Nutella","Baton preto","Baton branco","Prestígio","Chokito","Charge","Stikadinho","Ouro Branco","Goiabada e queijo","Banana com canela"],
  acai: [["300 ml",18],["500 ml",23],["700 ml",28]],
  maxAcomp: 3,
  acomp: ["Ovomaltine","Leite em pó","Paçoca","Sucrilhos","Leite condensado","Banana","Morango+4","Nutella+3","Stikadinho+2","Chocolate preto","Chocolate branco","Creme de avelã","Creme de Negresco","Chocolate branco com cookie","Cookies","Creme Ninho","Creme de morango","Granola"]
};

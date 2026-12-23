const $ = s => document.querySelector(s);
const IG = "https://www.instagram.com/crepedasgurias/";
const okWa = /^\d{12,13}$/.test(CONFIG.whatsapp);
const wa = t => okWa ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}` : IG;

const R = v => "R$ " + v.toFixed(2).replace(".", ",");
const ler = t => { const [, n, m, x] = t.match(/^(.*?)(\*?)(?:\+(\d+))?$/); return { n, recheio: !!m, mais: +x || 0 }; };
const chips = (lista, grupo) => `<div class="chips">${lista.map(t => { const i = ler(t); return `<label><input type="checkbox" name="${grupo}" value="${t}"><span>${i.n}${i.mais ? ` <b>+${R(i.mais)}</b>` : ""}</span></label>`; }).join("")}</div>`;
let carrinho = [], modo = "";
try { carrinho = JSON.parse(localStorage.getItem("cdg-sacola")) || []; } catch {}
// monta um pedido: limita escolhas, soma acréscimos e envia
function pedido(caixa, max, base, titulo) {
  const atualizar = () => {
    const sel = [...caixa.querySelectorAll("input[type=checkbox]:checked")];
    caixa.querySelectorAll("input[type=checkbox]").forEach(i => i.disabled = !i.checked && sel.length >= max());
    const itens = sel.map(i => ler(i.value));
    const total = base() + itens.reduce((s, i) => s + i.mais, 0);
    caixa.querySelector(".conta").textContent = `${sel.length} de ${max()} escolhidos`;
    caixa.querySelector(".total").textContent = R(total);
    const extras = caixa.querySelector(".extras");
    if (extras) {
      const antes = Object.fromEntries([...extras.querySelectorAll("select")].map(e => [e.dataset.n, e.value]));
      extras.innerHTML = itens.filter(i => i.recheio).map(i => `<label>${i.n} com <select data-n="${i.n}">${CONFIG.recheio.map(r => `<option${antes[i.n] === r ? " selected" : ""}>${r}</option>`).join("")}</select></label>`).join("");
    }
    caixa.querySelector(".enviar").disabled = !sel.length;
    caixa.querySelector(".enviar").onclick = () => {
      const det = itens.map(i => { const r = extras && extras.querySelector(`select[data-n="${i.n}"]`); return i.n + (r ? ` com ${r.value}` : "") + (i.mais ? ` (+${R(i.mais)})` : ""); }).join(", ");
      const nome = titulo(), igual = carrinho.find(c => c.nome === nome && c.det === det);
      if (igual) igual.qty++; else carrinho.push({ nome, det, preco: total, qty: 1, img: nome.startsWith("Açaí") ? "a" : "c" });
      sel.forEach(i => i.checked = false); atualizar(); desenhar();
      caixa.querySelector(".conta").textContent = "Adicionado à sacola ✓";
    };
  };
  caixa.onchange = atualizar; atualizar();
}
const rodape = '<div class="fecho"><span class="conta" aria-live="polite"></span><strong class="total"></strong><button class="btn rosa enviar">Adicionar à sacola</button></div>';

$("#crepes-lista").innerHTML = CONFIG.crepes.map(([n, p, q], k) => `
  <article class="item"><div class="foto"><img src="${$(".pc img").getAttribute("src")}" alt="Crepe ${n}"></div>
  <h4>${n}</h4><p>${q > 1 ? `Até ${q} sabores` : "1 sabor"}</p>
  <div class="linha"><strong>${R(p)}</strong><button class="btn peq" data-k="${k}">Pedir este</button></div></article>`).join("");
$("#crepes-lista").onclick = e => {
  const b = e.target.closest("[data-k]"); if (!b) return;
  const [n, p, q] = CONFIG.crepes[b.dataset.k], cx = $("#sabores");
  document.querySelectorAll("#crepes-lista .item").forEach(i => i.classList.toggle("ativo", i.contains(b)));
  cx.hidden = false;
  cx.innerHTML = `<h3>Crepe ${n}: escolha ${q > 1 ? `até ${q} sabores` : "o sabor"}</h3><h4>Salgados</h4>${chips(CONFIG.salgados, "s")}<h4>Doces</h4>${chips(CONFIG.doces, "s")}<div class="extras"></div>${rodape}`;
  pedido(cx, () => q, () => p, () => `Crepe ${n}`);
  cx.scrollIntoView({ block: "start" });
};

const ac = $("#acai-info");
ac.innerHTML = `<h4>Tamanho</h4><div class="chips">${CONFIG.acai.map(([t, p], k) => `<label><input type="radio" name="tam" value="${k}"${k ? "" : " checked"}><span>${t} <b>${R(p)}</b></span></label>`).join("")}</div><h4>Escolha ${CONFIG.maxAcomp} acompanhamentos</h4>${chips(CONFIG.acomp, "a")}${rodape}`;
const tam = () => CONFIG.acai[ac.querySelector("[name=tam]:checked").value];
pedido(ac, () => CONFIG.maxAcomp, () => tam()[1], () => `Açaí ${tam()[0]}`);
document.querySelectorAll("[data-wa]").forEach(a => {
  a.href = wa(a.dataset.wa || "Olá! Quero fazer um pedido.");
  a.target = "_blank"; a.rel = "noopener";
});

const menu = $("#menu"), botao = $("#abrir");
const fechar = () => { menu.classList.remove("aberto"); botao.setAttribute("aria-expanded", false); };
botao.onclick = () => botao.setAttribute("aria-expanded", menu.classList.toggle("aberto"));
menu.addEventListener("click", e => e.target.closest("a") && fechar());
addEventListener("keydown", e => e.key === "Escape" && fechar());
$("#ano").textContent = new Date().getFullYear();

// profundidade: a capa acompanha o mouse
const capa = $(".capa");
if (matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)").matches)
  capa.addEventListener("pointermove", e => {
    capa.style.setProperty("--x", e.clientX / innerWidth - .5);
    capa.style.setProperty("--y", e.clientY / innerHeight - .5);
  });

// ---------- lojas ----------
const mapa = e => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(e + ", Porto Alegre - RS");
const [l1, l2] = CONFIG.lojas, q = l => encodeURIComponent(l.end + ", Porto Alegre - RS");
$("#lojas").innerHTML = CONFIG.lojas.map(l => `<div><h4>${l.nome}</h4><a href="${mapa(l.end)}" target="_blank" rel="noopener">${l.end}</a><br>${l.horas}</div>`).join("") + `<a class="btn claro" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${q(l1)}&destination=${q(l2)}">Ver as duas no mapa</a>`;
$("#loja").innerHTML = CONFIG.lojas.map((l, k) => `<label><input type="radio" name="loja" value="${k}"><span>${l.nome}: ${l.end} (${l.horas})</span></label>`).join("");

// ---------- sacola ----------
function desenhar() {
  try { localStorage.setItem("cdg-sacola", JSON.stringify(carrinho)); } catch {}
  const n = carrinho.reduce((s, c) => s + c.qty, 0), t = R(carrinho.reduce((s, c) => s + c.qty * c.preco, 0));
  $("#qtd").textContent = n; $("#barra").hidden = !n || !$("#sacola").hidden;
  $("#barra-total").textContent = `${n} ${n === 1 ? "item" : "itens"} • ${t}`;
  $("#cheia").hidden = !n; $("#vazia").hidden = !!n;
  $("#itens").innerHTML = carrinho.map((c, k) => `<article><div><div class="row"><span><b>${c.qty}x</b> ${c.nome}</span><span>${R(c.qty * c.preco)}</span></div><p>${c.det}</p><small>${R(c.preco)} cada</small>
    <div class="qtd"><button data-k="${k}" data-d="-1" aria-label="Tirar um">−</button><output>${c.qty}</output><button data-k="${k}" data-d="1" aria-label="Somar um">+</button><button class="link" data-k="${k}" data-d="0">Remover</button></div></div>
    <img src="${$(c.img === "a" ? ".pa img" : ".pc img").getAttribute("src")}" alt=""></article>`).join("");
  $("#sub").textContent = $("#tot").textContent = t;
  $("#taxa").textContent = modo === "retirada" ? "Sem taxa" : "A definir";
}
const ver = sacola => { $("#sacola").hidden = !sacola; document.querySelector("main:not(#sacola)").hidden = sacola; desenhar(); };
document.querySelectorAll("[data-sacola]").forEach(b => b.onclick = () => { fechar(); ver(true); scrollTo({ top: 0, behavior: "instant" }); });
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && !$("#sacola").hidden) { e.preventDefault(); ver(false); $(a.getAttribute("href")).scrollIntoView(); }
});
$("#itens").onclick = e => {
  const b = e.target.closest("[data-d]"); if (!b) return;
  const c = carrinho[b.dataset.k], d = +b.dataset.d;
  c.qty = d ? c.qty + d : 0; carrinho = carrinho.filter(x => x.qty > 0); desenhar();
};
$("#limpar").onclick = () => { carrinho = []; desenhar(); };
document.querySelectorAll("[data-modo]").forEach(b => b.onclick = () => {
  modo = b.dataset.modo;
  document.querySelectorAll("[data-modo]").forEach(x => x.setAttribute("aria-pressed", x === b));
  $("#f-nome").hidden = false; $("#f-end").hidden = modo !== "entrega"; $("#loja").hidden = modo !== "retirada";
  $("#erro").textContent = ""; desenhar();
});
$("#confirmar").onclick = () => {
  const nome = $("#nome").value.trim(), end = $("#end").value.trim(), l = CONFIG.lojas[$("#loja input:checked")?.value];
  const erro = !modo ? "Escolha entrega ou retirada para continuar." : nome.length < 2 ? "Informe seu nome."
    : modo === "entrega" && end.length < 6 ? "Informe o endereço completo para a entrega." : modo === "retirada" && !l ? "Escolha a loja para retirar." : "";
  $("#erro").textContent = erro; if (erro) return;
  const texto = ["Olá! Quero fazer um pedido:", "", ...carrinho.map(c => `${c.qty}x ${c.nome} (${c.det}) - ${R(c.qty * c.preco)}`), "",
    `Subtotal: ${$("#sub").textContent}`, `Taxa de entrega: ${$("#taxa").textContent}`, `Nome: ${nome}`,
    modo === "entrega" ? `Entrega em: ${end}` : `Retirada: ${l.nome}, ${l.end}`].join("\n");
  $("#texto").value = texto; $("#zap").href = wa(texto);
  navigator.clipboard?.writeText(texto).catch(() => {});
  $("#aviso").showModal();
};
$("#voltar").onclick = () => $("#aviso").close();
$("#zap").onclick = () => $("#aviso").close();
desenhar();

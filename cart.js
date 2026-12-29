(() => {
  const make = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  const money = n => "GH₵ " + n.toLocaleString("en-GH");
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem("cart")) || []; } catch (e) {}

  const open = make("button", { type: "button", className: "gold" });
  open.style.cssText = "position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:20;box-shadow:0 6px 20px #0006";
  const box = make("dialog");
  box.style.padding = "20px";
  const rows = make("div"), total = make("h3");
  const send = make("button", { type: "button", className: "gold", textContent: "Send order on WhatsApp" });
  const close = make("button", { type: "button", textContent: "Keep shopping" });
  send.style.margin = close.style.margin = "4px 4px 0 0";
  const who = make("input", { placeholder: "Your name" });
  const town = make("select");
  ["Choose your town", "Accra", "Kumasi", "Takoradi", "Tamale", "Cape Coast", "Other"].forEach(t => town.append(new Option(t)));
  const area = make("input", { placeholder: "Area, street or landmark" });
  const details = make("div");
  details.style.cssText = "display:grid;gap:10px;margin-bottom:12px";
  details.append(who, town, area);
  const warn = make("p");
  warn.setAttribute("role", "alert");
  box.append(make("h3", { textContent: "Your order" }), rows, total, make("p", { textContent: "Delivery cost will be confirmed on WhatsApp." }), details, warn, send, close);
  document.body.append(open, box);

  const sum = () => cart.reduce((t, i) => t + i.price * i.qty, 0);
  function show() {
    try { localStorage.setItem("cart", JSON.stringify(cart)); } catch (e) {}
    open.textContent = "Cart (" + cart.reduce((t, i) => t + i.qty, 0) + ") " + money(sum());
    rows.replaceChildren(...cart.map(item => {
      const row = make("p", { textContent: item.title + ": " + item.qty + " x " + money(item.price) + " " });
      const step = d => { item.qty += d; cart = cart.filter(i => i.qty > 0); show(); };
      row.append(make("button", { type: "button", textContent: "−", onclick: () => step(-1) }),
                 make("button", { type: "button", textContent: "+", onclick: () => step(1) }));
      return row;
    }));
    total.textContent = cart.length ? "Total: " + money(sum()) : "Your cart is empty.";
    send.hidden = details.hidden = !cart.length;
  }

  function addButtons() {
    document.querySelectorAll("#list article").forEach(card => {
      const button = card.querySelector("button");
      const title = card.querySelector("h3").textContent;
      const price = Number(card.querySelector(".price").textContent.replace(/[^0-9.]/g, ""));
      button.textContent = "Add to cart";
      button.onclick = () => {
        const found = cart.find(i => i.title === title && i.price === price);
        if (found) found.qty++; else cart.push({ title, price, qty: 1 });
        show();
      };
    });
  }

  open.onclick = () => box.showModal();
  close.onclick = () => box.close();
  send.onclick = () => {
    if (!who.value.trim() || town.selectedIndex === 0 || !area.value.trim()) {
      warn.textContent = "Please enter your name, town and area.";
      return;
    }
    warn.textContent = "";
    chat(send, "Hello Aura Glow Ventures, I want to order:\n" +
      cart.map(i => i.qty + " x " + i.title + " at " + money(i.price)).join("\n") +
      "\nTotal: " + money(sum()) + " (before delivery)" +
      "\nName: " + who.value.trim() +
      "\nLocation: " + area.value.trim() + ", " + town.value);
  };

  new MutationObserver(addButtons).observe(document.querySelector("#list"), { childList: true });
  document.querySelector("main").style.paddingBottom = "90px";
  addButtons();
  show();
})();

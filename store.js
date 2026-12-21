// Vibe Finds — storefront with cart + checkout (real Dec 2026 market data)
const PRODUCTS = [
  { id:"shapewear", emoji:"👗", name:"Shapewear Bodysuit — Tummy Control", price:23.99, old:39.99, margin:"🔥 495,795 sold", tag:"#1 Best Seller" },
  { id:"scrubber", emoji:"🧽", name:"Cordless Electric Spin Scrubber", price:23.99, old:39.99, margin:"🔥 107,604 sold", tag:"Trending" },
  { id:"projector", emoji:"🎄", name:"Christmas Light Projector (USB)", price:41.99, old:59.99, margin:"96% margin", tag:"High Profit" },
  { id:"eggorganizer", emoji:"🥚", name:"Gravity-Fed Egg Organizer", price:19.28, old:24.99, margin:"94% margin", tag:"High Profit" },
  { id:"tuliplamp", emoji:"🌷", name:"TulipGlow Touch Table Lamp", price:59.95, old:79.99, margin:"65% margin", tag:"Trending" },
  { id:"miniprojector", emoji:"📽️", name:"CinePocket Mini Projector", price:129.95, old:159.99, margin:"64% margin", tag:"Premium" },
  { id:"dishrack", emoji:"🍽️", name:"Dish Drying Rack — Space Saver", price:38.99, old:49.99, margin:"🔥 64,376 sold", tag:"Best Seller" },
  { id:"tights", emoji:"🧦", name:"Fleece-Lined Winter Tights", price:38.55, old:49.99, margin:"🔥 38,908 sold", tag:"Trending" },
  { id:"makeup", emoji:"💄", name:"Makeup Brushes & Sponges Set (20-32pcs)", price:41.21, old:54.99, margin:"96% margin", tag:"+113% surge" },
  { id:"iceroller", emoji:"🧊", name:"Ice Face Roller & Gua Sha Set", price:26.54, old:32.99, margin:"83% margin", tag:"Trending" },
  { id:"anklepad", emoji:"🦶", name:"StepMas Ankle Heating Pad", price:49.99, old:69.99, margin:"High margin", tag:"Wellness" },
  { id:"unblocker", emoji:"🚽", name:"High-Pressure Toilet Unblocker", price:33.88, old:44.99, margin:"88% margin", tag:"Best Seller" },
];

// Where orders are sent (supplier/owner). Replace with your order endpoint.
const ORDER_EMAIL = "equilibrium9633@gmail.com";

const grid = document.getElementById('products');
const q = document.getElementById('q');
const cart = {}; // id -> qty

function render(list) {
  grid.innerHTML = list.map((p) => `
    <article class="product">
      <div class="thumb">${p.emoji}<span class="tag">${p.tag}</span></div>
      <div class="info">
        <h3>${p.name}</h3>
        <div><span class="price">$${p.price.toFixed(2)}</span>
             <span class="old">$${p.old.toFixed(2)}</span></div>
        <div class="margin">${p.margin}</div>
        <button class="buy" data-id="${p.id}">Add to cart</button>
      </div>
    </article>`).join('');
  grid.querySelectorAll('.buy').forEach(b => b.addEventListener('click', () => addToCart(b.dataset.id)));
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  updateCart();
}
function updateCart() {
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  document.getElementById('cart-count').textContent = count;
  const items = document.getElementById('cartItems');
  let total = 0;
  items.innerHTML = Object.entries(cart).map(([id,qty]) => {
    const p = PRODUCTS.find(x=>x.id===id); const sub = p.price*qty; total += sub;
    return `<div class="cart-row"><span>${p.emoji} ${p.name} ×${qty}</span><span>$${sub.toFixed(2)}</span></div>`;
  }).join('') || '<p class="small">Cart is empty.</p>';
  document.getElementById('cartTotal').textContent = '$'+total.toFixed(2);
}

function openDrawer(){ document.getElementById('drawer').classList.add('open'); document.getElementById('overlay').classList.add('show'); }
function closeDrawer(){ document.getElementById('drawer').classList.remove('open'); document.getElementById('overlay').classList.remove('show'); }

document.getElementById('cartBtn').addEventListener('click', openDrawer);
document.getElementById('closeDrawer').addEventListener('click', closeDrawer);
document.getElementById('overlay').addEventListener('click', closeDrawer);

document.getElementById('checkoutForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const lines = Object.entries(cart).map(([id,qty]) => {
    const p = PRODUCTS.find(x=>x.id===id);
    return `${qty} x ${p.name} ($${p.price.toFixed(2)}) = $${(p.price*qty).toFixed(2)}`;
  });
  const total = Object.entries(cart).reduce((a,[id,qty]) => a + PRODUCTS.find(x=>x.id===id).price*qty, 0);
  const body = encodeURIComponent(
    `NEW ORDER — Vibe Finds\n\n` +
    `Name: ${cName.value}\nEmail: ${cEmail.value}\nAddress: ${cAddress.value}\nCity/ZIP: ${cCity.value}\nCountry: ${cCountry.value}\n\n` +
    `ITEMS:\n${lines.join("\n")}\n\nTOTAL: $${total.toFixed(2)}\n\n` +
    `(Supplier: please fulfill and ship to the address above.)`
  );
  window.location.href = `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent('New Order — Vibe Finds')}&body=${body}`;
  alert('Order prepared! Your email app will open — just press send. We confirm within 24h.');
  cart_clear();
});

function cart_clear(){ Object.keys(cart).forEach(k=>delete cart[k]); updateCart(); closeDrawer(); }

q.addEventListener('input', () => {
  const t = q.value.toLowerCase();
  render(PRODUCTS.filter(p => p.name.toLowerCase().includes(t)));
});
document.getElementById('year').textContent = new Date().getFullYear();
render(PRODUCTS);
updateCart();

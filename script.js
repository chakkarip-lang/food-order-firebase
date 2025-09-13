// ===== เมนูตัวอย่าง (4 รายการ) =====
const MENU = [
  { id: 1, name: "หมูกระทะ", price: 299 },
  { id: 2, name: "ต้มยำกุ้ง", price: 199 },
  { id: 3, name: "ผัดไทย", price: 79 },
  { id: 4, name: "กะเพราไก่", price: 69 },
];

// ===== ตัวช่วย =====
const qs = (s) => document.querySelector(s);
const qsa = (s) => Array.from(document.querySelectorAll(s));

// ===== สถานะฝั่งลูกค้า =====
let tableNo = null;
let cart = []; // [{id,name,price,qty}]

// ===== เริ่มต้นสำหรับหน้า 'ลูกค้า' =====
window.addEventListener("DOMContentLoaded", () => {
  if (qs("#btnSetTable")) {
    qs("#btnSetTable").addEventListener("click", onSetTable);
    qs("#btnSubmit").addEventListener("click", onSubmitOrder);
    renderMenu();
    renderCart();
  }
  // ถ้าเป็นหน้า 'ครัว' ให้เริ่มฟังออเดอร์
  if (qs("#ordersBoard")) {
    listenKitchen();
  }
});

function baht(n){ return new Intl.NumberFormat('th-TH',{style:'currency', currency:'THB'}).format(n); }

function onSetTable(){
  const n = parseInt(qs("#tableNumber").value,10);
  if(!n){ alert("กรุณาใส่เลขโต๊ะ"); return; }
  tableNo = n;
  qs("#tableGate").style.display = "none";
  qs("#tableTag").textContent = "โต๊ะ " + tableNo;
  qs("#tableTag").classList.remove("muted");
}

function renderMenu(){
  const root = qs("#menu");
  if(!root) return;
  root.innerHTML = "";
  MENU.forEach(item => {
    const el = document.createElement("div");
    el.className = "card";
    el.innerHTML = `
      <h4>${item.name}</h4>
      <div class="price">${baht(item.price)}</div>
      <div class="qtyBar">
        <button data-act="minus" data-id="${item.id}">-</button>
        <span data-qty="${item.id}">0</span>
        <button class="primary" data-act="plus" data-id="${item.id}">+</button>
      </div>
    `;
    root.appendChild(el);
  });
  root.addEventListener("click", (e) => {
    const act = e.target.getAttribute("data-act");
    const id = parseInt(e.target.getAttribute("data-id"),10);
    if(!act || !id) return;
    if(act==="plus") addToCart(id);
    if(act==="minus") removeOne(id);
  });
}

function addToCart(id){
  const found = cart.find(i => i.id===id);
  const menu = MENU.find(i=>i.id===id);
  if(!menu) return;
  if(found){ found.qty += 1; } else { cart.push({ ...menu, qty: 1 }); }
  renderCart();
  updateQtyBadge(id);
}

function removeOne(id){
  const idx = cart.findIndex(i=>i.id===id);
  if(idx<0) return;
  cart[idx].qty -= 1;
  if(cart[idx].qty<=0) cart.splice(idx,1);
  renderCart();
  updateQtyBadge(id);
}

function updateQtyBadge(id){
  const span = qs(`[data-qty="${id}"]`);
  const found = cart.find(i=>i.id===id);
  span && (span.textContent = found ? found.qty : 0);
}

function renderCart(){
  const ul = qs("#cartList"); if(!ul) return;
  ul.innerHTML = "";
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.qty;
    const li = document.createElement("li");
    li.innerHTML = `<span>${item.name} x ${item.qty}</span><span>${baht(item.price*item.qty)}</span>`;
    ul.appendChild(li);
  });
  qs("#cartTotal").textContent = "รวม: " + baht(total);
}

function onSubmitOrder(){
  if(!tableNo){ alert("กรุณาใส่เลขโต๊ะก่อนส่งเข้าครัว"); return; }
  if(cart.length===0){ alert("ยังไม่มีรายการอาหารในตะกร้า"); return; }
  const order = {
    table: tableNo,
    items: cart.map(({id,name,price,qty})=>({id,name,price,qty})),
    createdAt: Date.now()
  };
  const ref = firebase.database().ref("orders");
  ref.push(order).then(() => {
    alert("ส่งเข้าครัวเรียบร้อย ✅\nโต๊ะ " + tableNo);
    cart = [];
    renderCart();
    // รีเซ็ตแบดจ์จำนวนในเมนู
    MENU.forEach(m => updateQtyBadge(m.id));
  }).catch(err => {
    alert("ส่งออเดอร์ไม่สำเร็จ: " + err.message);
  });
}

// ===== ฝั่งครัว =====
function listenKitchen(){
  const ref = firebase.database().ref("orders").limitToLast(100);
  ref.on("value", snap => {
    const ul = qs("#ordersBoard");
    ul.innerHTML = "";
    const orders = [];
    snap.forEach(child => orders.push({ key: child.key, ...child.val() }));
    // เรียงเวลาล่าสุดบนสุด
    orders.sort((a,b)=>b.createdAt - a.createdAt);
    orders.forEach(o => {
      const li = document.createElement("li");
      li.className = "order-card";
      const time = new Date(o.createdAt || Date.now());
      const itemsHtml = (o.items||[]).map(it => `<li>${it.name} x ${it.qty} — ${baht(it.price*it.qty)}</li>`).join("");
      li.innerHTML = `
        <h3>โต๊ะ ${o.table}</h3>
        <time>${time.toLocaleString("th-TH")}</time>
        <ul class="order-items">${itemsHtml}</ul>
        <div class="small">Order ID: ${o.key}</div>
      `;
      ul.appendChild(li);
    });
  });
}

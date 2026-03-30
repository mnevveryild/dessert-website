const desserts = document.querySelector(".desserts"); // tek tek butonlara değil, ortak bir parent element üzerinden işlemi gerçekleştireceğiz.


const cart = {};


const cartCountEl = document.querySelector(".cart-count");
const cartListEl = document.querySelector(".cart-list");
const cartTotalEl = document.querySelector(".cart-total");
const cartFooterEmptyEl = document.querySelector(".cart-footer-empty"); // sepet boş dolu durumunu göstermek
const cartFooterEl = document.querySelector(".cart-footer"); // sepet doluysa gösterilecek footer

const money = (n) => "$" + n.toFixed(2); // para formatlama fonksiyonu, örneğin 6.5 -> $6.50

function guncelCart() {
    let totalQty = 0;
    let totalPrice = 0;
    cartListEl.innerHTML = "";

    for (const name in cart) {
        const item = cart[name];
        totalQty += item.qty;
        totalPrice += item.qty * item.price;

        cartListEl.innerHTML += `
      <div class="cart-item">
        <div class="cart-item-left">
          <div class="cart-item-title">${name}</div>
          <div class="cart-item-meta">
            <span>${item.qty}x</span>
            <span>${money(item.price)}</span>
            <strong>${money(item.qty * item.price)}</strong>
          </div>
        </div>

        <button class="remove-btn" type="button" data-name="${name}" aria-label="Remove ${name}"></button>
      </div>
    `;
    }

    cartCountEl.textContent = `(${totalQty})`;
    cartTotalEl.textContent = money(totalPrice);

    const empty = totalQty === 0;
    cartFooterEmptyEl.classList.toggle("hidden", !empty); // sepet boş değilse gizle 
    cartFooterEl.classList.toggle("hidden", empty);
}

// ürünün sepetteki miktarına göre UI'ı güncelleyen fonksiyon
function setQtyUI(product, qty) {
    const qtyBox = product.querySelector(".qty");
    const qtyValue = product.querySelector(".qty-value");
    const addButton = product.querySelector(".btn-add");

    if (qty <= 0) {
        qtyBox.classList.add("hidden");// miktar gizlensin
        addButton.classList.remove("hidden");// buton gözüksün
        qtyValue.textContent = "1"; // sıfırlar ve tekrar eklenirse 1'den başlaması için 
    } else {
        qtyBox.classList.remove("hidden"); // miktar gözüksün
        addButton.classList.add("hidden");// add to card gizle
        qtyValue.textContent = String(qty);
    }
}
// ürünü sildiğimizde hangi ürünü sildiğimizi bilmek için
function findProductByName(name) {
    return document.querySelector(`.product[data-name="${CSS.escape(name)}"]`);
}

desserts.addEventListener("click", (e) => {
    const product = e.target.closest(".product");
    if (!product) return; // doğru elemente tıklamamız için closest ile en yakın product elementini buluyoruz, eğer yoksa işlemi durduruyoruz.

    const name = product.dataset.name;
    const price = Number(product.dataset.price);

    const addBtn = e.target.closest(".btn-add");
    const incBtn = e.target.closest(".qty-btn.inc");
    const decBtn = e.target.closest(".qty-btn.dec");

    const qtyValue = product.querySelector(".qty-value");
    const currentQty = Number(qtyValue.textContent) || 0;

    if (addBtn) {
        const next = 1;
        setQtyUI(product, next);
        cart[name] = { price, qty: next };
        guncelCart();
        return;
    }

    if (incBtn) {
        const next = currentQty + 1;
        setQtyUI(product, next); //UI güncellemesi için
        cart[name] = { price, qty: next };// sepetteki miktar bilgisini güncellemek için
        guncelCart();
        return;
    }

    if (decBtn) {
        const next = currentQty - 1;

        if (next <= 0) {
            setQtyUI(product, 0);
            delete cart[name];
        } else {
            setQtyUI(product, next);
            cart[name] = { price, qty: next };
        }

        guncelCart();
        return;
    }
});

cartListEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".remove-btn");
    if (!btn) return; // doğru elementi arıyoruz.

    const name = btn.dataset.name;
    if (!name) return;

    delete cart[name];
    guncelCart();

    const product = findProductByName(name);
    if (product) setQtyUI(product, 0);
});

// ilk açılış
guncelCart();

const overlay = document.getElementById("confirmOverlay"); // modalı açmak için
const closeConfirmBtn = document.getElementById("closeConfirm");
const confirmedListEl = document.getElementById("confirmedList");
const confirmedTotalEl = document.getElementById("confirmedTotal");
const startNewBtn = document.getElementById("startNewOrder");
const confirmBtn = document.querySelector(".confirm-btn");

function confirmOrder() {
    // modal içeriği güncellenir 
    confirmedListEl.innerHTML = "";

    let total = 0;
    for (const name in cart) {
        const item = cart[name];
        total += item.qty * item.price;

        confirmedListEl.innerHTML += `
      <div class="confirmed-item">
        <div class="confirmed-title">${name}</div>
        <div class="confirmed-meta">
          <span>${item.qty}x</span>
          <span>${money(item.price)}</span>
          <strong>${money(item.qty * item.price)}</strong>
        </div>
      </div>
    `;
    }

    confirmedTotalEl.textContent = money(total);

    // modal aç
    overlay.classList.remove("hidden");
}
// modalı kapatma fonksiyonu
function closeConfirmModal() {
    overlay.classList.add("hidden");
}

confirmBtn.addEventListener("click", () => {
    if (Object.keys(cart).length === 0) return; // sepet boşsa açma
    confirmOrder();
});

// X ile kapat
closeConfirmBtn.addEventListener("click", closeConfirmModal);

// overlay'e tıklayınca kapat (modalın dışına tıklama)
overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeConfirmModal();
});


document.addEventListener("DOMContentLoaded", () => {
    const startNewBtn = document.getElementById("startNewOrder");
    if (!startNewBtn) return;

    startNewBtn.addEventListener("click", () => {
        // sepeti sıfırla
        for (const name in cart) delete cart[name];
        renderCart();

        // ürün kartlarını resetle
        document.querySelectorAll(".product").forEach((product) => {
            setQtyUI(product, 0);
        });

        // modal kapat
        closeConfirmModal();
    });
});

// ✅ renderCart: hem listeyi hem sayacı/total'ı hem footer'ı günceller
function renderCart() {
    let totalQty = 0;
    let totalPrice = 0;

    cartListEl.innerHTML = "";

    for (const name in cart) {
        const item = cart[name];
        totalQty += item.qty;
        totalPrice += item.qty * item.price;

        cartListEl.innerHTML += `
      <div class="cart-item">
        <div class="cart-item-title">${name}</div>
        <div class="cart-item-meta">
          <span>${item.qty}x</span>
          <span>${money(item.price)}</span>
          <strong>${money(item.qty * item.price)}</strong>
        </div>
        <button class="remove-btn" type="button" data-name="${name}"></button>
      </div>
    `;
    }

    // ✅ burada eksik olan yer burasıydı:
    cartCountEl.textContent = `(${totalQty})`;
    cartTotalEl.textContent = money(totalPrice);

    const empty = totalQty === 0;
    cartFooterEmptyEl.classList.toggle("hidden", !empty);
    cartFooterEl.classList.toggle("hidden", empty);
}
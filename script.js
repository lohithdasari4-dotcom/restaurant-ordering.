// ======================================
// AVON CAFE - QR ORDERING SYSTEM
// ======================================

const db = window.supabaseClient;

let menuItems = [];
let cart = {};

// HTML ELEMENTS
const menuContainer = document.getElementById("menu");
const cartContainer = document.getElementById("cartItems");
const cartTotalElement = document.getElementById("cartTotal");
const tableInput = document.getElementById("tableNumber");
const customerInput = document.getElementById("customerName");
const orderButton = document.getElementById("placeOrderBtn");
const messageElement = document.getElementById("message");

// ======================================
// LOAD MENU
// ======================================

async function loadMenu() {
    try {
        menuContainer.innerHTML = "Loading menu...";

        const { data, error } = await db
            .from("menu_items")
            .select("*")
            .eq("available", true)
            .order("id");

        if (error) throw error;

        menuItems = data || [];

        displayMenu();

    } catch (error) {
        console.error(error);
        menuContainer.innerHTML =
            "Unable to load menu. Please refresh.";
    }
}

// ======================================
// DISPLAY MENU
// ======================================

function displayMenu() {
    menuContainer.innerHTML = "";

    if (!menuItems.length) {
        menuContainer.innerHTML = "No menu items available.";
        return;
    }

    menuItems.forEach(item => {
        const card = document.createElement("div");
        card.className = "menu-item";

        const image = document.createElement("img");
        image.src = item.image_url || "";
        image.alt = item.name;

        const name = document.createElement("h3");
        name.textContent = item.name;

        const description = document.createElement("p");
        description.textContent = item.description || "";

        const price = document.createElement("p");
        price.textContent = "₹" + item.price;

        const addButton = document.createElement("button");
        addButton.textContent = "Add to Cart";

        addButton.addEventListener("click", () => {
            addToCart(item.id);
        });

        card.append(image, name, description, price, addButton);
        menuContainer.appendChild(card);
    });
}

// ======================================
// ADD TO CART
// ======================================

function addToCart(id) {
    const item = menuItems.find(product => product.id === id);

    if (!item) return;

    if (!cart[id]) {
        cart[id] = {
            ...item,
            quantity: 0
        };
    }

    if (cart[id].quantity >= 20) {
        alert("Maximum 20 items allowed.");
        return;
    }

    cart[id].quantity++;

    displayCart();
}

// ======================================
// CHANGE QUANTITY
// ======================================

function changeQuantity(id, amount) {
    if (!cart[id]) return;

    cart[id].quantity += amount;

    if (cart[id].quantity <= 0) {
        delete cart[id];
    }

    if (cart[id] && cart[id].quantity > 20) {
        cart[id].quantity = 20;
    }

    displayCart();
}

// ======================================
// DISPLAY CART
// ======================================

function displayCart() {
    cartContainer.innerHTML = "";

    let total = 0;

    Object.values(cart).forEach(item => {
        const subtotal = Number(item.price) * item.quantity;
        total += subtotal;

        const row = document.createElement("div");
        row.className = "cart-item";

        const name = document.createElement("span");
        name.textContent = item.name;

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const price = document.createElement("span");
        price.textContent = "₹" + subtotal;

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.addEventListener("click", () => {
            changeQuantity(item.id, -1);
        });

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.addEventListener("click", () => {
            changeQuantity(item.id, 1);
        });

        row.append(name, minus, quantity, plus, price);
        cartContainer.appendChild(row);
    });

    cartTotalElement.textContent = "₹" + total;
}

// ======================================
// PLACE ORDER
// ======================================

async function placeOrder() {
    const tableNumber = tableInput.value.trim();
    const customerName = customerInput.value.trim();

    if (!tableNumber) {
        alert("Please enter your table number.");
        return;
    }

    const selectedItems = Object.values(cart);

    if (selectedItems.length === 0) {
        alert("Please add items to your cart.");
        return;
    }

    const items = selectedItems.map(item => ({
        menu_item_id: item.id,
        quantity: item.quantity
    }));

    orderButton.disabled = true;
    orderButton.textContent = "Placing Order...";

    try {
        const { data, error } = await db.rpc("place_order", {
            p_table_number: tableNumber,
            p_customer_name: customerName || null,
            p_items: items
        });

        if (error) throw error;

        const result = Array.isArray(data) ? data[0] : data;

        if (!result) {
            throw new Error("No order confirmation received.");
        }

        const orderId = result.order_id;
        const total = result.total;

        alert(
            "ORDER SUCCESSFUL!\n\n" +
            "Order ID: " + orderId + "\n" +
            "Table: " + tableNumber + "\n" +
            "Total: ₹" + total
        );

        cart = {};
        displayCart();

        messageElement.textContent =
            "Order placed successfully! Order ID: " + orderId;

    } catch (error) {
        console.error("Order error:", error);

        alert("Order failed: " + error.message);

    } finally {
        orderButton.disabled = false;
        orderButton.textContent = "Place Order";
    }
}

// ======================================
// BUTTON EVENT
// ======================================

orderButton.addEventListener("click", placeOrder);

// ======================================
// INITIALIZE WEBSITE
// ======================================

displayCart();
loadMenu();

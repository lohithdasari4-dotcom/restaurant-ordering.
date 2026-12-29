
// ======================================
// AVON CAFE - COMPLETE QR ORDERING SYSTEM
// ======================================

const db = window.supabaseClient;

let menuItems = [];
let cart = {};
let currentTable = "";

// HTML ELEMENTS
const pages = document.querySelectorAll(".page");

const menuContainer = document.getElementById("menuItems");
const cartContainer = document.getElementById("cartItems");
const cartTotalElement = document.getElementById("cartTotal");

const tableInput = document.getElementById("tableNumber");
const customerInput = document.getElementById("customerName");

const messageElement = document.getElementById("message");
const tableInfo = document.getElementById("tableInfo");

const orderButton = document.getElementById("placeOrderButton");
const ordersList = document.getElementById("ordersList");

// ======================================
// PAGE NAVIGATION
// ======================================

function showPage(pageId) {
    pages.forEach(page => {
        page.classList.add("hidden");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.remove("hidden");
    }

    messageElement.textContent = "";
}

document.getElementById("customerButton").addEventListener("click", () => {
    showPage("customerPage");
});

document.getElementById("ownerButton").addEventListener("click", () => {
    showPage("ownerLoginPage");
});

document.getElementById("continueButton").addEventListener("click", async () => {
    currentTable = tableInput.value.trim();

    if (!currentTable) {
        alert("Please enter your table number.");
        return;
    }

    tableInfo.textContent = "Table: " + currentTable;

    showPage("menuPage");
    await loadMenu();
});

document.querySelectorAll(".backButton").forEach(button => {
    button.addEventListener("click", () => {
        showPage("homePage");
    });
});

// ======================================
// LOAD MENU
// ======================================

async function loadMenu() {
    if (!db) {
        menuContainer.textContent = "Supabase connection missing. Check config.js.";
        return;
    }

    menuContainer.textContent = "Loading menu...";

    try {
        const { data, error } = await db
            .from("menu_items")
            .select("*")
            .eq("available", true)
            .order("id");

        if (error) throw error;

        menuItems = data || [];
        displayMenu();

    } catch (error) {
        console.error("Menu error:", error);
        menuContainer.textContent = "Unable to load menu: " + error.message;
    }
}

// ======================================
// DISPLAY MENU
// ======================================

function displayMenu() {
    menuContainer.innerHTML = "";

    if (menuItems.length === 0) {
        menuContainer.textContent = "No menu items available.";
        return;
    }

    menuItems.forEach(item => {
        const card = document.createElement("div");
        card.className = "menu-item";

        if (item.image_url) {
            const image = document.createElement("img");
            image.src = item.image_url;
            image.alt = item.name;
            card.appendChild(image);
        }

        const name = document.createElement("h3");
        name.textContent = item.name;

        const description = document.createElement("p");
        description.textContent = item.description || "";

        const price = document.createElement("p");
        price.textContent = "₹" + item.price;

        const button = document.createElement("button");
        button.textContent = "Add to Cart";

        button.addEventListener("click", () => {
            addToCart(item.id);
        });

        card.append(name, description, price, button);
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

    const items = Object.values(cart);

    if (items.length === 0) {
        cartContainer.textContent = "Your cart is empty.";
    }

    items.forEach(item => {
        const subtotal = Number(item.price) * item.quantity;
        total += subtotal;

        const row = document.createElement("div");
        row.className = "cart-item";

        const name = document.createElement("span");
        name.textContent = item.name;

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.addEventListener("click", () => {
            changeQuantity(item.id, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.addEventListener("click", () => {
            changeQuantity(item.id, 1);
        });

        const price = document.createElement("span");
        price.textContent = "₹" + subtotal;

        row.append(name, minus, quantity, plus, price);
        cartContainer.appendChild(row);
    });

    cartTotalElement.textContent = total;
}

// ======================================
// PLACE ORDER
// ======================================

async function placeOrder() {
    if (!db) {
        alert("Database connection missing.");
        return;
    }

    if (!currentTable) {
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
            p_table_number: currentTable,
            p_customer_name: customerInput.value.trim() || null,
            p_items: items
        });

        if (error) throw error;

        const result = Array.isArray(data) ? data[0] : data;

        if (!result) {
            throw new Error("No order confirmation received.");
        }

        alert(
            "ORDER SUCCESSFUL!\n\n" +
            "Order ID: " + result.order_id + "\n" +
            "Table: " + currentTable + "\n" +
            "Total: ₹" + result.total
        );

        cart = {};
        displayCart();

        messageElement.textContent =
            "Order placed successfully! Order ID: " + result.order_id;

    } catch (error) {
        console.error("Order error:", error);
        alert("Order failed: " + error.message);

    } finally {
        orderButton.disabled = false;
        orderButton.textContent = "Place Order";
    }
}

orderButton.addEventListener("click", placeOrder);

// ======================================
// OWNER LOGIN
// ======================================

document.getElementById("loginButton").addEventListener("click", async () => {
    const email = document.getElementById("ownerEmail").value.trim();
    const password = document.getElementById("ownerPassword").value;

    if (!email || !password) {
        alert("Enter your email and password.");
        return;
    }

    if (!db) {
        alert("Supabase connection missing.");
        return;
    }

    try {
        const { error } = await db.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        showPage("ownerDashboard");
        await loadOrders();

    } catch (error) {
        alert("Login failed: " + error.message);
    }
});

// ======================================
// OWNER DASHBOARD
// ======================================

async function loadOrders() {
    ordersList.textContent = "Loading orders...";

    try {
        const { data, error } = await db
            .from("orders")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) throw error;

        ordersList.innerHTML = "";

        if (!data || data.length === 0) {
            ordersList.textContent = "No orders yet.";
            return;
        }

        data.forEach(order => {
            const card = document.createElement("div");
            card.className = "order-card";

            const heading = document.createElement("h3");
            heading.textContent = "Order #" + order.id;

            const table = document.createElement("p");
            table.textContent = "Table: " + order.table_number;

            const customer = document.createElement("p");
            customer.textContent = "Customer: " + (order.customer_name || "Guest");

            const total = document.createElement("p");
            total.textContent = "Total: ₹" + order.total;

            card.append(heading, table, customer, total);
            ordersList.appendChild(card);
        });

    } catch (error) {
        console.error("Orders error:", error);
        ordersList.textContent = "Unable to load orders: " + error.message;
    }
}

document.getElementById("refreshOrdersButton").addEventListener("click", loadOrders);

// ======================================
// OWNER LOGOUT
// ======================================

document.getElementById("logoutButton").addEventListener("click", async () => {
    try {
        await db.auth.signOut();
        showPage("homePage");
    } catch (error) {
        alert("Logout failed: " + error.message);
    }
});

// ======================================
// INITIALIZE
// ======================================

displayCart();
showPage("homePage");

console.log("AVON CAFE ordering system initialized.");

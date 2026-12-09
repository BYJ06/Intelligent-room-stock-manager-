// ---------- DATA ----------

const API = "http://localhost:3000";

let stock = [];


// ---------- LOAD FROM SERVER ----------

async function loadProducts() {
    try {
        const response = await fetch(API + "/products");
        stock = await response.json();
        render();
    } catch (error) {
        document.getElementById("stock-list").innerHTML =
            "Could not reach the server. Is it running?";
    }
}


// ---------- DISPLAY ----------

function render() {

    const list = document.getElementById("stock-list");

    list.innerHTML = "";

    stock.forEach(function (product) {

        const item = document.createElement("div");

        item.className = "item " + product.status;

        item.innerHTML =
            "<b>" + product.name + "</b>: " +
            product.quantity + " " + (product.unit || "") +
            " (" + product.status + ") " +

            "<button class='use-btn' onclick='use(" + product.id + ")'>Use</button> " +

            "<button class='restock-btn' onclick='restock(" + product.id + ")'>Add</button> " +

            "<button class='delete-btn' onclick='removeProduct(" + product.id + ")'>Delete</button>";

        list.appendChild(item);

    });
}


// ---------- HELPERS ----------

function findProduct(id) {
    return stock.find(function (p) { return p.id === id; });
}

async function adjust(id, amount) {
    await fetch(API + "/products/" + id + "/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amount })
    });
    loadProducts();
}


// ---------- USE PRODUCT ----------

function use(id) {

    const p = findProduct(id);

    const amount = parseFloat(
        prompt("How much did you use (" + p.unit + ")?")
    );

    if (isNaN(amount) || amount <= 0) {
        return;
    }

    adjust(id, -amount);
}


// ---------- RESTOCK PRODUCT ----------

function restock(id) {

    const p = findProduct(id);

    const amount = parseFloat(
        prompt("How much did you add (" + p.unit + ")?")
    );

    if (isNaN(amount) || amount <= 0) {
        return;
    }

    adjust(id, amount);
}


// ---------- DELETE PRODUCT ----------

async function removeProduct(id) {

    const p = findProduct(id);

    if (confirm("Delete " + p.name + "?")) {

        await fetch(API + "/products/" + id, { method: "DELETE" });

        loadProducts();
    }
}


// ---------- ADD PRODUCT ----------

async function addProduct() {

    const name = document.getElementById("p-name").value.trim();

    const quantity = parseFloat(
        document.getElementById("p-qty").value
    );

    const threshold = parseFloat(
        document.getElementById("p-threshold").value
    );

    const unit = document.getElementById("p-unit").value;


    if (
        name === "" ||
        isNaN(quantity) ||
        isNaN(threshold) ||
        quantity < 0 ||
        threshold < 0
    ) {

        alert("Please enter valid values in all fields.");

        return;
    }


    await fetch(API + "/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: name,
            quantity: quantity,
            unit: unit,
            threshold: threshold
        })
    });


    document.getElementById("p-name").value = "";

    document.getElementById("p-qty").value = "";

    document.getElementById("p-threshold").value = "";


    loadProducts();
}


// ---------- START ----------

loadProducts();
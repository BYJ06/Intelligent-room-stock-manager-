// ---------- DATA ----------

let stock = JSON.parse(localStorage.getItem("stock")) || [
    {
        name: "Rice",
        quantity: 5,
        unit: "Cp",
        threshold: 2,
        status: "ok"
    },
    {
        name: "Sugar",
        quantity: 8,
        unit: "Sp",
        threshold: 5,
        status: "ok"
    }
];


// ---------- SAVE DATA ----------

function save() {
    localStorage.setItem("stock", JSON.stringify(stock));
}


// ---------- SEND ALERT TO SERVER ----------

function sendAlert(message) {

    fetch("http://localhost:3000/alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message })
    })
        .then(function (res) {
            return res.json();
        })
        .then(function (data) {
            console.log("Alert sent:", data.ok);
        })
        .catch(function () {
            console.log("Could not reach the server. Is it running?");
        });
}


// ---------- LOGIC ----------

function getStatus(product) {

    if (product.quantity <= 0) {
        return "finished";
    }

    else if (product.quantity <= product.threshold) {
        return "low";
    }

    else {
        return "ok";
    }
}


function updateProduct(product, newQuantity) {

    product.quantity = newQuantity;

    const newStatus = getStatus(product);

    if (newStatus !== product.status) {

        product.status = newStatus;

        if (newStatus === "finished") {
            sendAlert("🚨 " + product.name + " is FINISHED. Time to buy more!");
        }

        else if (newStatus === "low") {
            sendAlert(
                "⚠️ " + product.name + " is running low: " +
                product.quantity + " " + product.unit + " left."
            );
        }
    }
}


function round(n) {
    return Math.round(n * 100) / 100;
}


// ---------- DISPLAY ----------

function render() {

    save();

    const list = document.getElementById("stock-list");

    list.innerHTML = "";

    stock.forEach(function (product, index) {

        const item = document.createElement("div");

        item.className = "item " + product.status;

        item.innerHTML =
            "<b>" + product.name + "</b>: " +
            product.quantity + " " + (product.unit || "") +
            " (" + product.status + ") " +

            "<button class='use-btn' onclick='use(" + index + ")'>Use</button> " +

            "<button class='restock-btn' onclick='restock(" + index + ")'>Add</button> " +

            "<button class='delete-btn' onclick='removeProduct(" + index + ")'>Delete</button>";

        list.appendChild(item);

    });
}


// ---------- USE PRODUCT ----------

function use(index) {

    const p = stock[index];

    const amount = parseFloat(
        prompt("How much did you use (" + p.unit + ")?")
    );

    if (isNaN(amount) || amount <= 0) {
        return;
    }

    updateProduct(
        p,
        Math.max(0, round(p.quantity - amount))
    );

    render();
}


// ---------- RESTOCK PRODUCT ----------

function restock(index) {

    const p = stock[index];

    const amount = parseFloat(
        prompt("How much did you add (" + p.unit + ")?")
    );

    if (isNaN(amount) || amount <= 0) {
        return;
    }

    updateProduct(
        p,
        round(p.quantity + amount)
    );

    render();
}


// ---------- DELETE PRODUCT ----------

function removeProduct(index) {

    const p = stock[index];

    if (confirm("Delete " + p.name + "?")) {

        stock.splice(index, 1);

        render();
    }
}


// ---------- ADD PRODUCT ----------

function addProduct() {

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


    const product = {
        name: name,
        quantity: quantity,
        unit: unit,
        threshold: threshold,
        status: "ok"
    };


    product.status = getStatus(product);

    stock.push(product);


    document.getElementById("p-name").value = "";

    document.getElementById("p-qty").value = "";

    document.getElementById("p-threshold").value = "";


    render();
}


// ---------- START ----------

render();
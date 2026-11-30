const  stock= [
  { name: "Rice", quantity: 5, threshold: 2, status: "ok" },
  { name: "Sugar", quantity: 1, threshold: 1, status: "low" }
];
function getStatus(stock) {
  if (stock.quantity <= 0) {
    return "finished";
  } else if (stock.quantity <= stock.threshold) {
    return "low";
  } else {
    return "ok";
  }
}
function updateStatus(stock,newQuantity) {
  stock.quantity = newQuantity;
  const newStatus = getStatus(stock);
  if (newStatus !== stock.status) {
    stock.status = newStatus;
    console.log("ALERT: Product " + stock.name + " status changed to " + newStatus);
  }
}
function render() {
  const list = document.getElementById("stock-list");
  list.innerHTML = "";

  stock.forEach(function (stock, index) {
    const item = document.createElement("div");
    item.innerHTML =
      "<b>" + stock.name + "</b>: " + stock.quantity +
      " (" + stock.status + ") " +
      "<button onclick='use(" + index + ")'>Use 1</button> " +
      "<button onclick='restock(" + index + ")'>Add 1</button>";
    list.appendChild(item);
  });
}

function use(index) {
    const newQuantity = Math.max(0, stock[index].quantity - 1);
  updateStatus(stock[index], newQuantity);
  render();
}

function restock(index) {
  updateStatus(stock[index], stock[index].quantity + 1);
  render();
}

render();
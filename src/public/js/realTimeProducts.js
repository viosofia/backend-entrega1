const socket = io();

const list = document.getElementById("productList");
const form = document.getElementById("productForm");

// Render dinámico
socket.on("products", (products) => {
    list.innerHTML = "";

    products.forEach(p => {
        const li = document.createElement("li");
        li.innerHTML = `
            ${p.title} - $${p.price}
            <button onclick="deleteProduct('${p.id}')">X</button>
        `;
        list.appendChild(li);
    });
});

// Crear producto
form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form));
    data.price = Number(data.price);
    data.stock = Number(data.stock);

    socket.emit("newProduct", data);

    form.reset();
});

// Eliminar producto
function deleteProduct(id) {
    socket.emit("deleteProduct", id);
}

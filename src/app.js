import express from "express";
import handlebars from "express-handlebars";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";

import ProductManager from "./managers/ProductManager.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 8080;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Public folder
app.use(express.static(path.join(__dirname, "public")));

// Handlebars setup
app.engine("handlebars", handlebars.engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

// Routers HTTP
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/", viewsRouter);

// SERVER HTTP
const httpServer = app.listen(PORT, () =>
    console.log(`Servidor escuchando en http://localhost:${PORT}`)
);

// WEBSOCKETS
const io = new Server(httpServer);
const pm = new ProductManager();

// Cuando un cliente se conecta
io.on("connection", async (socket) => {
    console.log("Cliente conectado");

    // Enviar productos apenas se conecta
    const products = await pm.getProducts();
    socket.emit("products", products);

    // Escuchar nuevas creaciones desde el frontend
    socket.on("newProduct", async (data) => {
        await pm.addProduct(data);
        const updated = await pm.getProducts();
        io.emit("products", updated);
    });

    // Escuchar eliminaciones
    socket.on("deleteProduct", async (id) => {
        await pm.deleteProduct(id);
        const updated = await pm.getProducts();
        io.emit("products", updated);
    });
});

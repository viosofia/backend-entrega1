import { Router } from "express";
import CartManager from "../managers/CartManager.js";
import ProductManager from "../managers/ProductManager.js";

const router = Router();
const cm = new CartManager();
const pm = new ProductManager();

router.post("/", async (req, res) => {
    try {
        const newCart = await cm.createCart();
        return res.status(201).json({ status: "success", payload: newCart });
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
});

router.get("/:cid", async (req, res) => {
    try {
        const cart = await cm.getCartById(req.params.cid);

        if (!cart)
            return res.status(404).json({ status: "error", message: "Carrito no encontrado" });

        return res.json({ status: "success", payload: cart.products });
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
});

router.post("/:cid/product/:pid", async (req, res) => {
    try {
        // Validar existencia del carrito
        const cart = await cm.getCartById(req.params.cid);
        if (!cart)
            return res.status(404).json({ status: "error", message: "Carrito no encontrado" });

        // Validar existencia del producto
        const product = await pm.getProductById(req.params.pid);
        if (!product)
            return res.status(404).json({ status: "error", message: "Producto no encontrado" });

        // Agregar producto
        const updatedCart = await cm.addProductToCart(req.params.cid, req.params.pid);

        return res.json({ status: "success", payload: updatedCart });
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
});

export default router;


import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";

const router = Router();
const pm = new ProductManager();

router.get("/", async (req, res) => {
    const products = await pm.getProducts();
    res.json(products);
});

router.get("/:pid", async (req, res) => {
    const product = await pm.getProductById(req.params.pid);
    if (!product) return res.status(404).json({ error: "Producto no encontrado" });
    res.json(product);
});

router.post("/", async (req, res) => {
    const body = req.body;
    // Validaciones mínimas
    const required = ["title", "description", "code", "price", "stock", "category"];
    const missing = required.filter(k => body[k] === undefined);
    if (missing.length) {
        return res.status(400).json({ error: `Faltan campos: ${missing.join(", ")}` });
    }
    const newProduct = await pm.addProduct(body);
    res.status(201).json(newProduct);
});

router.put("/:pid", async (req, res) => {
    const updated = await pm.updateProduct(req.params.pid, req.body);
    if (!updated) return res.status(404).json({ error: "Producto no encontrado" });
    res.json(updated);
});

router.delete("/:pid", async (req, res) => {
    await pm.deleteProduct(req.params.pid);
    res.status(204).send();
});

export default router;

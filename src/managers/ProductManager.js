import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";

const router = Router();
const pm = new ProductManager();

router.get("/", async (req, res) => {
    try {
        const products = await pm.getProducts();
        return res.json({ status: "success", payload: products });
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
});

router.get("/:pid", async (req, res) => {
    try {
        const product = await pm.getProductById(req.params.pid);
        if (!product)
            return res.status(404).json({ status: "error", message: "Producto no encontrado" });

        return res.json({ status: "success", payload: product });
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
});

router.post("/", async (req, res) => {
    try {
        const body = req.body;

        // Validaciones mínimas
        const required = ["title", "description", "code", "price", "stock", "category"];
        const missing = required.filter(k => body[k] === undefined);

        if (missing.length) {
            return res.status(400).json({
                status: "error",
                message: `Faltan campos obligatorios: ${missing.join(", ")}`
            });
        }

        // Validación de tipos
        if (typeof body.price !== "number" || typeof body.stock !== "number") {
            return res.status(400).json({
                status: "error",
                message: "Price y Stock deben ser numéricos"
            });
        }

        const newProduct = await pm.addProduct(body);
        return res.status(201).json({ status: "success", payload: newProduct });
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
});

router.put("/:pid", async (req, res) => {
    try {
        const updated = await pm.updateProduct(req.params.pid, req.body);
        if (!updated)
            return res.status(404).json({ status: "error", message: "Producto no encontrado" });

        return res.json({ status: "success", payload: updated });
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
});

router.delete("/:pid", async (req, res) => {
    try {
        const success = await pm.deleteProduct(req.params.pid);

        if (!success)
            return res.status(404).json({ status: "error", message: "Producto no encontrado" });

        return res.status(204).send();
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
});

export default router;

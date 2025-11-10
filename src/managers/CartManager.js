import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default class CartManager {
    constructor(filename = "carts.json") {
        this.filePath = path.join(__dirname, "..", "data", filename);
    }

    async _readFile() {
        try {
        const data = await fs.readFile(this.filePath, "utf-8");
        return JSON.parse(data);
        } catch (err) {
        return [];
        }
    }

    async _writeFile(data) {
        await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
    }

    async getCarts() {
        return await this._readFile();
    }

    async getCartById(id) {
        const carts = await this._readFile();
        return carts.find(c => String(c.id) === String(id));
    }

    async createCart() {
        const carts = await this._readFile();
        const id = Date.now().toString();
        const newCart = { id, products: [] };
        carts.push(newCart);
        await this._writeFile(carts);
        return newCart;
    }

    async addProductToCart(cartId, productId) {
        const carts = await this._readFile();
        const idx = carts.findIndex(c => String(c.id) === String(cartId));
        if (idx === -1) return null;

        const cart = carts[idx];
        const existing = cart.products.find(p => String(p.product) === String(productId));
        if (existing) {
        existing.quantity = (existing.quantity ?? 0) + 1;
        } else {
        cart.products.push({ product: productId, quantity: 1 });
        }

        carts[idx] = cart;
        await this._writeFile(carts);
        return cart;
    }
}

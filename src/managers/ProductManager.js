import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default class ProductManager {
    constructor(filename = "products.json") {
        this.filePath = path.join(__dirname, "..", "data", filename);
    }

    async _readFile() {
        try {
        const data = await fs.readFile(this.filePath, "utf-8");
        return JSON.parse(data);
        } catch (err) {
        // si no existe, devolvemos array vacío
        return [];
        }
    }

    async _writeFile(data) {
        await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
    }

    async getProducts() {
        return await this._readFile();
    }

    async getProductById(id) {
        const products = await this._readFile();
        return products.find(p => String(p.id) === String(id));
    }

    async addProduct(productData) {
        const products = await this._readFile();
        // Generar ID único (timestamp + random corto para evitar duplicados)
        const id = Date.now().toString();
        const newProduct = {
        id,
        status: productData.status ?? true,
        thumbnails: productData.thumbnails ?? [],
        ...productData
        };
        products.push(newProduct);
        await this._writeFile(products);
        return newProduct;
    }

    async updateProduct(id, updatedFields) {
        const products = await this._readFile();
        const idx = products.findIndex(p => String(p.id) === String(id));
        if (idx === -1) return null;
        // No permitir cambiar id
        const idValue = products[idx].id;
        products[idx] = { ...products[idx], ...updatedFields, id: idValue };
        await this._writeFile(products);
        return products[idx];
    }

    async deleteProduct(id) {
        const products = await this._readFile();
        const filtered = products.filter(p => String(p.id) !== String(id));
        await this._writeFile(filtered);
        return;
    }
}

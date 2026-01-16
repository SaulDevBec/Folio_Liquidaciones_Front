import {AES, enc} from "crypto-js";
import type {PersistStorage, StorageValue} from "zustand/middleware";

const SECRET_KEY = "e2925330-4999-4e43-a530-9b4221842ed4"; // Usa una variable de entorno en producción

export const encryptLocalStorageName = (name: string): string => {
    return AES.encrypt(name, SECRET_KEY).toString();
}

export const encrypt = (data: string): string => {
    return AES.encrypt(data, SECRET_KEY).toString();
};

export const decrypt = (encryptedData: string): string => {
    try {
        const bytes = AES.decrypt(encryptedData, SECRET_KEY);
        return bytes.toString(enc.Utf8);
    } catch (error) {
        console.error("Error al desencriptar:", error);
        return "";
    }
};

export const createEncryptedStorage = <T>(): PersistStorage<T> => ({
    getItem: (name): StorageValue<T> | null => {
        try {
            const encryptedData = localStorage.getItem(name);
            if (!encryptedData) return null;

            const decrypted = decrypt(encryptedData);
            if (!decrypted) return null;

            return JSON.parse(decrypted) as StorageValue<T>;
        } catch (error) {
            console.error("Error al obtener datos encriptados:", error);
            return null;
        }
    },
    setItem: (name, value: StorageValue<T>): void => {
        try {
            const data = JSON.stringify(value);
            const encryptedData = encrypt(data);
            localStorage.setItem(name, encryptedData);
        } catch (error) {
            console.error("Error al guardar datos encriptados:", error);
        }
    },
    removeItem: (name): void => {
        localStorage.removeItem(name);
    },
});

export const clearAllStores = (): void => {
    localStorage.clear();
};

export async function saveVideoChunk(key: string, data: Uint8Array) {
    return new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("VideoDB", 1);

        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains("chunks")) {
                db.createObjectStore("chunks");
            }
        };

        request.onsuccess = () => {
            const db = request.result;
            const tx = db.transaction("chunks", "readwrite");
            tx.objectStore("chunks").put(data, key);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        };

        request.onerror = () => reject(request.error);
    });
}

export async function loadVideoChunk(key: string): Promise<Uint8Array | null> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open("VideoDB", 1);

        request.onsuccess = () => {
            const db = request.result;
            const tx = db.transaction("chunks", "readonly");
            const getReq = tx.objectStore("chunks").get(key);

            getReq.onsuccess = () => resolve(getReq.result || null);
            getReq.onerror = () => reject(getReq.error);
        };

        request.onerror = () => reject(request.error);
    });
}

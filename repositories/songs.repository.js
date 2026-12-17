import {readFile, writeFile} from 'node:fs/promises';

const DATA_PATH = new URL('../data/songs.json', import.meta.url);

export async function getAll() {
    try {
        const raw = await readFile(DATA_PATH, 'utf-8');
        const data = JSON.parse(raw);

        if (!Array.isArray(data)) {
            throw new Error('Data is not an array');
        }

        return data;
    } catch (error) {
        if (error.code === 'ENOENT') {
            await writeFile(DATA_PATH, JSON.stringify([], null, 2));
            return [];
        }
        throw new Error('Error reading songs file: ' + error.message);
    }
}

export async function getById(id) {
    try {
        const data = await getAll();
        return data.find(item => String(item.id) === String(id)) || null;
    } catch (error) {
        throw new Error('Error reading data file: ' + error.message);
    }
}

export async function create(data){
    try {
        const allData = await getAll();
        allData.push(data);
        await writeFile(DATA_PATH, JSON.stringify(allData, null, 2));
        return data;
    } catch (error) {
        throw new Error('Error writing data file: ' + error.message);
    }
}

export async function update(id, updatedSong) {
    try {
        const data = await getAll();
        const index = data.findIndex(song => String(song.id) === String(id));
        if (index === -1) {
            return null;
        }
        data[index] = updatedSong;
        await writeFile(DATA_PATH, JSON.stringify(data, null, 2));
        return updatedSong;
    } catch (error) {
        throw new Error('Error updating data file: ' + error.message);
    }
}

export async function remove(id) {
    try {
        const data = await getAll();
        const index = data.findIndex(song => String(song.id) === String(id));
        if (index === -1) {
            return false;
        }
        data.splice(index, 1);
        await writeFile(DATA_PATH, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        throw new Error('Error removing data file: ' + error.message);
    }
}
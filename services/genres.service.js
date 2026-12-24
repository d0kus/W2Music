import { getAll } from '../repositories/genres.repository.js'

export async function getAllGenres() {
    return await getAll();
}
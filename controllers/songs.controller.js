import { getAllSongs, getSongById, createSong, replaceSong, patchSong, deleteSong, getStats } from '../services/songs.service.js';

export async function getSongs(req, res) {
    const result = await getAllSongs(req.query);
    res.status(200).json(result);
}

export async function getSong(req, res) {
    const song = await getSongById(req.params.id);
    res.status(200).json(song);
}

export async function postSongHandler(req, res) {
    const newSong = await createSong(req.body);
    res.status(201).json(newSong);
}

export async function putSongHandler(req, res) {
    const replacedSong = await replaceSong(req.params.id, req.body);
    res.status(200).json(replacedSong);
}

export async function patchSongHandler(req, res) {
    const updatedSong = await patchSong(req.params.id, req.body);
    res.status(200).json(updatedSong);
}

export async function deleteSongHandler(req, res) {
    await deleteSong(req.params.id);
    res.status(204).send();
}

export async function getSongStats(req, res) {
    const stats = await getStats();
    res.status(200).json(stats);
}
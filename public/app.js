const musicContainer = document.getElementById('music-container');
const filterInput = document.getElementById('artist');
const resetButton = document.getElementById('reset-btn');
const addMusicForm = document.getElementById('add-music-form');
const addMusicButton = document.querySelector('.add-music-btn');
const titleInput = document.getElementById('new-title');
const artistAddInput = document.getElementById('new-artist');
const albumInput = document.getElementById('new-album');
const genreInput = document.getElementById('new-genre');
const durationInput = document.getElementById('new-duration');
const favoriteYes = document.getElementById('new-favorite-yes');
const favoriteNo = document.getElementById('new-favorite-no');
const errorMessageTitle = document.getElementById('error-message-title');
const errorMessageArtist = document.getElementById('error-message-artist');
const errorMessageAlbum = document.getElementById('error-message-album');
const errorMessageGenre = document.getElementById('error-message-genre');
const errorMessageDuration = document.getElementById('error-message-duration');
const serverError = document.getElementById('server-error');
const statusBanner = document.getElementById('status-banner');

const statTotal = document.getElementById('stat-total');
const statFavorite = document.getElementById('stat-favorite');
const statDuration = document.getElementById('stat-total-duration');
const statArtists = document.getElementById('stat-total-artists');
const statGenres = document.getElementById('stat-genres');
const searchInput = document.getElementById('search-music');
const sortSelect = document.getElementById('sort-by');
const orderSelect = document.getElementById('sort-order');
const pageLim = document.getElementById('page-limit');
const prevPage = document.getElementById('prev-page');
const nextPage = document.getElementById('next-page');
const pageInfo = document.getElementById('page-info');

const detailsDialog = document.getElementById('details-dialog');
const detailsContent = document.getElementById('details-content');

const editDialog = document.getElementById('edit-dialog');
const editForm = document.getElementById('edit-music-form');
const editTitle = document.getElementById('edit-title');
const editArtist = document.getElementById('edit-artist');
const editAlbum = document.getElementById('edit-album');
const editDuration = document.getElementById('edit-duration');
const editGenre = document.getElementById('edit-genre');
const editFavoriteYes = document.getElementById('edit-favorite-yes');
const editFavoriteNo = document.getElementById('edit-favorite-no');
const editError = document.getElementById('edit-error');
const editCancelBtn = document.getElementById('edit-cancel-btn');

const deleteDialog = document.getElementById('delete-dialog');
const deleteMessage = document.getElementById('delete-message');

const externalForm = document.getElementById('external-search-form');
const externalQueryInput = document.getElementById('external-query');
const externalSearchBtn = document.getElementById('external-search-btn');
const externalResults = document.getElementById('external-results');

let editingSongId = null;
let deletingSongId = null;

const state = {
    search: '',
    artist: '',
    sort: '',
    order: 'asc',
    page: 1,
    limit: 10
};

let musicList = [];
let pagination = {page: 1, limit: 10, totalItems: 0, totalPages: 1};

function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
}

function formatDuration(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) return `${hours}h ${minutes}m ${secs}s`;
    return `${minutes}m ${String(secs).padStart(2, '0')}s`;
}

function formatApiError(errordata, fallback) {
    if (errordata.details) {
        return errordata.details.map(detail => detail.message).join('; ');    
    }
    else {
        return errordata.message || errordata.error || fallback
    }
}

async function handleToggleFavorite(id) {
    const song = musicList.find(s => String(s.id) === String(id));
    if (!song) return;

    try {
        const response = await fetch(`/api/songs/${encodeURIComponent(id)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isFavorite: !song.isFavorite })
        });
        if (!response.ok) {
            const errorData = await response.json();
            showBanner(formatApiError(errorData, 'Failed to update favorite'), 'error');
            return;
        }
        await fetchSongs();
        await fetchStats();
        showBanner('Favorite status updated!', 'success');
    } catch (error) {
        console.error('Error toggling favorite:', error);
        showBanner('Failed to update favorite.', 'error');
    }
}

async function handleShowDetails(id) {
    try {
        const response = await fetch(`/api/songs/${encodeURIComponent(id)}`);
        if (!response.ok) {
            const errorData = await response.json();
            showBanner(formatApiError(errorData, 'Failed to load song details'), 'error');
            return;
        }
        const song = await response.json();

        const rows = [
            ['ID', song.id],
            ['Title', song.title],
            ['Artist', song.artist],
            ['Album', song.album],
            ['Genre', song.genre],
            ['Duration', `${formatDuration(song.durationSec)} (${song.durationSec}s)`],
            ['Favorite', song.isFavorite ? 'Yes' : 'No']
        ];

        detailsContent.replaceChildren();
        for (const [label, value] of rows) {
            detailsContent.append(
                createEl('dt', '', label),
                createEl('dd', '', String(value))
            );
        }
        detailsDialog.showModal();
    } catch (error) {
        console.error('Error loading details:', error);
        showBanner('Failed to load song details.', 'error');
    }
}

function handleOpenEdit(id) {
    const song = musicList.find(s => String(s.id) === String(id));
    if (!song) return;

    editingSongId = song.id;
    editTitle.value = song.title;
    editArtist.value = song.artist;
    editAlbum.value = song.album;
    editDuration.value = song.durationSec;
    editGenre.value = String(song.genreId);
    editFavoriteYes.checked = song.isFavorite;
    editFavoriteNo.checked = !song.isFavorite;
    editError.textContent = '';
    editError.classList.add('hidden');
    editDialog.showModal();
}

editCancelBtn.addEventListener('click', () => editDialog.close());

editForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!editingSongId) return;

    const updatedSong = {
        title: editTitle.value.trim(),
        artist: editArtist.value.trim(),
        album: editAlbum.value.trim(),
        genreId: Number(editGenre.value),
        durationSec: Number(editDuration.value),
        isFavorite: editFavoriteYes.checked
    };

    try {
        editError.classList.add('hidden');
        const response = await fetch(`/api/songs/${encodeURIComponent(editingSongId)}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedSong)
        });
        if (!response.ok) {
            const errorData = await response.json();
            editError.textContent = formatApiError(errorData, 'Failed to update song');
            editError.classList.remove('hidden');
            return;
        }
        editDialog.close();
        editingSongId = null;
        await fetchSongs();
        await fetchStats();
        showBanner('Song updated successfully!', 'success');
    } catch (error) {
        console.error('Error updating song:', error);
        editError.textContent = 'Network error while updating song.';
        editError.classList.remove('hidden');
    }
});

function handleOpenDelete(id) {
    const song = musicList.find(s => String(s.id) === String(id));
    if (!song) return;

    deletingSongId = song.id;
    deleteMessage.textContent = `Are you sure you want to delete "${song.title}" by ${song.artist}?`;
    deleteDialog.showModal();
}

deleteDialog.addEventListener('close', async () => {
    const choice = deleteDialog.returnValue;
    deleteDialog.returnValue = ''; 
    if (choice !== 'delete' || !deletingSongId) return;

    const idToDelete = deletingSongId;
    deletingSongId = null;

    try {
        const response = await fetch(`/api/songs/${encodeURIComponent(idToDelete)}`, {
            method: 'DELETE'
        });
        if (!response.ok) {
            const errorData = await response.json();
            showBanner(formatApiError(errorData, 'Failed to delete song'), 'error');
            return;
        }

        if (musicList.length === 1 && state.page > 1) {
            state.page--;
        }
        await fetchSongs();
        await fetchStats();
        showBanner('Song deleted successfully!', 'success');
    } catch (error) {
        console.error('Error deleting song:', error);
        showBanner('Failed to delete song.', 'error');
    }
});

let bannerTimeout;
function showBanner(message, type = 'success') {
    clearTimeout(bannerTimeout);
    statusBanner.textContent = message;
    statusBanner.className = `status-banner ${type}`;
    if (type === 'error') {
        statusBanner.classList.remove('is-hidden');
    }
    if (type === 'success') {
        bannerTimeout = setTimeout(() => {
            statusBanner.classList.add('is-hidden');
        }, 3000);
    }
}

async function fetchStats(){
    const response = await fetch('/api/songs/stats');
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    const stats = await response.json();
    statTotal.textContent = stats.totalSongs;
    statFavorite.textContent = stats.favoriteSongs;
    statDuration.textContent = formatDuration(stats.totalDurationSec);
    statArtists.textContent = stats.artistsCount;
    statGenres.textContent = stats.genresCount;
}

async function fetchSongs() {
    try {
        const loadingEl = document.createElement('p');
        loadingEl.className = 'status-text';
        loadingEl.textContent = 'Loading songs...';
        musicContainer.replaceChildren(loadingEl);
        
        const params = new URLSearchParams();
        if (state.search.trim()) params.set('search', state.search.trim());
        if (state.artist.trim()) params.set('artist', state.artist.trim());
        if (state.sort) params.set('sort', state.sort);
        params.set('order', state.order);
        params.set('page', state.page);
        params.set('limit', state.limit);

        const response = await fetch(`/api/songs?${params.toString()}`);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(formatApiError(errorData, 'Failed to load songs'));
        }
        const result = await response.json();
        musicList = result.data;
        pagination = result.pagination;
        
        displaySongs();
        updatePagination();
    } catch (error) {
        musicContainer.replaceChildren(createEl('p', 'error', error.message || 'Failed to load songs.'));
        console.error('Error fetching songs:', error);
    }
}

async function fetchGenres() {
    try {
        const response = await fetch('/api/genres');
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(formatApiError(errorData, 'Failed to load genres'));
        }
        const genres = await response.json();
        const genreSelects = [genreInput, editGenre];

        genreSelects.forEach(select => {
            const placeholder = createEl('option', '', 'Select a genre');
            placeholder.value = '';
            select.replaceChildren(placeholder);

            genres.forEach(genre => {
                const option = createEl('option', '', genre.name);
                option.value = String(genre.id);
                select.append(option);
            });
        });
    } catch (error) {
        console.error('Error fetching genres:', error);
        showBanner('Failed to load genres. Please try again later.', 'error');
    }
}

function displaySongs() {
    musicContainer.replaceChildren();
    if (musicList.length === 0) {
        musicContainer.append(createEl('p', 'no-songs', 'No songs found.'));
        return;
    }

    musicList.forEach(song => {
        const card = createEl('article', 'song');
        card.append(
            createEl('h3', 'song-title', song.title),
            createEl('p', 'song-artist', `Artist: ${song.artist}`),
            createEl('p', 'song-album', `Album: ${song.album}`),
            createEl('p', 'song-genre', `Genre: ${song.genre}`),
            createEl('p', 'song-duration', `Duration: ${formatDuration(song.durationSec)}`),
            createEl('p', 'song-favorite', `Favorite: ${song.isFavorite ? 'Yes' : 'No'}`)
        );

        const actions = createEl('div', 'song-actions');
        const favBtn = createEl('button', 'btn-action', song.isFavorite ? 'Unfavorite' : 'Favorite');
        const detailsBtn = createEl('button', 'btn-action', 'Details');
        const editBtn = createEl('button', 'btn-action', 'Edit');
        const deleteBtn = createEl('button', 'btn-action btn-danger-outline', 'Delete');

        favBtn.type = detailsBtn.type = editBtn.type = deleteBtn.type = 'button';
        favBtn.dataset.action = 'favorite';
        detailsBtn.dataset.action = 'details';
        editBtn.dataset.action = 'edit';
        deleteBtn.dataset.action = 'delete';
        favBtn.dataset.id = detailsBtn.dataset.id = editBtn.dataset.id = deleteBtn.dataset.id = song.id;

        actions.append(favBtn, detailsBtn, editBtn, deleteBtn);
        card.append(actions);
        musicContainer.append(card);
    });
}

function updatePagination() {
    pageInfo.textContent = `Page ${pagination.page} of ${Math.max(pagination.totalPages, 1)} (${pagination.totalItems} songs)`;
    prevPage.disabled = pagination.page <= 1;
    nextPage.disabled = pagination.page >= pagination.totalPages || pagination.totalPages === 0;
}


let debounceTimeout;
filterInput.addEventListener('input', () => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
        state.artist = filterInput.value;
        state.page = 1;
        fetchSongs();
    }, 400);
});

searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
        state.search = searchInput.value;
        state.page = 1;
        fetchSongs();
    }, 400);
});

sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    state.page = 1;
    fetchSongs();
});

orderSelect.addEventListener('change', () => {
    state.order = orderSelect.value;
    state.page = 1;
    fetchSongs();
});

pageLim.addEventListener('change', () => {
    state.limit = Number(pageLim.value);
    state.page = 1;
    fetchSongs();
});

prevPage.addEventListener('click', () => {
    if (state.page > 1) {
        state.page--;
        fetchSongs();
    }
});

nextPage.addEventListener('click', () => {
    if (state.page < pagination.totalPages) {
        state.page++;
        fetchSongs();
    }
});

resetButton.addEventListener('click', () => {
    clearTimeout(debounceTimeout);
    searchInput.value = '';
    filterInput.value = '';
    sortSelect.value = '';
    orderSelect.value = 'asc';
    pageLim.value = '10';
    Object.assign(state, { search: '', artist: '', sort: '', order: 'asc', page: 1, limit: 10 });
    fetchSongs();
});

musicContainer.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const { action, id } = button.dataset;
    if (action === 'favorite') handleToggleFavorite(id);
    if (action === 'details') handleShowDetails(id);
    if (action === 'edit') handleOpenEdit(id);
    if (action === 'delete') handleOpenDelete(id);
});

addMusicForm.addEventListener('submit', async (event) => {
    let validError = false;
    event.preventDefault();
    if (!titleInput.value || !titleInput.value.trim()) {
        errorMessageTitle.textContent = 'Please enter a title.';
        errorMessageTitle.classList.remove('hidden');
        validError = true;
    }
    if (!artistAddInput.value || !artistAddInput.value.trim()) {
        errorMessageArtist.textContent = 'Please enter an artist.';
        errorMessageArtist.classList.remove('hidden');
        validError = true;
    }
    if (!albumInput.value || !albumInput.value.trim()) {
        errorMessageAlbum.textContent = 'Please enter an album.';
        errorMessageAlbum.classList.remove('hidden');
        validError = true;
    }
    if (!genreInput.value) {
        errorMessageGenre.textContent = 'Please select a genre.';
        errorMessageGenre.classList.remove('hidden');
        validError = true;
    }
    const durationNum = Number(durationInput.value);
    if (!durationInput.value || !Number.isInteger(durationNum) || durationNum < 1 || durationNum > 3600) {
        errorMessageDuration.textContent = 'Please enter a valid integer duration (1–3600).';
        errorMessageDuration.classList.remove('hidden');
        validError = true;
    }
    if (validError) {
        return;
    }

    let newSong = {
        title: titleInput.value.trim(),
        artist: artistAddInput.value.trim(),
        album: albumInput.value.trim(),
        genreId: Number(genreInput.value),
        durationSec: durationNum,
        isFavorite: false
    };
    if (favoriteYes.checked) {
        newSong.isFavorite = true;
    }
    try {
        serverError.classList.add('hidden');
        serverError.textContent = '';
        const response = await fetch('/api/songs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newSong)
        });

        if (!response.ok) {
            const errorData = await response.json();
            serverError.textContent = formatApiError(errorData, 'Failed to add song');
            serverError.classList.remove('hidden');
            return;
        }

        titleInput.value = '';
        artistAddInput.value = '';
        albumInput.value = '';
        genreInput.value = '';
        durationInput.value = '';
        favoriteYes.checked = true;
        favoriteNo.checked = false;


        await fetchSongs();
        await fetchStats();
        showBanner('Song added successfully!', 'success');
    } catch (error) {
        console.error('Error adding song:', error);
        showBanner('Network error while adding song.', 'error');
    }
});

titleInput.addEventListener('input', () => {
    errorMessageTitle.classList.add('hidden');
    errorMessageTitle.textContent = '';
});

artistAddInput.addEventListener('input', () => {
    errorMessageArtist.classList.add('hidden');
    errorMessageArtist.textContent = '';
});

albumInput.addEventListener('input', () => {
    errorMessageAlbum.classList.add('hidden');
    errorMessageAlbum.textContent = '';
});

genreInput.addEventListener('change', () => {
    errorMessageGenre.classList.add('hidden');
    errorMessageGenre.textContent = '';
});

durationInput.addEventListener('input', () => {
    errorMessageDuration.classList.add('hidden');
    errorMessageDuration.textContent = '';
});

externalForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const query = externalQueryInput.value.trim();

    externalResults.replaceChildren(createEl('p', 'status-text', 'Searching iTunes...'));
    externalSearchBtn.disabled = true;

    try {
        const response = await fetch(`/api/external?query=${encodeURIComponent(query)}`);
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            externalResults.replaceChildren(
                createEl('p', 'error', formatApiError(errorData, 'External API is unavailable.'))
            );
            return;
        }

        const tracks = await response.json();
        externalResults.replaceChildren();

        tracks.forEach(track => {
            const card = createEl('article', 'song');
            const durationText = track.durationSec != null ? formatDuration(track.durationSec) : 'N/A';
            card.append(
                createEl('h3', 'song-title', track.title || 'Untitled'),
                createEl('p', 'song-artist', `Artist: ${track.artist || 'Unknown'}`),
                createEl('p', 'song-album', `Album: ${track.album || 'Single'}`),
                createEl('p', 'song-genre', `Genre: ${track.genre || 'Unknown'}`),
                createEl('p', 'song-duration', `Duration: ${durationText}`)
            );
            externalResults.append(card);
        });
    } catch (error) {
        console.error('Error fetching external songs:', error);
        externalResults.replaceChildren(
            createEl('p', 'error', 'Failed to load data from external API. Please try again later.')
        );
    } finally {
        externalSearchBtn.disabled = false;
    }
});

fetchGenres();

fetchStats().catch(error => {
    console.error('Error fetching stats:', error);
    showBanner('Failed to load statistics. Please try again later.', 'error');
});

fetchSongs().catch(error => {
    console.error('Error fetching songs:', error);
});

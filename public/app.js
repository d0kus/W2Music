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

let MusicList = [];

async function fetchSongs(artist = '') {
    if (!artist.trim()) {
        const response = await fetch(`/api/songs`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        MusicList = await response.json();
        displaySongs();
    }
    else {
        const response = await fetch(`/api/songs?artist=${encodeURIComponent(artist.trim())}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        MusicList = await response.json();
        displaySongs();
    }
}

function displaySongs() {
    if (MusicList.length === 0) {
        musicContainer.innerHTML = '<p class="no-songs">No songs found.</p>';
        return;
    }
     musicContainer.innerHTML = `
            ${MusicList.map(song => `
                <div class="song" id="song-${song.id}">
                    <h2 class="song-title">${song.title}</h2>
                    <p class="song-artist">Artist: ${song.artist}</p>
                    <p class="song-album">Album: ${song.album}</p>
                    <p class="song-genre">Genre: ${song.genre}</p>
                    <p class="song-duration">Duration: ${song.durationSec} seconds</p>
                    <p class="song-favorite">Favorite: ${song.isFavorite ? 'Yes' : 'No'}</p>
                </div>
            `).join('')}
        `;
}

let debounceTimeout;
filterInput.addEventListener('input', () => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
        fetchSongs(filterInput.value).catch(error => {
            console.error('Error fetching songs:', error);
            musicContainer.innerHTML = '<p class="error">Failed to load songs. Please try again later.</p>';
        });
    }, 400);
});

resetButton.addEventListener('click', () => {
    filterInput.value = '';
    fetchSongs().catch(error => {
        console.error('Error fetching songs:', error);
        musicContainer.innerHTML = '<p class="error">Failed to load songs. Please try again later.</p>';
    });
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
    if (!genreInput.value || !genreInput.value.trim()) {
        errorMessageGenre.textContent = 'Please enter a genre.';
        errorMessageGenre.classList.remove('hidden');
        validError = true;
    }
    if (!durationInput.value || isNaN(durationInput.value) || durationInput.value <= 0) {
        errorMessageDuration.textContent = 'Please enter a valid duration.';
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
        genre: genreInput.value.trim(),
        durationSec: Number(durationInput.value),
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
            serverError.textContent = errorData.error || 'Failed to add song.';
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
    } catch (error) {
        console.error('Error adding song:', error);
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

genreInput.addEventListener('input', () => {
    errorMessageGenre.classList.add('hidden');
    errorMessageGenre.textContent = '';
});

durationInput.addEventListener('input', () => {
    errorMessageDuration.classList.add('hidden');
    errorMessageDuration.textContent = '';
});

fetchSongs().catch(error => {
    console.error('Error fetching songs:', error);
    musicContainer.innerHTML = '<p class="error">Failed to load songs. Please try again later.</p>';
});

window.addEventListener("load", async () => {

    await Clerk.load();

    const authDiv = document.getElementById("auth");
    const mainApp = document.getElementById("mainApp");
    const loading = document.getElementById("loading");

    // ❌ Not logged in → redirect to Clerk login page
   if (!Clerk.user) {
    loading.innerText = "Redirecting to login...";
    Clerk.redirectToSignIn();
    return;
}

// Hold loading screen for at least 3 seconds
setTimeout(() => {
    loading.style.display = "none";
    mainApp.style.display = "block";
}, 3000);

    authDiv.innerHTML = `
        <div style="position:absolute; top:10px; right:20px;">
            <button id="logoutBtn">Logout</button>
        </div>
    `;

    document.getElementById("logoutBtn").onclick = () => Clerk.signOut();

    console.log("User logged in ✅");


    // ==========================
    // 🎵 MUSIC PLAYER CODE
    // ==========================

    console.log("Welcome to Dhun-Music Player");

    let SongIndex = 0;
    let audioElement = new Audio('resources/songs/1.mp3');
    document.body.appendChild(audioElement);
    audioElement.style.display = 'none';

    let masterPlay = document.getElementById('masterPlay');
    let myProgressbar = document.getElementById('myProgressbar');
    let volumeControl = document.getElementById('volumeControl');
    let gif = document.getElementById('gif');
    gif.style.opacity = 0;

    let songs = [
        {songName: "Let me Love You", filePath:"resources/songs/1.mp3", coverPath:"resources/covers/1.jpg"},
        {songName: "Believer", filePath:"resources/songs/2.mp3", coverPath:"resources/covers/2.jpg"},
        {songName: "Fast & Furious", filePath:"resources/songs/3.mp3", coverPath:"resources/covers/3.jpg"},
        {songName: "STAY", filePath:"resources/songs/4.mp3", coverPath:"resources/covers/4.jpg"},
        {songName: "BABY", filePath:"resources/songs/5.mp3", coverPath:"resources/covers/5.jpg"},
        {songName: "Never Say Never", filePath:"resources/songs/6.mp3", coverPath:"resources/covers/6.jpg"},
        {songName: "One Time", filePath:"resources/songs/7.mp3", coverPath:"resources/covers/7.jpg"},
        {songName: "Beauty & Beast", filePath:"resources/songs/8.mp3", coverPath:"resources/covers/8.jpg"},
        {songName: "Monster", filePath:"resources/songs/9.mp3", coverPath:"resources/covers/9.jpg"},
        {songName: "As I Am", filePath:"resources/songs/10.mp3", coverPath:"resources/covers/10.jpg"},
    ];

    const songTitleDisplay = document.querySelector('.songBar span');
    const songContainer = document.querySelector('.songContainer');
    const openPlaylistView = document.getElementById('openPlaylistView');
    const openHomeView = document.getElementById('openHomeView');
    const homeContainer = document.querySelector('.container');
    const playlistView = document.getElementById('playlistView');
    const openCreatePlaylistField = document.getElementById('openCreatePlaylistField');
    const createPlaylistBox = document.getElementById('createPlaylistBox');
    const playlistNameInput = document.getElementById('playlistNameInput');
    const createPlaylistBtn = document.getElementById('createPlaylistBtn');
    const libraryPlaylistList = document.getElementById('libraryPlaylistList');
    const activePlaylistTitle = document.getElementById('activePlaylistTitle');
    const activePlaylistCount = document.getElementById('activePlaylistCount');
    const playlistSongList = document.getElementById('playlistSongList');
    const addSongSelect = document.getElementById('addSongSelect');
    const addSongToPlaylistBtn = document.getElementById('addSongToPlaylistBtn');
    const uploadSongInput = document.getElementById('uploadSongInput');
    const playActivePlaylist = document.getElementById('playActivePlaylist');
    const sharePlaylistBtn = document.getElementById('sharePlaylistBtn');
    const shareLinkContainer = document.getElementById('shareLinkContainer');
    const shareLinkInput = document.getElementById('shareLinkInput');
    const copyShareLinkBtn = document.getElementById('copyShareLinkBtn');
    const shareNote = document.getElementById('shareNote');
    const homePlaylistSelect = document.getElementById('homePlaylistSelect');

    const STORAGE_KEY = 'dhunPlayerState';
    const SHARE_STORAGE_KEY = 'dhunSharedPlaylistStore';
    let playlists = [{ name: 'My Playlist', songs: [] }];
    let homeSelectedPlaylistIndex = 0;
    let activePlaylistIndex = 0;
    let playlistQueue = [];
    let playlistPlaying = false;
    let localTrackCounter = 0;

    function loadSavedState() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
            if (saved && Array.isArray(saved.playlists)) {
                playlists = saved.playlists;
                activePlaylistIndex = typeof saved.activePlaylistIndex === 'number' ? saved.activePlaylistIndex : 0;
                homeSelectedPlaylistIndex = typeof saved.homeSelectedPlaylistIndex === 'number'
                    ? saved.homeSelectedPlaylistIndex
                    : activePlaylistIndex;
            }
        } catch (error) {
            console.warn('Failed to load saved playlist state:', error);
        }
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                playlists,
                activePlaylistIndex,
                homeSelectedPlaylistIndex,
            }));
        } catch (error) {
            console.warn('Failed to save playlist state:', error);
        }
    }

    function saveSharedPlaylistData(payload) {
        try {
            const stored = JSON.parse(localStorage.getItem(SHARE_STORAGE_KEY) || '{}');
            const id = `share-${Date.now()}-${Math.random().toString(36).slice(2)}`;
            stored[id] = payload;
            localStorage.setItem(SHARE_STORAGE_KEY, JSON.stringify(stored));
            return id;
        } catch (error) {
            console.warn('Failed to save shared playlist payload:', error);
            return null;
        }
    }

    function getSharedPlaylistData(id) {
        try {
            const stored = JSON.parse(localStorage.getItem(SHARE_STORAGE_KEY) || '{}');
            return stored[id] || null;
        } catch (error) {
            console.warn('Failed to load shared playlist payload:', error);
            return null;
        }
    }

    function showHomeView() {
        homeContainer.classList.remove('hidden');
        playlistView.classList.add('hidden');
    }

    function showPlaylistView() {
        homeContainer.classList.add('hidden');
        playlistView.classList.remove('hidden');
        createPlaylistBox.classList.add('hidden');
        renderPlaylistPage();
    }

    function stopPlaylistPlayback() {
        playlistQueue = [];
        playlistPlaying = false;
    }

    function playPlaylistSongs(playlistIndex) {
        const playlist = playlists[playlistIndex];
        if (!playlist || !playlist.songs.length) return;

        const firstEntry = playlist.songs[0];
        const firstIndex = getSongIndexByName(getTrackEntryName(firstEntry));
        playlistQueue = playlist.songs.slice(1);
        playlistPlaying = true;

        playPlaylistEntry(firstEntry, firstIndex);
    }

    function renderPlaylistPage() {
        if (!libraryPlaylistList || !activePlaylistTitle || !activePlaylistCount || !playlistSongList || !addSongSelect) return;

        if (playlists.length === 0) {
            playlists.push({ name: 'My Playlist', songs: [] });
        }

        const activePlaylist = playlists[activePlaylistIndex] || playlists[0];
        activePlaylistIndex = playlists.indexOf(activePlaylist);

        activePlaylistTitle.textContent = activePlaylist.name;
        activePlaylistCount.textContent = `${activePlaylist.songs.length} item${activePlaylist.songs.length === 1 ? '' : 's'}`;

        libraryPlaylistList.innerHTML = playlists.map((playlist, index) => `
            <button class="libraryPlaylistItem ${index === activePlaylistIndex ? 'active' : ''}" data-playlist-index="${index}">
                ${playlist.name}
                <span class="libraryPlaylistActions">
                    <button class="playlistDeleteBtn" data-delete-playlist="${index}" title="Delete playlist">×</button>
                </span>
            </button>
        `).join('');

        const availableSongs = songs.filter(song => !activePlaylist.songs.includes(song.songName));
        addSongSelect.innerHTML = availableSongs.length
            ? availableSongs.map(song => `<option value="${song.songName}">${song.songName}</option>`).join('')
            : '<option value="">No songs available</option>';

        renderHomePlaylistOptions();

        playlistSongList.innerHTML = activePlaylist.songs.length
            ? activePlaylist.songs.map((entry, songIndex) => `
                <div class="playlistSongItem" data-playlist-index="${activePlaylistIndex}" data-song-index="${songIndex}">
                    <div class="playlistSongInfo">
                        <span>${songIndex + 1}. ${getTrackEntryName(entry)}${typeof entry === 'object' ? ' (local)' : ''}</span>
                        <button class="playlistSongPlayBtn" data-playlist-index="${activePlaylistIndex}" data-song-index="${songIndex}" title="Play song">▶</button>
                    </div>
                    <button class="playlistSongDeleteBtn" data-playlist-index="${activePlaylistIndex}" data-song-index="${songIndex}" title="Remove song">×</button>
                </div>
            `).join('')
            : '<div class="playlistEmptyText">No songs in this playlist yet.</div>';

        document.querySelectorAll('.libraryPlaylistItem').forEach(button => {
            button.addEventListener('click', () => {
                const index = Number(button.getAttribute('data-playlist-index'));
                activePlaylistIndex = index;
                renderPlaylistPage();
            });
        });

        document.querySelectorAll('.playlistDeleteBtn').forEach(button => {
            button.addEventListener('click', (event) => {
                event.stopPropagation();
                const playlistIndex = Number(button.getAttribute('data-delete-playlist'));
                playlists.splice(playlistIndex, 1);
                if (activePlaylistIndex >= playlists.length) {
                    activePlaylistIndex = Math.max(0, playlists.length - 1);
                }
                renderPlaylistPage();
            });
        });

        document.querySelectorAll('.playlistSongPlayBtn').forEach(button => {
            button.addEventListener('click', (event) => {
                event.stopPropagation();
                const playlistIndex = Number(button.getAttribute('data-playlist-index'));
                const songIndex = Number(button.getAttribute('data-song-index'));
                const playlist = playlists[playlistIndex];
                if (!playlist || playlist.songs.length <= songIndex) return;
                const selectedEntry = playlist.songs[songIndex];
                const selectedSongIndex = getSongIndexByName(getTrackEntryName(selectedEntry));
                playlistQueue = playlist.songs.slice(songIndex + 1);
                playlistPlaying = true;
                activePlaylistIndex = playlistIndex;
                playPlaylistEntry(selectedEntry, selectedSongIndex);
            });
        });

        document.querySelectorAll('.playlistSongItem').forEach(item => {
            item.addEventListener('click', (event) => {
                if (event.target.closest('button')) return; // ignore clicks on buttons

                const playlistIndex = Number(item.dataset.playlistIndex);
                const songIndex = Number(item.dataset.songIndex);
                const playlist = playlists[playlistIndex];
                if (!playlist || playlist.songs.length <= songIndex) return;
                const selectedEntry = playlist.songs[songIndex];
                const selectedSongIndex = getSongIndexByName(getTrackEntryName(selectedEntry));
                playlistQueue = playlist.songs.slice(songIndex + 1);
                playlistPlaying = true;
                activePlaylistIndex = playlistIndex;
                playPlaylistEntry(selectedEntry, selectedSongIndex);
            });
        });

        document.querySelectorAll('.playlistSongDeleteBtn').forEach(button => {
            button.addEventListener('click', (event) => {
                event.stopPropagation();
                const playlistIndex = Number(button.getAttribute('data-playlist-index'));
                const songIndex = Number(button.getAttribute('data-song-index'));
                playlists[playlistIndex]?.songs.splice(songIndex, 1);
                renderPlaylistPage();
            });
        });
        saveState();
    }

    if (openPlaylistView) {
        openPlaylistView.addEventListener('click', () => {
            showPlaylistView();
        });
    }

    if (openHomeView) {
        openHomeView.addEventListener('click', () => {
            stopPlaylistPlayback();
            showHomeView();
        });
    }

    if (openCreatePlaylistField && createPlaylistBox) {
        openCreatePlaylistField.addEventListener('click', () => {
            createPlaylistBox.classList.toggle('hidden');
            playlistNameInput.focus();
        });
    }

    if (createPlaylistBtn && playlistNameInput) {
        createPlaylistBtn.addEventListener('click', () => {
            const name = playlistNameInput.value.trim();
            if (!name) {
                alert('Please enter a playlist name');
                return;
            }
            playlists.push({ name, songs: [] });
            playlistNameInput.value = '';
            activePlaylistIndex = playlists.length - 1;
            homeSelectedPlaylistIndex = activePlaylistIndex;
            renderPlaylistPage();
            saveState();
        });
    }

    if (addSongToPlaylistBtn) {
        addSongToPlaylistBtn.addEventListener('click', () => {
            const songName = addSongSelect.value;
            if (!songName) return;
            const playlist = playlists[activePlaylistIndex];
            if (!playlist.songs.includes(songName)) {
                playlist.songs.push(songName);
            }
            renderPlaylistPage();
            saveState();
        });
    }

    if (homePlaylistSelect) {
        homePlaylistSelect.addEventListener('change', () => {
            homeSelectedPlaylistIndex = Number(homePlaylistSelect.value) || 0;
            renderSongs();
        });
    }

    if (uploadSongInput) {
        uploadSongInput.addEventListener('change', (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                const dataUrl = reader.result;
                const playlist = playlists[activePlaylistIndex];
                const localEntry = {
                    uploaded: true,
                    id: `local-${Date.now()}-${localTrackCounter++}`,
                    name: file.name,
                    url: dataUrl,
                    dataUrl,
                };
                playlist.songs.push(localEntry);
                uploadSongInput.value = '';
                renderPlaylistPage();
                saveState();
            };
            reader.readAsDataURL(file);
        });
    }

    if (sharePlaylistBtn) {
        sharePlaylistBtn.addEventListener('click', () => {
            const playlist = playlists[activePlaylistIndex];
            if (!playlist) return;
            const shareURL = getPlaylistShareLink(playlist);
            if (shareNote) {
                shareNote.classList.remove('hidden');
            }
            shareLinkInput.value = shareURL;
            shareLinkContainer.classList.remove('hidden');
            if (navigator.clipboard) {
                navigator.clipboard.writeText(shareURL).then(() => {
                    sharePlaylistBtn.textContent = 'Copied';
                    setTimeout(() => { sharePlaylistBtn.textContent = 'Share'; }, 1800);
                }).catch(() => {
                    alert('Copy failed. Please copy the link manually from the input field.');
                });
            }
        });
    }

    if (copyShareLinkBtn) {
        copyShareLinkBtn.addEventListener('click', () => {
            const shareURL = shareLinkInput.value;
            if (!shareURL) return;
            navigator.clipboard.writeText(shareURL).then(() => {
                copyShareLinkBtn.textContent = 'Copied';
                setTimeout(() => { copyShareLinkBtn.textContent = 'Copy'; }, 1800);
            });
        });
    }

    if (volumeControl) {
        audioElement.volume = Number(volumeControl.value) / 100;
        volumeControl.addEventListener('input', () => {
            audioElement.volume = Number(volumeControl.value) / 100;
        });
    }

    if (playActivePlaylist) {
        playActivePlaylist.addEventListener('click', () => {
            playPlaylistSongs(activePlaylistIndex);
        });
    }

    loadSavedState();
    const sharedOpened = parseSharedPlaylistHash();
    renderPlaylistPage();
    renderSongs();
    if (!sharedOpened) {
        showHomeView();
    }

    function getTrackEntryName(entry) {
        return typeof entry === 'string' ? entry : entry?.name || 'Unknown track';
    }

    function getTrackEntryType(entry) {
        return typeof entry === 'string' ? 'built-in' : 'local';
    }

    function getShareTrackList(playlist) {
        return playlist.songs.map(entry => {
            if (typeof entry === 'string') {
                return { type: 'built-in', name: entry };
            }
            if (entry && entry.uploaded) {
                const data = entry.dataUrl || entry.url;
                if (typeof data === 'string') {
                    return { type: 'local', name: entry.name, data };
                }
            }
            return null;
        }).filter(Boolean);
    }

    function getPlaylistShareLink(playlist) {
        const base = window.location.href.split('#')[0];
        const payload = { name: playlist.name, songs: getShareTrackList(playlist) };
        const hasLocalUploads = payload.songs.some(item => item.type === 'local');

        if (hasLocalUploads) {
            const shareId = saveSharedPlaylistData(payload);
            return shareId ? `${base}#sharedId=${encodeURIComponent(shareId)}` : `${base}#shared=${encodeURIComponent(JSON.stringify(payload))}`;
        }

        return `${base}#shared=${encodeURIComponent(JSON.stringify(payload))}`;
    }

    function parseSharedPlaylistHash() {
        const hash = window.location.hash;
        let sharedData = null;

        if (hash.startsWith('#shared=')) {
            try {
                const json = decodeURIComponent(hash.slice(8));
                sharedData = JSON.parse(json);
            } catch (error) {
                console.warn('Invalid shared playlist link payload', error);
                return false;
            }
        } else if (hash.startsWith('#sharedId=')) {
            const sharedId = decodeURIComponent(hash.slice(10));
            sharedData = getSharedPlaylistData(sharedId);
            if (!sharedData) {
                console.warn('Shared playlist ID not found:', sharedId);
                return false;
            }
        } else {
            return false;
        }

        if (!sharedData || !sharedData.name || !Array.isArray(sharedData.songs)) return false;

        const sharedSongs = sharedData.songs.map(item => {
            if (item && item.type === 'built-in' && typeof item.name === 'string') {
                return item.name;
            }
            if (item && item.type === 'local' && typeof item.name === 'string') {
                const data = typeof item.data === 'string' ? item.data : typeof item.dataUrl === 'string' ? item.dataUrl : null;
                if (typeof data === 'string') {
                    return {
                        uploaded: true,
                        id: `shared-${Date.now()}-${Math.random().toString(36).slice(2)}`,
                        name: item.name,
                        url: data,
                        dataUrl: data,
                    };
                }
            }
            return null;
        }).filter(Boolean);

        if (!sharedSongs.length) return false;

        playlists.push({ name: `${sharedData.name} (Shared)`, songs: sharedSongs });
        activePlaylistIndex = playlists.length - 1;
        homeSelectedPlaylistIndex = activePlaylistIndex;
        showPlaylistView();
        saveState();
        return true;
    }

    function renderHomePlaylistOptions() {
        if (!homePlaylistSelect) return;
        homePlaylistSelect.innerHTML = playlists.map((playlist, index) => `
            <option value="${index}">${playlist.name}</option>
        `).join('');
        if (homeSelectedPlaylistIndex >= playlists.length) {
            homeSelectedPlaylistIndex = 0;
        }
        homePlaylistSelect.value = homeSelectedPlaylistIndex;
    }

    function renderSongs() {
        songContainer.innerHTML = '';
        const selectedPlaylist = playlists[homeSelectedPlaylistIndex] || playlists[0];

        songs.forEach((song, index) => {
            const songItem = document.createElement('div');
            songItem.className = 'songItems';
            const inSelectedPlaylist = selectedPlaylist && selectedPlaylist.songs.includes(song.songName);
            const buttonLabel = inSelectedPlaylist ? '−' : '+';
            const buttonTitle = inSelectedPlaylist ? 'Remove from playlist' : 'Add to selected playlist';

            songItem.innerHTML = `
                <img src="${song.coverPath}" alt="${song.songName}">
                <span>${song.songName}</span>
                <div class="songActions">
                    <button class="songPlaylistBtn" data-index="${index}" title="${buttonTitle}">${buttonLabel}</button>
                    <i class="fas fa-play"></i>
                </div>
            `;

            songItem.addEventListener('click', () => {
                loadSong(index);
                stopPlaylistPlayback();
                audioElement.play();
                masterPlay.classList.replace('fa-play-circle', 'fa-pause-circle');
                gif.style.opacity = 1;
            });

            const playBtn = songItem.querySelector('i');
            playBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                loadSong(index);
                stopPlaylistPlayback();
                audioElement.play();
                masterPlay.classList.replace('fa-play-circle', 'fa-pause-circle');
                gif.style.opacity = 1;
            });

            const playlistBtn = songItem.querySelector('.songPlaylistBtn');
            playlistBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (selectedPlaylist.songs.includes(song.songName)) {
                    selectedPlaylist.songs = selectedPlaylist.songs.filter(name => name !== song.songName);
                } else {
                    selectedPlaylist.songs.push(song.songName);
                }
                renderSongs();
                renderPlaylistPage();
            });

            songContainer.appendChild(songItem);
        });
    }

    function loadSong(index) {
        if (index < 0) index = songs.length - 1;
        if (index >= songs.length) index = 0;

        SongIndex = index;
        audioElement.src = songs[index].filePath;
        songTitleDisplay.textContent = songs[index].songName;
    }

    function getSongIndexByName(name) {
        const normalized = String(name || '').trim().toLowerCase();
        return songs.findIndex(song => String(song.songName).trim().toLowerCase() === normalized);
    }

    function playPlaylistEntry(entry, builtInIndex) {
        if (typeof entry === 'string') {
            if (builtInIndex >= 0) {
                loadSong(builtInIndex);
            } else {
                console.warn('Built-in playlist song not found in library:', entry);
                playlistPlaying = false;
                playlistQueue = [];
                return;
            }
        } else if (entry && entry.uploaded && entry.url) {
            SongIndex = -1;
            audioElement.src = entry.url;
            songTitleDisplay.textContent = entry.name;
        } else {
            if (builtInIndex >= 0) {
                loadSong(builtInIndex);
            } else {
                console.warn('Playlist song entry could not be played:', entry);
                playlistPlaying = false;
                playlistQueue = [];
                return;
            }
        }
        audioElement.play();
        masterPlay.classList.replace('fa-play-circle', 'fa-pause-circle');
        gif.style.opacity = 1;
    }

    function playNextFromPlaylistQueue() {
        while (playlistQueue.length) {
            const nextEntry = playlistQueue.shift();
            const builtInIndex = getSongIndexByName(getTrackEntryName(nextEntry));
            if (typeof nextEntry === 'string' || (nextEntry && nextEntry.uploaded && nextEntry.url)) {
                playPlaylistEntry(nextEntry, builtInIndex);
                return;
            }
        }
        playlistPlaying = false;
        masterPlay.classList.replace('fa-pause-circle', 'fa-play-circle');
        gif.style.opacity = 0;
    }

    masterPlay.addEventListener('click', () => {
        if (audioElement.paused) {
            audioElement.play();
            masterPlay.classList.replace('fa-play-circle', 'fa-pause-circle');
            gif.style.opacity = 1;
        } else {
            audioElement.pause();
            masterPlay.classList.replace('fa-pause-circle', 'fa-play-circle');
            gif.style.opacity = 0;
        }
    });

    renderSongs();
    showHomeView();

    document.getElementById('forward').addEventListener('click', () => {
        stopPlaylistPlayback();
        loadSong(SongIndex + 1);
        audioElement.play();
    });

    document.getElementById('backward').addEventListener('click', () => {
        loadSong(SongIndex - 1);
        audioElement.play();
    });

    function formatTime(seconds) {
        if (!seconds || Number.isNaN(seconds) || seconds === Infinity) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    }

    audioElement.addEventListener('loadedmetadata', () => {
        const durationTimeText = document.getElementById('durationTime');
        if (durationTimeText) durationTimeText.textContent = formatTime(audioElement.duration);
    });

    audioElement.addEventListener('timeupdate', () => {
        const progress = (audioElement.currentTime / audioElement.duration) * 100;
        myProgressbar.value = progress || 0;
        const currentTimeText = document.getElementById('currentTime');
        if (currentTimeText) currentTimeText.textContent = formatTime(audioElement.currentTime);
    });

    myProgressbar.addEventListener('input', () => {
        audioElement.currentTime = (myProgressbar.value * audioElement.duration) / 100;
    });

    audioElement.addEventListener('ended', () => {
        if (playlistPlaying && playlistQueue.length) {
            playNextFromPlaylistQueue();
        } else {
            playlistPlaying = false;
            playlistQueue = [];
            masterPlay.classList.replace('fa-pause-circle', 'fa-play-circle');
            gif.style.opacity = 0;
        }
    });

});
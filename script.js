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
    let gif = document.getElementById('gif');
    gif.style.opacity = 0;

    let songs = [
        {songName: "Let me Love You", filePath:"resources/songs/1.mp3"},
        {songName: "Believer", filePath:"resources/songs/2.mp3"},
        {songName: "Fast & Furious", filePath:"resources/songs/3.mp3"},
        {songName: "STAY", filePath:"resources/songs/4.mp3"},
        {songName: "BABY", filePath:"resources/songs/5.mp3"},
        {songName: "Never Say Never", filePath:"resources/songs/6.mp3"},
        {songName: "One Time", filePath:"resources/songs/7.mp3"},
        {songName: "Beauty & Beast", filePath:"resources/songs/8.mp3"},
        {songName: "Monster", filePath:"resources/songs/9.mp3"},
        {songName: "As I Am", filePath:"resources/songs/10.mp3"},
    ];

    const songTitleDisplay = document.querySelector('.songBar span');

    function loadSong(index) {
        if (index < 0) index = songs.length - 1;
        if (index >= songs.length) index = 0;

        SongIndex = index;
        audioElement.src = songs[index].filePath;
        songTitleDisplay.textContent = songs[index].songName;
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

    Array.from(document.getElementsByClassName('songItems')).forEach((el, index) => {
        el.addEventListener('click', () => {
            loadSong(index);
            audioElement.play();
            masterPlay.classList.replace('fa-play-circle', 'fa-pause-circle');
            gif.style.opacity = 1;
        });
        
        // Play button icon click
        const playBtn = el.querySelector('i');
        playBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            loadSong(index);
            audioElement.play();
            masterPlay.classList.replace('fa-play-circle', 'fa-pause-circle');
            gif.style.opacity = 1;
        });
    });

    document.getElementById('forward').addEventListener('click', () => {
        loadSong(SongIndex + 1);
        audioElement.play();
    });

    document.getElementById('backward').addEventListener('click', () => {
        loadSong(SongIndex - 1);
        audioElement.play();
    });

    audioElement.addEventListener('timeupdate', () => {
        const progress = (audioElement.currentTime / audioElement.duration) * 100;
        myProgressbar.value = progress || 0;
    });

    myProgressbar.addEventListener('change', () => {
        audioElement.currentTime = (myProgressbar.value * audioElement.duration) / 100;
    });

    audioElement.addEventListener('ended', () => {
        loadSong(SongIndex + 1);
        audioElement.play();
    });

});
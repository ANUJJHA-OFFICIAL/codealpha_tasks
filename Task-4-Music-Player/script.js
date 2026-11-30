const audio = document.getElementById("audio");
const fileInput = document.getElementById("fileInput");
const playlistEl = document.getElementById("playlist");
const progress = document.getElementById("progress");
const playBtn = document.getElementById("playBtn");
const tracks = [];
let currentIndex = -1;
let shuffle = false;
let repeat = false;
let objectUrls = [];

const $ = (id) => document.getElementById(id);
const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
};

$("addMusicBtn").addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", (event) => {
  addFiles([...event.target.files]);
  fileInput.value = "";
});

function addFiles(files) {
  const audioFiles = files.filter(file => file.type.startsWith("audio/"));
  audioFiles.forEach(file => {
    const url = URL.createObjectURL(file);
    objectUrls.push(url);
    tracks.push({
      title: file.name.replace(/\.[^.]+$/, ""),
      artist: "Local audio file",
      url,
      file,
      duration: 0
    });
  });
  renderPlaylist();
  if (currentIndex === -1 && tracks.length) loadTrack(0, false);
}

function renderPlaylist() {
  $("trackCount").textContent = tracks.length;
  $("playlistSub").textContent = tracks.length ? `${tracks.length} audio file${tracks.length === 1 ? "" : "s"} added` : "Your selected audio files";
  playlistEl.innerHTML = "";
  if (!tracks.length) {
    playlistEl.innerHTML = `<li class="empty-state"><span>♫</span><strong>Your playlist is empty</strong><small>Use “Add music” to select MP3, WAV, or other audio files.</small></li>`;
    return;
  }
  tracks.forEach((track, index) => {
    const li = document.createElement("li");
    li.className = `track ${index === currentIndex ? "selected" : ""}`;
    li.innerHTML = `
      <span class="track-number">${index === currentIndex && !audio.paused ? "♫" : String(index + 1).padStart(2, "0")}</span>
      <span class="track-thumb">♫</span>
      <span class="track-details"><strong></strong><small></small></span>
      <span class="track-length">${formatTime(track.duration)}</span>
      <button class="remove-track" type="button" aria-label="Remove track">×</button>`;
    li.querySelector(".track-details strong").textContent = track.title;
    li.querySelector(".track-details small").textContent = track.artist;
    li.addEventListener("click", (event) => {
      if (!event.target.closest(".remove-track")) loadTrack(index, true);
    });
    li.querySelector(".remove-track").addEventListener("click", (event) => {
      event.stopPropagation();
      removeTrack(index);
    });
    playlistEl.appendChild(li);
  });
}

function loadTrack(index, autoplay) {
  if (index < 0 || index >= tracks.length) return;
  currentIndex = index;
  const track = tracks[index];
  audio.src = track.url;
  $("songTitle").textContent = track.title;
  $("songArtist").textContent = track.artist;
  $("currentTime").textContent = "0:00";
  $("duration").textContent = "0:00";
  progress.value = 0;
  updateProgressFill();
  renderPlaylist();
  if (autoplay) playAudio();
}

function playAudio() {
  if (currentIndex === -1 && tracks.length) loadTrack(0, false);
  if (currentIndex === -1) {
    $("songTitle").textContent = "Add a song to begin";
    return;
  }
  audio.play().then(() => updatePlayButton()).catch(() => {
    $("songArtist").textContent = "Playback could not start. Try another audio file.";
  });
}
function pauseAudio() { audio.pause(); updatePlayButton(); }
function updatePlayButton() {
  playBtn.textContent = audio.paused ? "▶" : "Ⅱ";
  playBtn.setAttribute("aria-label", audio.paused ? "Play" : "Pause");
  playBtn.title = audio.paused ? "Play" : "Pause";
  renderPlaylist();
}
function nextTrack() {
  if (!tracks.length) return;
  let next = shuffle && tracks.length > 1 ? Math.floor(Math.random() * tracks.length) : (currentIndex + 1) % tracks.length;
  if (repeat && currentIndex >= 0) next = currentIndex;
  loadTrack(next, true);
}
function previousTrack() {
  if (!tracks.length) return;
  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  loadTrack((currentIndex - 1 + tracks.length) % tracks.length, true);
}
function removeTrack(index) {
  const wasCurrent = index === currentIndex;
  tracks.splice(index, 1);
  if (wasCurrent) {
    audio.pause();
    audio.removeAttribute("src");
    currentIndex = -1;
    if (tracks.length) loadTrack(Math.min(index, tracks.length - 1), false);
    else {
      $("songTitle").textContent = "No song selected";
      $("songArtist").textContent = "Add audio files to start listening";
      $("duration").textContent = "0:00";
      $("currentTime").textContent = "0:00";
    }
  } else if (index < currentIndex) currentIndex--;
  renderPlaylist();
}
function updateProgressFill() {
  const percent = Number(progress.value);
  progress.style.background = `linear-gradient(to right, var(--accent) ${percent}%, #45495a ${percent}%)`;
}

playBtn.addEventListener("click", () => audio.paused ? playAudio() : pauseAudio());
$("nextBtn").addEventListener("click", nextTrack);
$("prevBtn").addEventListener("click", previousTrack);
$("shuffleBtn").addEventListener("click", () => {
  shuffle = !shuffle;
  $("shuffleBtn").classList.toggle("active", shuffle);
});
$("repeatBtn").addEventListener("click", () => {
  repeat = !repeat;
  $("repeatBtn").classList.toggle("active", repeat);
  audio.loop = repeat;
});
$("clearBtn").addEventListener("click", () => {
  audio.pause();
  audio.removeAttribute("src");
  tracks.length = 0;
  currentIndex = -1;
  $("songTitle").textContent = "No song selected";
  $("songArtist").textContent = "Add audio files to start listening";
  $("currentTime").textContent = "0:00";
  $("duration").textContent = "0:00";
  progress.value = 0;
  updateProgressFill();
  renderPlaylist();
});
$("volume").addEventListener("input", (event) => {
  audio.volume = Number(event.target.value);
  $("volumeValue").textContent = `${Math.round(audio.volume * 100)}%`;
});
audio.volume = 0.75;
audio.addEventListener("loadedmetadata", () => {
  $("duration").textContent = formatTime(audio.duration);
  if (currentIndex >= 0) {
    tracks[currentIndex].duration = audio.duration;
    renderPlaylist();
  }
});
audio.addEventListener("timeupdate", () => {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
  progress.value = (audio.currentTime / audio.duration) * 100;
  $("currentTime").textContent = formatTime(audio.currentTime);
  updateProgressFill();
});
progress.addEventListener("input", () => {
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = (Number(progress.value) / 100) * audio.duration;
    updateProgressFill();
  }
});
audio.addEventListener("play", updatePlayButton);
audio.addEventListener("pause", updatePlayButton);
audio.addEventListener("ended", () => {
  if (!repeat) nextTrack();
});
audio.addEventListener("error", () => {
  if (currentIndex >= 0) $("songArtist").textContent = "This file format could not be played by your browser.";
});

window.addEventListener("beforeunload", () => objectUrls.forEach(URL.revokeObjectURL));
renderPlaylist();

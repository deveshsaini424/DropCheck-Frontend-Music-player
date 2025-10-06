console.log("lets write js")

let currentSong = new Audio();
let songs;
let currFolder;

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}


async function getSongs(folder) {
    currFolder = folder;

    let a = await fetch(`http://127.0.0.1:3000/${folder}/`)
    let Response = await a.text();
    let div = document.createElement("div")
    div.innerHTML = Response;
    let as = div.getElementsByTagName("a")
    songs = []
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
      if (element.href.endsWith(".mp3")) {
    // Extract just the filename, removing any encoded path separators
    let fullPath = element.href.split("/").pop();
    // Remove any Windows path prefix if present
    let songName = fullPath.split("%5C").pop();
    if (songName && songName.endsWith(".mp3")) {
        songs.push(songName);
    }
}

        }

    

    console.log("Songs found:", songs); // Debug log


    // show all song in playlist
    let songUL = document.querySelector(".songList").getElementsByTagName("ul")[0]
    songUL.innerHTML = ""
    for (const song of songs) {
        songUL.innerHTML = songUL.innerHTML + `<li><img class="invert" src="img/music.svg" alt="">
                        <div class="info">
                            <div> ${song.replaceAll("%20", " ")}</div>
                            <div>Devesh</div>
                        </div>
                        <div class="playnow">
                            <span>Play Now</span>
                            <img class="invert" src="img/play.svg" alt="">
                        </div>  </li>`;
    }
    // attach an event listner to each song
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", elements => {
            (e.querySelector(".info").firstElementChild.innerHTML)
            playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim())

        })

    })

    return songs

}

const playMusic = (track, pause = false) => {
    // let audio = new Audio("/songs/" + track)
    currentSong.src = `/${currFolder}/` + track
    if (!pause) {
        currentSong.play()
        play.src = "img/pause.svg"
    }
    document.querySelector(".songinfo").innerHTML = decodeURI(track)
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00"
}

async function displayAlbums() {
    console.log("=== displayAlbums STARTED ===");
    
    let a = await fetch(`http://127.0.0.1:3000/songs/`)
    let Response = await a.text();
    let div = document.createElement("div")
    div.innerHTML = Response;
    let anchors = div.getElementsByTagName("a")
    let cardContainer = document.querySelector(".cardContainer")
    let array = Array.from(anchors)
    
    for (let index = 0; index < array.length; index++) {
        const e = array[index];
        
        // Skip parent directory
        if (e.textContent.trim() === ".." || e.href.includes("..")) continue;

        // Check if it's a directory (ends with /)
        if (e.href.includes("songs") && e.textContent.includes("/")) {
            // Get the folder name from the link text (it's cleaner than parsing the URL)
            let folderName = e.textContent.trim().replace(/\/$/, "");
            
            if (!folderName) continue;
            
            console.log("Attempting to load album:", folderName);
            
            try {
                let infoUrl = `http://127.0.0.1:3000/songs/${folderName}/info.json`;
                console.log("Fetching:", infoUrl);
                
                let response = await fetch(infoUrl);
                if (!response.ok) {
                    console.log(`HTTP ${response.status} for ${folderName}`);
                    continue;
                }
                
                let albumData = await response.json();
                console.log("✓ Album loaded:", folderName);
                
                cardContainer.innerHTML = cardContainer.innerHTML + `
                    <div data-folder="${folderName}" class="card">
                        <div class="play">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
                                <circle cx="16" cy="16" r="16" fill="#1fdf64" />
                                <polygon points="13,10 13,22 21,16" fill="#000000" />
                            </svg>
                        </div>
                        <img src="/songs/${folderName}/cover.jpg" alt="${albumData.title}">
                        <h2>${albumData.title}</h2>
                        <p>${albumData.description}</p>
                    </div>`
            } catch (error) {
                console.log(`✗ Failed "${folderName}":`, error.message);
            }
        }
    }
    
    console.log("Total cards created:", document.getElementsByClassName("card").length);

    // load the playlist whenever card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            let folder = item.currentTarget.dataset.folder;
            songs = await getSongs(`songs/${folder}`)
            if (songs && songs.length > 0) {
                playMusic(songs[0])
            }
        })
    })
}
async function main() {
    // get the list of all song 
    await getSongs("songs/mahadev")
    
    console.log("Total songs loaded:", songs); // Debug log
    
    // Only play if there are songs available
    if (songs && songs.length > 0) {
        console.log("Playing first song:", songs[0]); // Debug log
        playMusic(songs[0], true)
    } else {
        console.log("No songs found in the folder")
    }

    // display all the album on the page
    displayAlbums()

    // attach event listner to play next and previous 
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play()
            play.src = "img/pause.svg"
        }
        else {
            currentSong.pause()
            play.src = "img/play.svg"
        }

    })

    // listen for time update event
    currentSong.addEventListener("timeupdate", () => {
        (currentSong.currentTime, currentSong.duration);
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.
            currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    })

    // add event listner to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100
    })

    // add event listner to hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0"

    })

    // add event listner to close button

    document.querySelector(".left").addEventListener("click", () => {
        document.querySelector(".left").style.left = " -120% "

    })

    // add event listner to previous 
    previous.addEventListener("click", () => {
        console.log("previous clicked")
            (currentSong)
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        if ((index - 1) >= 0) {
            playMusic(songs[index - 1])
        }
    })

    // add event listner to next
    next.addEventListener("click", () => {
        console.log("next clicked")

        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1])
        }
    })

    // add event to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        console.log("Seeting volume to", e.target.value, "/100")
        currentSong.volume = parseInt(e.target.value) / 100
        if(currentSong.volume >0){
            document.querySelector(".volume>img").src = document.querySelector(".volume>img").src.replace("img/mute.svg", "img/volume.svg")
        }

    })

      // attach event listner to mute
      document.querySelector(".volume>img").addEventListener("click", e=> {
        if (e.target.src.includes("img/volume.svg" )) {
            e.target.src = e.target.src.replace("img/volume.svg", "img/mute.svg")
            currentSong.volume = 0;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
         
        }
        else {
            e.target.src = e.target.src.replace("img/mute.svg", "img/volume.svg")
             currentSong.volume = .10;
             document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
        }

    })


}
main()
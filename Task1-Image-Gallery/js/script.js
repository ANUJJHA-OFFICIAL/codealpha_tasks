// ---------- 1. Gallery data ----------
// Each object stores the information needed to create one gallery card.
const images = [
  { title: "Quiet Mountain Morning", category: "nature", src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85", alt: "Mountain peaks beneath a clear sky" },
  { title: "Lines of the City", category: "architecture", src: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1000&q=85", alt: "Modern white architectural building" },
  { title: "A Moment in the Sun", category: "people", src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85", alt: "Portrait of a woman in natural light" },
  { title: "Coastal Escape", category: "travel", src: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1000&q=85", alt: "Blue ocean waves along the coast" },
  { title: "Forest Light", category: "nature", src: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1000&q=85", alt: "Sunlight passing through a green forest" },
  { title: "Concrete Geometry", category: "architecture", src: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1000&q=85", alt: "Geometric modern building facade" },
  { title: "Everyday Stories", category: "people", src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1000&q=85", alt: "Portrait of a man outdoors" },
  { title: "Streets to Remember", category: "travel", src: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1000&q=85", alt: "Beautiful city street at dusk" },
  { title: "Desert Silence", category: "nature", src: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1000&q=85", alt: "Sand dunes in a quiet desert" },
  { title: "Urban Perspective", category: "architecture", src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85", alt: "Tall glass skyscrapers viewed from below" },
  { title: "On the Way", category: "people", src: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1000&q=85", alt: "Portrait of a person outdoors" },
  { title: "A Different Horizon", category: "travel", src: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1000&q=85", alt: "Lake and mountains under a cloudy sky" }
];

// ---------- 2. Select HTML elements ----------
const galleryGrid = document.getElementById("galleryGrid");
const filterButtons = document.querySelectorAll(".filter-btn");
const photoCount = document.getElementById("photoCount");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxCategory = document.getElementById("lightboxCategory");
const lightboxPosition = document.getElementById("lightboxPosition");
const closeButton = document.getElementById("closeLightbox");
const previousButton = document.getElementById("prevImage");
const nextButton = document.getElementById("nextImage");

let visibleImages = [...images];
let currentIndex = 0;
let lastFocusedElement = null;

// ---------- 3. Create and display gallery cards ----------
function displayImages(imageList) {
  galleryGrid.innerHTML = "";

  imageList.forEach((image, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "gallery-card";
    card.setAttribute("aria-label", `Open ${image.title}`);

    card.innerHTML = `
      <div class="gallery-image-wrap">
        <img src="${image.src}" alt="${image.alt}" loading="lazy">
        <span class="card-open" aria-hidden="true">↗</span>
      </div>
      <div class="card-meta">
        <p class="card-title">${image.title}</p>
        <p class="card-category">${image.category}</p>
      </div>
    `;

    // Clicking a card opens that image in the lightbox.
    card.addEventListener("click", () => openLightbox(index));
    galleryGrid.appendChild(card);
  });

  photoCount.textContent = `${imageList.length} ${imageList.length === 1 ? "photograph" : "photographs"}`;
}

// ---------- 4. Filter images by category ----------
function filterImages(category) {
  if (category === "all") {
    visibleImages = [...images];
  } else {
    visibleImages = images.filter(image => image.category === category);
  }

  displayImages(visibleImages);
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    // Remove the active state from every filter button.
    filterButtons.forEach(item => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });

    // Activate the button that the user selected.
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");

    // Read the category from the button's data-filter attribute.
    filterImages(button.dataset.filter);
  });
});

// ---------- 5. Open the lightbox ----------
function openLightbox(index) {
  currentIndex = index;
  lastFocusedElement = document.activeElement;
  updateLightbox();

  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  closeButton.focus();
}

// Update the lightbox using the current image index.
function updateLightbox() {
  const image = visibleImages[currentIndex];

  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt;
  lightboxTitle.textContent = image.title;
  lightboxCategory.textContent = image.category;
  lightboxPosition.textContent = `${currentIndex + 1} / ${visibleImages.length}`;
}

// ---------- 6. Next and previous navigation ----------
function showNextImage() {
  // Modulo (%) returns to the first image after the last image.
  currentIndex = (currentIndex + 1) % visibleImages.length;
  updateLightbox();
}

function showPreviousImage() {
  // Add the image count before modulo to avoid a negative index.
  currentIndex = (currentIndex - 1 + visibleImages.length) % visibleImages.length;
  updateLightbox();
}

nextButton.addEventListener("click", showNextImage);
previousButton.addEventListener("click", showPreviousImage);

// ---------- 7. Close the lightbox ----------
function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");

  // Return keyboard focus to the card that opened the lightbox.
  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

closeButton.addEventListener("click", closeLightbox);

// Close only when the dark background itself is clicked.
lightbox.addEventListener("click", event => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

// ---------- 8. Keyboard controls ----------
document.addEventListener("keydown", event => {
  if (!lightbox.classList.contains("open")) return;

  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowRight") showNextImage();
  if (event.key === "ArrowLeft") showPreviousImage();
});

// ---------- 9. Set the footer year and start the gallery ----------
document.getElementById("year").textContent = new Date().getFullYear();
displayImages(visibleImages);

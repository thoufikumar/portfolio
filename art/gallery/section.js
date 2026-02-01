/* Art Gallery Section JS */
import { openModal } from '../../main.js';

const artworks = [
    'assets/art_assets/1.jpeg',
    'assets/art_assets/2.jpeg',
    'assets/art_assets/3.jpeg',
    'assets/art_assets/4.jpeg',
    'assets/art_assets/5.jpeg',
    'assets/art_assets/6.jpeg',
    'assets/art_assets/7.jpeg',
    'assets/art_assets/8.jpeg'
];

export function init() {
    document.querySelectorAll('.gallery-item').forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.dataset.index);
            showLightbox(index);
        });
    });
}

function showLightbox(currentIndex) {
    const content = `
        <div class="lightbox-modal">
            <img src="${artworks[currentIndex]}" alt="Artwork" class="lightbox-image">
            <div class="lightbox-nav">
                <button class="lightbox-prev" data-index="${currentIndex}">← Previous</button>
                <span class="lightbox-counter">${currentIndex + 1} / ${artworks.length}</span>
                <button class="lightbox-next" data-index="${currentIndex}">Next →</button>
            </div>
        </div>
    `;

    openModal(content);

    // Add navigation handlers after modal opens
    setTimeout(() => {
        const prevBtn = document.querySelector('.lightbox-prev');
        const nextBtn = document.querySelector('.lightbox-next');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                const newIndex = (currentIndex - 1 + artworks.length) % artworks.length;
                updateLightbox(newIndex);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                const newIndex = (currentIndex + 1) % artworks.length;
                updateLightbox(newIndex);
            });
        }
    }, 100);
}

function updateLightbox(index) {
    const img = document.querySelector('.lightbox-image');
    const counter = document.querySelector('.lightbox-counter');

    if (img) {
        img.src = artworks[index];
    }

    if (counter) {
        counter.textContent = `${index + 1} / ${artworks.length}`;
    }

    // Update button data
    const prevBtn = document.querySelector('.lightbox-prev');
    const nextBtn = document.querySelector('.lightbox-next');

    if (prevBtn && nextBtn) {
        prevBtn.replaceWith(prevBtn.cloneNode(true));
        nextBtn.replaceWith(nextBtn.cloneNode(true));

        document.querySelector('.lightbox-prev').addEventListener('click', () => {
            updateLightbox((index - 1 + artworks.length) % artworks.length);
        });

        document.querySelector('.lightbox-next').addEventListener('click', () => {
            updateLightbox((index + 1) % artworks.length);
        });
    }
}

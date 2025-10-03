// js/main.js

// --- Global Constants and Initial State ---
const MOVIES_PER_PAGE = 16;
let currentPage = 1;
let currentMovieData = []; 

// --- Utility Functions (Local) ---
function getUniqueGenres() {
    if (typeof MOVIE_DATA === 'undefined') return [];
    const genres = MOVIE_DATA.flatMap(movie => movie.genre);
    return ["All", ...new Set(genres)].sort();
}

/**
 * Filters and sorts the data based on current control values.
 * @param {boolean} isWatchlistMode - True if showing only watchlist movies.
 */
function processData(isWatchlistMode = false) {
    let data = [...MOVIE_DATA]; 

    if (isWatchlistMode) {
        // Filter by current watchlist IDs (function imported from watchlist.js)
        data = data.filter(movie => window.isMovieInWatchlist(movie.id));
    } else {
        // 1. Filtering by Genre
        const selectedGenre = document.getElementById('genre-filter')?.value || 'All';
        if (selectedGenre !== 'All') {
            data = data.filter(movie => movie.genre.includes(selectedGenre));
        }
    }

    // 2. Sorting
    const sortBy = document.getElementById('sort-by')?.value || 'rating-desc';

    data.sort((a, b) => {
        if (sortBy === 'rating-desc') return b.rating - a.rating;
        if (sortBy === 'rating-asc') return a.rating - b.rating;
        if (sortBy === 'year-desc') return b.year - a.year;
        if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
        return 0;
    });

    return data;
}

// --- Rendering Functions ---

/**
 * Renders the movie cards for the current page (16 movies).
 */
function renderMovies(movies) {
    const grid = document.getElementById('movie-grid');
    if (!grid) return;

    grid.innerHTML = ''; 

    const startIndex = (currentPage - 1) * MOVIES_PER_PAGE;
    const endIndex = startIndex + MOVIES_PER_PAGE;
    const paginatedMovies = movies.slice(startIndex, endIndex);

    if (paginatedMovies.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: #94a3b8; font-size: 1.2rem; padding: 2rem 0;">No movies found.</p>';
        return;
    }

    paginatedMovies.forEach(movie => {
        const isAdded = window.isMovieInWatchlist(movie.id); // Check watchlist state
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.dataset.id = movie.id;

        card.innerHTML = `
            <img src="${movie.posterUrl}" alt="${movie.title} Poster" loading="lazy">
            <div class="card-info">
                <h3>${movie.title}</h3>
                <div class="card-actions">
                    <div class="rating">
                        <i class="fas fa-star"></i>
                        <span>${movie.rating}</span>
                    </div>
                    <div>
                        <button class="watchlist-btn ${isAdded ? 'added' : ''}" data-id="${movie.id}">
                            <i class="${isAdded ? 'fas' : 'far'} fa-heart"></i>
                        </button>
                        <button class="info-btn" data-id="${movie.id}">
                            <i class="fas fa-info-circle"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

/**
 * Renders the frontend pagination controls.
 */
function renderPagination(movies) {
    const controls = document.getElementById('pagination-controls');
    if (!controls) return;

    controls.innerHTML = '';
    const totalPages = Math.ceil(movies.length / MOVIES_PER_PAGE);

    if (totalPages <= 1) return;

    // Previous Button
    const prevBtn = document.createElement('button');
    prevBtn.textContent = 'Prev';
    prevBtn.disabled = currentPage === 1;
    prevBtn.onclick = () => { if (currentPage > 1) { currentPage--; initApp(); } };
    controls.appendChild(prevBtn);

    // Page Number Buttons (showing a max of 5 buttons for cleaner UI)
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.textContent = i;
        pageBtn.className = currentPage === i ? 'active' : '';
        pageBtn.onclick = () => { currentPage = i; initApp(); };
        controls.appendChild(pageBtn);
    }
    
    // Next Button
    const nextBtn = document.createElement('button');
    nextBtn.textContent = 'Next';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.onclick = () => { if (currentPage < totalPages) { currentPage++; initApp(); } };
    controls.appendChild(nextBtn);
}

/**
 * Populates and shows the modal with movie details.
 */
function showMovieModal(movieId) {
    const movie = MOVIE_DATA.find(m => m.id === parseInt(movieId));
    if (!movie) return;

    document.getElementById('modal-title').textContent = movie.title;
    document.getElementById('modal-rating').textContent = movie.rating;
    document.getElementById('modal-year').textContent = movie.year;
    document.getElementById('modal-runtime').textContent = movie.runtime;
    document.getElementById('modal-description-text').textContent = movie.description;
    document.getElementById('modal-poster').src = movie.posterUrl;

    const genreContainer = document.getElementById('modal-genres');
    genreContainer.innerHTML = movie.genre.map(g => `<span>${g}</span>`).join('');

    document.getElementById('movie-modal').style.display = 'flex';
}

/**
 * Hides the modal.
 */
function hideMovieModal() {
    document.getElementById('movie-modal').style.display = 'none';
}

// --- Main Initialization ---

/**
 * Main function to initialize and refresh the movie display.
 */
function initApp() {
    const watchlistBtn = document.getElementById('watchlist-toggle-btn');
    const isWatchlistMode = watchlistBtn?.classList.contains('active');
    const controlsContainer = document.querySelector('.controls');

    // 1. Process Data (Filter, Sort, Watchlist Mode)
    currentMovieData = processData(isWatchlistMode);

    // Ensure current page is valid after filtering/sorting
    const totalPages = Math.ceil(currentMovieData.length / MOVIES_PER_PAGE);
    if (currentPage > totalPages && totalPages > 0) {
        currentPage = totalPages;
    } else if (totalPages === 0) {
        currentPage = 1;
    }

    // 2. Render UI
    renderMovies(currentMovieData);
    renderPagination(currentMovieData);
    
    // Toggle controls display
    if (controlsContainer) {
        controlsContainer.style.display = isWatchlistMode ? 'none' : 'flex';
    }
}

/**
 * Initializes all event listeners and UI setup for the main page.
 */
function initMainPage() {
    window.checkAuthStatus(); // Auth check from auth.js

    // Populate Genre Filter
    const genreFilter = document.getElementById('genre-filter');
    getUniqueGenres().forEach(genre => {
        const option = document.createElement('option');
        option.value = genre;
        option.textContent = genre;
        genreFilter.appendChild(option);
    });

    // Event Listeners for Controls
    document.getElementById('genre-filter').addEventListener('change', () => { currentPage = 1; initApp(); });
    document.getElementById('sort-by').addEventListener('change', () => { currentPage = 1; initApp(); });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('loggedIn');
        window.location.href = 'login.html';
    });

    // Watchlist Toggle
    document.getElementById('watchlist-toggle-btn').addEventListener('click', (e) => {
        const button = e.currentTarget;
        const isWatchlist = !button.classList.contains('active'); // Will activate if not active

        if (isWatchlist) {
            button.innerHTML = '<i class="fas fa-arrow-left"></i> Back to All';
        } else {
            button.innerHTML = '<i class="fas fa-heart"></i> Watchlist';
        }
        button.classList.toggle('active');
        
        currentPage = 1;
        initApp();
    });

    // Delegated listener for dynamically created elements (Watchlist/Info)
    document.getElementById('movie-grid').addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;

        const movieId = btn.dataset.id;

        if (btn.classList.contains('watchlist-btn')) {
            const added = window.toggleWatchlist(movieId); // Function from watchlist.js
            
            // Update button visual
            btn.innerHTML = added ? '<i class="fas fa-heart"></i>' : '<i class="far fa-heart"></i>';
            btn.classList.toggle('added', added);
            
            // If in watchlist mode, refresh the grid to remove the item instantly
            if (document.getElementById('watchlist-toggle-btn').classList.contains('active')) {
                 initApp();
            }

        } else if (btn.classList.contains('info-btn')) {
            showMovieModal(movieId);
        }
    });

    // Modal Close Listeners
    document.querySelector('.modal-close').addEventListener('click', hideMovieModal);
    document.getElementById('movie-modal').addEventListener('click', (e) => {
        if (e.target.id === 'movie-modal') {
            hideMovieModal();
        }
    });

    // Initial render
    initApp();
}


// --- Execution ---
document.addEventListener('DOMContentLoaded', () => {
    // Only run main page logic if the element exists
    if (document.getElementById('movie-grid')) {
        initMainPage();
    }
});
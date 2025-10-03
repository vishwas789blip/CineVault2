// js/watchlist.js

let currentWatchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

/**
 * Manages the client-side watchlist using localStorage.
 * @param {number} movieId - The ID of the movie to toggle.
 * @returns {boolean} True if added, false if removed.
 */
function toggleWatchlist(movieId) {
    const id = parseInt(movieId);
    const index = currentWatchlist.indexOf(id);

    if (index === -1) {
        // Add to watchlist
        currentWatchlist.push(id);
        localStorage.setItem('watchlist', JSON.stringify(currentWatchlist));
        return true;
    } else {
        // Remove from watchlist
        currentWatchlist.splice(index, 1);
        localStorage.setItem('watchlist', JSON.stringify(currentWatchlist));
        return false;
    }
}

/**
 * Checks if a movie is currently in the watchlist.
 */
function isMovieInWatchlist(movieId) {
    return currentWatchlist.includes(parseInt(movieId));
}

// Expose functions globally for main.js to access
window.toggleWatchlist = toggleWatchlist;
window.isMovieInWatchlist = isMovieInWatchlist;
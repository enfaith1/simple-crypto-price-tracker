// --- JAVASCRIPT SECTION ---

// Global variables to hold our data and state
let allCoinsData = [];
let currentSearchTerm = '';
let currentSort = {
    key: 'market_cap',
    order: 'desc'
};

document.addEventListener('DOMContentLoaded', () => {
    fetchTop100Crypto();
    setupSortControls();
    setupSearchBar();
});

// Fetches data from the API and initiates the first render
async function fetchTop100Crypto() {
    const apiUrl = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false';
    const listContainer = document.getElementById('crypto-list');
    const loadingState = document.getElementById('loading-state');

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`API request failed with status: ${response.status}`);
        }

        allCoinsData = await response.json();

        if (loadingState) loadingState.style.display = 'none';

        // Render the data for the first time
        render();

    } catch (error) {
        console.error("Failed to fetch crypto data:", error);
        listContainer.innerHTML = `<p class="p-8 text-red-500 text-center">Could not load crypto data. Please try again later.</p>`;
    }
}

// Sets up the event listener for the search bar
function setupSearchBar() {
    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('input', (event) => {
        currentSearchTerm = event.target.value.toLowerCase().trim();
        render(); // Re-render the list on every keystroke
    });
}

// Sets up click event listeners for all sortable header columns
function setupSortControls() {
    const sortHeaders = document.querySelectorAll('.sortable-header');
    sortHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const sortKey = header.dataset.sort;

            if (currentSort.key === sortKey) {
                currentSort.order = currentSort.order === 'asc' ? 'desc' : 'asc';
            } else {
                currentSort.key = sortKey;
                currentSort.order = (sortKey === 'name') ? 'asc' : 'desc';
            }

            render(); // Re-render the list with new sorting
        });
    });
}

// Main function to filter, sort, and render the coin list
function render() {
    // 1. Filter the data based on the search term
    let filteredCoins = allCoinsData.filter(coin =>
        coin.name.toLowerCase().includes(currentSearchTerm) ||
        coin.symbol.toLowerCase().includes(currentSearchTerm)
    );

    // 2. Sort the filtered data
    filteredCoins.sort((a, b) => {
        const key = currentSort.key;
        let valA = a[key];
        let valB = b[key];

        if (typeof valA === 'string') {
            valA = valA.toLowerCase();
            valB = valB.toLowerCase();
        }

        if (valA < valB) return currentSort.order === 'asc' ? -1 : 1;
        if (valA > valB) return currentSort.order === 'asc' ? 1 : -1;
        return 0;
    });

    // 3. Render the final list to the DOM and update UI
    renderCoinList(filteredCoins);
    updateHeaderUI();
}

// Updates the visual state of the header arrows
function updateHeaderUI() {
    const sortHeaders = document.querySelectorAll('.sortable-header');
    sortHeaders.forEach(header => {
        header.classList.remove('active', 'asc', 'desc');
        if (header.dataset.sort === currentSort.key) {
            header.classList.add('active', currentSort.order);
        }
    });
}

// Renders a list of coins to the DOM
function renderCoinList(coins) {
    const listContainer = document.getElementById('crypto-list');
    listContainer.innerHTML = ''; // Clear the list first

    if (coins.length === 0) {
        listContainer.innerHTML = `<p class="p-8 text-center text-gray-500">No cryptocurrencies found.</p>`;
        return;
    }

    coins.forEach(coin => {
        const rowHtml = createCryptoRow(coin);
        listContainer.innerHTML += rowHtml;
    });
}

// Creates the HTML string for a single coin row
function createCryptoRow(coin) {
    const price = coin.current_price;
    const change = coin.price_change_percentage_24h;
    const marketCap = coin.market_cap;

    const changeColor = change >= 0 ? 'text-green-500' : 'text-red-500';
    const changeSign = change >= 0 ? '+' : '';

    return `
        <div class="crypto-row">
            <div class="w-1/3 md:w-1/4 flex items-center">
                <img src="${coin.image}" alt="${coin.name} logo" class="w-8 h-8 mr-4 rounded-full">
                <div>
                    <p class="font-bold text-gray-900">${coin.name}</p>
                    <p class="text-sm text-gray-500 uppercase">${coin.symbol}</p>
                </div>
            </div>
            <div class="w-1/3 md:w-1/4 text-right font-semibold">
                $${price.toLocaleString()}
            </div>
            <div class="w-1/3 md:w-1/4 text-right font-semibold ${changeColor}">
                ${changeSign}${change.toFixed(2)}%
            </div>
            <div class="hidden md:block md:w-1/4 text-right font-semibold text-gray-600">
                $${marketCap.toLocaleString()}
            </div>
        </div>
    `;
}
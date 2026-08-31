function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

const productContainer = document.getElementById('product-container');

async function fetchProducts(query = '') {
    try {
        const url = query
            ? `http://localhost:8003/api/search?${query}`
            : 'http://localhost:8003/api/products';

        const response = await fetch(url, {
            method: 'GET',
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch products: ${response.statusText}`);
        }

        const data = await response.json();
        renderProducts(data.results || data);
    } catch (error) {
        console.error('Error fetching products:', error);
        productContainer.innerHTML = '<p>Failed to load products. Please check your connection or try again later.</p>';
    }
}

function renderProducts(products) {
    productContainer.innerHTML = '';
    if (!products || products.length === 0) {
        productContainer.innerHTML = '<p>No products found.</p>';
        return;
    }

    const cards = [];
    products.forEach(product => {
        cards.push(`
            <div class="product-card" onclick="window.location.href='/ProductDetail?product_id=${Number(product.product_ID)}'">
                <img src="${escapeHtml(product.Product_Image)}" alt="${escapeHtml(product.Name)}">
                <h3>${escapeHtml(product.Name)}<br><span class="price">${escapeHtml(product.price)} THB</span></h3>
                <button class="add-to-cart"><i class="bi bi-cart cart-icon"></i> Add to cart</button>
            </div>
        `);
    });
    productContainer.innerHTML = cards.join('');
}

function clearForm() {
    document.getElementById('searchForm').reset();
    fetchProducts();
}

function updateRecentSearches() {
    const recentSearchList = document.getElementById('recentSearch');
    recentSearchList.innerHTML = '';
    const recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    recentSearches.forEach(term => {
        const li = document.createElement('li');
        li.textContent = term;
        recentSearchList.appendChild(li);
    });
}

document.getElementById('searchForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const artist = document.getElementById('artist').value.trim();
    const label = document.getElementById('label').value.trim();

    const searchTerm = [name, artist, label].filter(Boolean).join(', ');
    if (searchTerm) {
        let recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
        recentSearches = [searchTerm, ...recentSearches.filter(term => term !== searchTerm)].slice(0, 5);
        localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
        updateRecentSearches();
    }

    const params = new URLSearchParams();
    if (name) params.append('name', name);
    if (artist) params.append('artist', artist);
    if (label) params.append('label', label);

    fetchProducts(params.toString());
});

window.onload = () => {
    fetchProducts();
    updateRecentSearches();
};
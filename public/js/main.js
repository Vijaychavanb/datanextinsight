// Debounce utility function to prevent excessive API calls
function debounce(fn, delay = 300) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn(...args), delay);
    };
}

// Utility function to safely schedule idle tasks
function scheduleIdleTask(callback) {
    if ('requestIdleCallback' in window) {
        requestIdleCallback(callback);
    } else {
        setTimeout(callback, 0);
    }
}

// Initialize critical navigation and search functionality
function initializeNavigation() {
    const navToggle = document.getElementById('navToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    if (navToggle && mobileMenu) {
        navToggle.addEventListener('click', function () {
            mobileMenu.classList.toggle('hidden');
            const isExpanded = !mobileMenu.classList.contains('hidden');
            navToggle.setAttribute('aria-expanded', isExpanded);
        });
        document.addEventListener('click', function (event) {
            if (mobileMenu && !mobileMenu.contains(event.target) && !navToggle.contains(event.target)) {
                mobileMenu.classList.add('hidden');
            }
        });
    }
}

// Initialize search functionality
function initializeSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    const searchForm = document.getElementById('searchForm');

    if (searchInput) {
        // Create debounced search function
        const performSearch = debounce(async function (query) {
            if (query.length < 2) {
                searchResults.classList.add('hidden');
                return;
            }

            searchResults.innerHTML = '<div class="p-4 text-center text-gray-500 text-sm">Searching...</div>';
            searchResults.classList.remove('hidden');

            try {
                const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
                const results = await response.json();

                if (results.length === 0) {
                    searchResults.innerHTML = '<div class="p-3 text-center text-gray-500 text-sm">No results found</div>';
                } else {
                    let html = '';
                    results.forEach(blog => {
                        html += `
                            <a href="/blog/${blog.slug}" class="block px-4 py-3 border-b border-gray-200 hover:bg-blue-50 transition no-underline">
                                <div class="flex items-start gap-3 overflow-hidden">
                                    ${blog.image ? `<img src="${blog.image.thumb}" alt="${blog.title}" class="w-14 h-14 rounded object-cover flex-shrink-0">` : '<div class="w-14 h-14 rounded bg-gray-200 flex-shrink-0"></div>'}
                                    <div class="flex-1 min-w-0 overflow-hidden">
                                        <h4 class="text-sm font-semibold text-gray-900 line-clamp-2 break-words">${blog.title}</h4>
                                        ${blog.category ? `<p class="text-xs text-blue-600 font-medium truncate mt-1">${blog.category}</p>` : ''}
                                    </div>
                                </div>
                            </a>
                        `;
                    });
                    searchResults.innerHTML = html;
                }

                requestAnimationFrame(() => {
                    const rect = searchResults.getBoundingClientRect();
                    if (rect.right > window.innerWidth - 10) {
                        searchResults.style.right = '0';
                        searchResults.style.left = 'auto';
                    } else {
                        searchResults.style.left = 'auto';
                        searchResults.style.right = '0';
                    }
                });
            } catch (error) {
                console.error('Search error:', error);
                searchResults.innerHTML = '<div class="p-4 text-center text-red-500 text-sm">Error loading results</div>';
            }
        }, 300);

        searchInput.addEventListener('focus', function () {
            if (this.value.length > 0) {
                searchResults.classList.remove('hidden');
            }
        });

        searchInput.addEventListener('input', function () {
            const query = this.value.trim();
            performSearch(query);
        });

        document.addEventListener('click', function (e) {
            if (!e.target.closest('.search-container')) {
                searchResults.classList.add('hidden');
            }
        });

        searchForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const query = searchInput.value.trim();
            if (query.length > 0) {
                window.location.href = `/search?q=${encodeURIComponent(query)}`;
            }
        });
    }
}

// Initialize smooth scrolling anchors
function initializeSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Initialize lazy loading for images
function initializeLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.classList.add('loaded');
                        observer.unobserve(img);
                    }
                }
            });
        });
        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// Initialize reading progress bar
function initializeProgressBar() {
    if (document.querySelector('.prose')) {
        const progressBar = document.createElement('div');
        progressBar.className = 'fixed top-0 left-0 h-1 bg-primary z-50 transition-all duration-200';
        progressBar.style.width = '0%';
        document.body.appendChild(progressBar);
        window.addEventListener('scroll', () => {
            const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (window.scrollY / windowHeight) * 100;
            progressBar.style.width = scrolled + '%';
        }, { passive: true });
    }
}

// Initialize code copy buttons
function initializeCodeBlocks() {
    document.querySelectorAll('pre code').forEach(block => {
        const button = document.createElement('button');
        button.className = 'absolute top-2 right-2 px-3 py-1 bg-primary text-white text-xs rounded hover:bg-secondary transition';
        button.textContent = 'Copy';
        const pre = block.parentElement;
        pre.style.position = 'relative';
        pre.appendChild(button);
        button.addEventListener('click', () => {
            navigator.clipboard.writeText(block.textContent).then(() => {
                button.textContent = 'Copied!';
                setTimeout(() => {
                    button.textContent = 'Copy';
                }, 2000);
            });
        });
    });
}

// Initialize view toggle (grid/list)
function initializeViewToggle() {
    const gridViewBtn = document.getElementById('gridViewBtn');
    const listViewBtn = document.getElementById('listViewBtn');
    const gridContainer = document.getElementById('gridContainer');
    const listContainer = document.getElementById('listContainer');
    if (gridViewBtn && listViewBtn && gridContainer && listContainer) {
        const setView = (view) => {
            const isGrid = view === 'grid';
            gridContainer.classList.toggle('hidden', !isGrid);
            listContainer.classList.toggle('hidden', isGrid);
            if (isGrid) {
                gridViewBtn.classList.add('active', 'bg-[#0066cc]', 'text-white', 'border-[#0066cc]');
                gridViewBtn.classList.remove('bg-white', 'text-gray-700', 'border-gray-300');
                listViewBtn.classList.remove('active', 'bg-[#0066cc]', 'text-white', 'border-[#0066cc]');
                listViewBtn.classList.add('bg-white', 'text-gray-700', 'border-gray-300', 'hover:border-[#0066cc]', 'hover:text-[#0066cc]');
            } else {
                listViewBtn.classList.add('active', 'bg-[#0066cc]', 'text-white', 'border-[#0066cc]');
                listViewBtn.classList.remove('bg-white', 'text-gray-700', 'border-gray-300', 'hover:border-[#0066cc]', 'hover:text-[#0066cc]');
                gridViewBtn.classList.remove('active', 'bg-[#0066cc]', 'text-white', 'border-[#0066cc]');
                gridViewBtn.classList.add('bg-white', 'text-gray-700', 'border-gray-300');
            }
            localStorage.setItem('blogViewPreference', view);
        };
        const savedView = localStorage.getItem('blogViewPreference') || 'grid';
        setView(savedView);
        gridViewBtn.addEventListener('click', () => setView('grid'));
        listViewBtn.addEventListener('click', () => setView('list'));
    }
}

// Initialize blog link copy button
function initializeBlogLinkCopy() {
    const copyBtn = document.getElementById('copyBlogLinkBtn');
    if (copyBtn) {
        copyBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            const article = document.querySelector('[data-blog-url]');
            const blogUrl = article?.getAttribute('data-blog-url');
            navigator.clipboard.writeText(blogUrl).then(() => {
                const originalHTML = this.innerHTML;
                const originalClass = this.className;
                this.innerHTML = '<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>';
                this.className = 'w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white transition-all hover:scale-110 shadow-md';
                setTimeout(() => {
                    this.innerHTML = originalHTML;
                    this.className = originalClass;
                }, 2000);
            }).catch((err) => {
                console.error('Copy failed:', err);
                alert('Failed to copy link');
            });
        });
    }
}

// Initialize scroll-to-top button
function initializeScrollToTop() {
    const scrollTop = document.getElementById('scrollTop');
    if (scrollTop) {
        window.addEventListener('scroll', function () {
            window.pageYOffset > 300 ? scrollTop.classList.remove('hidden') : scrollTop.classList.add('hidden');
        }, { passive: true });
        scrollTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

// Initialize critical functionality on DOMContentLoaded
document.addEventListener('DOMContentLoaded', function () {
    initializeNavigation();
    initializeSearch();
    initializeSmoothScroll();
    initializeLazyLoading();

    // Defer non-critical functionality to idle time
    scheduleIdleTask(() => {
        initializeProgressBar();
        initializeCodeBlocks();
        initializeViewToggle();
        initializeBlogLinkCopy();
        initializeScrollToTop();
    });
});
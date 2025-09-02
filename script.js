let catalogData = null;
let allCategories = [];

document.addEventListener('DOMContentLoaded', () => {
    loadCatalog();
    setupSearch();
});

function loadCatalog() {
    fetch('catalogo.json')
        .then(response => response.json())
        .then(data => {
            catalogData = data;
            allCategories = data.categorias;
            renderCategories(allCategories);
        })
        .catch(error => {
            console.error('Erro ao carregar o catálogo:', error);
            showError();
        });
}

function renderCategories(categories) {
    const categoriesContainer = document.getElementById('categories-container');
    const noResults = document.getElementById('no-results');
    
    categoriesContainer.innerHTML = '';
    
    if (categories.length === 0) {
        noResults.style.display = 'block';
        return;
    }
    
    noResults.style.display = 'none';
    
    categories.forEach((category, index) => {
        const categoryDiv = document.createElement('div');
        categoryDiv.classList.add('category');
        categoryDiv.style.animationDelay = `${index * 0.1}s`;

        const categoryTitle = document.createElement('h2');
        categoryTitle.textContent = category.nome;
        categoryDiv.appendChild(categoryTitle);

        const serviceList = document.createElement('ul');
        serviceList.classList.add('service-list');

        category.servicos.forEach(service => {
            const serviceItem = document.createElement('li');
            serviceItem.classList.add('service-item');
            serviceItem.innerHTML = `
                <span class="name">${service.nome}</span>
                <span class="price">${service.preco}</span>
            `;
            
            // Adiciona efeito de clique
            serviceItem.addEventListener('click', () => {
                serviceItem.style.transform = 'scale(0.98)';
                setTimeout(() => {
                    serviceItem.style.transform = '';
                }, 150);
            });
            
            serviceList.appendChild(serviceItem);
        });

        categoryDiv.appendChild(serviceList);
        categoriesContainer.appendChild(categoryDiv);
    });
}

function setupSearch() {
    const searchBox = document.getElementById('search-box');
    let searchTimeout;
    
    searchBox.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            performSearch(e.target.value);
        }, 300);
    });
    
    // Adiciona efeito visual no foco
    searchBox.addEventListener('focus', () => {
        searchBox.parentElement.style.transform = 'scale(1.02)';
    });
    
    searchBox.addEventListener('blur', () => {
        searchBox.parentElement.style.transform = '';
    });
}

function performSearch(query) {
    if (!catalogData || !query.trim()) {
        renderCategories(allCategories);
        return;
    }
    
    const searchTerm = query.toLowerCase().trim();
    const filteredCategories = [];
    
    allCategories.forEach(category => {
        const categoryName = category.nome.toLowerCase();
        const matchingServices = category.servicos.filter(service => 
            service.nome.toLowerCase().includes(searchTerm) ||
            categoryName.includes(searchTerm)
        );
        
        if (matchingServices.length > 0) {
            filteredCategories.push({
                ...category,
                servicos: matchingServices
            });
        }
    });
    
    renderCategories(filteredCategories);
}

function showError() {
    const categoriesContainer = document.getElementById('categories-container');
    categoriesContainer.innerHTML = `
        <div class="no-results">
            <p>Erro ao carregar o catálogo de serviços.</p>
            <p>Tente recarregar a página.</p>
        </div>
    `;
}

// Adiciona efeitos de scroll suave
document.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
        header.style.background = 'rgba(255, 255, 255, 0.15)';
    } else {
        header.style.background = 'rgba(255, 255, 255, 0.1)';
    }
});

// Adiciona animação de entrada para elementos
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observa novos elementos quando são adicionados
const observeNewElements = () => {
    document.querySelectorAll('.category').forEach(category => {
        observer.observe(category);
    });
};

// Chama a função após renderizar as categorias
const originalRenderCategories = renderCategories;
renderCategories = function(categories) {
    originalRenderCategories(categories);
    setTimeout(observeNewElements, 100);
};


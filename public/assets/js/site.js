/* Mater Prime - scripts do site (portado de assets/js/custom.js do tema, em JavaScript puro) */
document.addEventListener("DOMContentLoaded", function () {
    canalPipelad();
    bloqueioForm();
});

/* Definir canal para pipelead */
function canalPipelad() {
    if (!sessionStorage.getItem("canal")) {
        var p = {
            referrer_uri: document.referrer,
            current_uri: window.location.href,
        };
        sessionStorage.setItem("canal", JSON.stringify(p));
    }
    var objCanal = JSON.parse(sessionStorage.getItem("canal"));
    window.objCanal = objCanal;

    document.querySelectorAll(".inputReferrer").forEach(function (el) { el.setAttribute("value", objCanal.referrer_uri); });
    document.querySelectorAll(".inputCurrent").forEach(function (el) { el.setAttribute("value", objCanal.current_uri); });
}

/* Bloqueador duplo envio de form */
function bloqueioForm() {
    const formDOM = document.querySelectorAll("form");

    formDOM.forEach((item) => {
        item.addEventListener("submit", function () {
            var btnForm = this.querySelector("input[type=submit]");
            if (this.checkValidity()) {
                btnForm.setAttribute("disabled", "disabled");
            }
        });
    });
}
// Mater Prime: um unico inicializador para todos os formulários de telefone.
// Modal de WhatsApp: so baixa IntlTelInput ao abrir a etapa de formulario.
// Outros modais: baixa ao abrir modal com campo de telefone.
// Campos fora de modal: baixa ao receber foco (fallback para outros templates).
// /agendar-primeira-consulta/: CSS e JS enfileirados pelo PHP na carga inicial.
document.addEventListener('DOMContentLoaded', function () {
    const phoneSelector = 'input[type="tel"][name="celular"], input[type="tel"][name="telefone"]';
    const base = 'https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/17.0.8/';
    const config = window.MaterPrimeIntlConfig || {};
    const initialized = new WeakSet();
    const prepared = new WeakSet();
    let libraryPromise = null;
    let cssPromise = null;
    let jsPromise = null;

    function prepareInput(input) {
        if (prepared.has(input)) return;
        prepared.add(input);
        // Mantem a mesma normalizacao de digitos do custom.js original.
        input.addEventListener('input', function () {
            this.value = this.value.replace(/[^0-9]/g, '');
            if (typeof window.intlTelInputUtils !== 'undefined' && this._mpIntlInstance) {
                const country = this._mpIntlInstance.getSelectedCountryData().iso2;
                const maxLen = country === 'br' ? 11 : 15;
                if (this.value.length > maxLen) this.value = this.value.slice(0, maxLen);
            }
        });
    }

    document.querySelectorAll(phoneSelector).forEach(prepareInput);

    function loadCss() {
        if (document.querySelector('link[href*="/intl-tel-input/17.0.8/css/intlTelInput.css"]')) {
            return Promise.resolve(); // /agendar-primeira-consulta/ ja carrega pelo WordPress.
        }
        if (cssPromise) return cssPromise;
        cssPromise = new Promise(function (resolve) {
            const link = document.createElement('link');
            link.id = 'mp-intl-tel-css';
            link.rel = 'stylesheet';
            link.href = base + 'css/intlTelInput.css';
            link.onload = resolve;
            link.onerror = function () {
                console.warn('[Mater Prime] Falha ao carregar CSS de telefone; campo simples permanece disponivel.');
                resolve();
            };
            document.head.appendChild(link);
        });
        return cssPromise;
    }

    function loadJs() {
        if (typeof window.intlTelInput === 'function') return Promise.resolve();
        if (jsPromise) return jsPromise;
        jsPromise = new Promise(function (resolve, reject) {
            const script = document.createElement('script');
            script.id = 'mp-intl-tel-js';
            script.src = base + 'js/intlTelInput.min.js';
            script.async = true;
            script.onload = function () {
                if (typeof window.intlTelInput === 'function') resolve();
                else reject(new Error('IntlTelInput nao foi disponibilizado pela CDN.'));
            };
            script.onerror = function () {
                script.remove();
                reject(new Error('Nao foi possivel carregar IntlTelInput.'));
            };
            document.head.appendChild(script);
        }).catch(function (error) {
            jsPromise = null; // Permite repetir a tentativa em nova abertura.
            throw error;
        });
        return jsPromise;
    }

    function ensureLibrary() {
        if (!libraryPromise) {
            libraryPromise = Promise.all([loadCss(), loadJs()]).catch(function (error) {
                libraryPromise = null;
                throw error;
            });
        }
        return libraryPromise;
    }

    function initInput(input) {
        if (initialized.has(input) || input.closest('.iti')) return;
        prepareInput(input);
        const iti = window.intlTelInput(input, {
            initialCountry: 'br',
            preferredCountries: ['br', 'us', 'pt'],
            separateDialCode: true,
            utilsScript: base + 'js/utils.js'
        });
        input._mpIntlInstance = iti;
        initialized.add(input);
        // Acessibilidade: a biblioteca aponta aria-activedescendant para um item da lista de países que só
        // existe com a lista aberta (o PageSpeed acusa ARIA inválido). Remove enquanto a lista está fechada.
        const fixAria = function () {
            const wrap = input.closest('.iti');
            const flag = wrap && wrap.querySelector('[aria-activedescendant]');
            if (flag && !document.getElementById(flag.getAttribute('aria-activedescendant'))) flag.removeAttribute('aria-activedescendant');
        };
        fixAria();
        input.addEventListener('close:countrydropdown', fixAria);
    }

    function activateWithin(container) {
        const inputs = container.querySelectorAll(phoneSelector);
        if (!inputs.length) return;
        inputs.forEach(prepareInput);
        ensureLibrary().then(function () {
            inputs.forEach(initInput);
        }).catch(function (error) {
            console.warn('[Mater Prime] Telefone em modo simples; tente reabrir o formulario:', error.message);
        });
    }

    // Na primeira consulta, o formulario do banner fica visivel e precisa da bandeira de imediato.
    if (config.eager) activateWithin(document);

    // O modal principal tem uma etapa inicial SEM formulario. Conserva o comportamento da Home.
    document.addEventListener('click', function (event) {
        const trigger = event.target.closest('#btn-not-patient');
        if (trigger) {
            const step = document.getElementById('modal-step-form');
            if (step) activateWithin(step);
        }
    });

    // Outros modais com telefone: baixa apenas quando o modal estiver sendo exibido.
    document.addEventListener('shown.bs.modal', function (event) {
        const modal = event.target;
        if (!modal || typeof modal.querySelectorAll !== 'function') return;
        if (modal.id === 'modal_whatsapp' && !config.eager) return;
        activateWithin(modal);
    });

    // Outros templates com formulario fora de modal (ex.: calendario): inicia no foco.
    document.addEventListener('focusin', function (event) {
        const input = event.target;
        if (!input || !input.matches || !input.matches(phoneSelector)) return;
        if (!initialized.has(input)) activateWithin(input.form || input.parentElement || document);
    });
});
document.addEventListener('DOMContentLoaded', function() {
    const btnOpenMega = document.getElementById('btn-open-megamenu');
    const btnCloseMega = document.getElementById('btn-close-megamenu');
    const megaOverlay = document.getElementById('fullscreen-megamenu');
    const subcontentContainer = document.getElementById('megamenu-dynamic-subcontent');

    if (!megaOverlay) return;

    // Busca os itens Pais (L1) ignorando wrappers extras
    const rootMenuItems = megaOverlay.querySelectorAll('.megamenu-nav-primary ul.menu > li, .megamenu-nav-primary > ul > li');

    // 1. Renderiza Netas (L3)
    const renderLevel3 = (targetL2, l3Wrapper) => {
        const siblings = targetL2.parentElement.querySelectorAll('li');
        siblings.forEach(item => item.classList.remove('active-l2'));
        targetL2.classList.add('active-l2');

        const originalL3Submenu = targetL2.querySelector('ul.sub-menu');
        if (originalL3Submenu) {
            let l3Html = '<ul class="megamenu-l3-list">';
            originalL3Submenu.querySelectorAll(':scope > li').forEach(item => {
                const link = item.querySelector('a');
                if (link) l3Html += `<li><a href="${link.getAttribute('href')}">${link.innerHTML}</a></li>`;
            });
            l3Html += '</ul>';
            l3Wrapper.innerHTML = l3Html;
        } else {
            l3Wrapper.innerHTML = '';
        }
    };

    // 2. Renderiza Filhas (L2)
    const renderLevel2 = (targetL1) => {
        rootMenuItems.forEach(item => item.classList.remove('active-tab'));
        targetL1.classList.add('active-tab');

        if (!subcontentContainer) return;

        const originalL2Submenu = targetL1.querySelector('ul.sub-menu');
        if (!originalL2Submenu) {
            subcontentContainer.innerHTML = '';
            return;
        }

        subcontentContainer.innerHTML = `
            <ul class="megamenu-l2-list"></ul>
            <div class="megamenu-l3-wrapper"></div>
        `;

        const l2List = subcontentContainer.querySelector('.megamenu-l2-list');
        const l3Wrapper = subcontentContainer.querySelector('.megamenu-l3-wrapper');

        originalL2Submenu.querySelectorAll(':scope > li').forEach(item => {
            const link = item.querySelector(':scope > a');
            const l3Submenu = item.querySelector(':scope > ul.sub-menu');
            const hasL3 = l3Submenu !== null;
            
            if (link) {
                const li = document.createElement('li');
                if (hasL3) li.classList.add('has-children');
                
                li.innerHTML = `<a href="${link.getAttribute('href')}">${link.innerHTML}</a>`;
                
                if (hasL3) {
                    li.appendChild(l3Submenu.cloneNode(true));
                }

                li.addEventListener('mouseenter', () => renderLevel3(li, l3Wrapper));
                l2List.appendChild(li);
            }
        });

        const firstWithChildren = l2List.querySelector('.has-children');
        if (firstWithChildren) {
            renderLevel3(firstWithChildren, l3Wrapper);
        }
    };

    // Abrir Menu
    const openMenu = (e) => {
        if (e) e.stopPropagation();
        megaOverlay.classList.add('active');
        const firstHasChildren = megaOverlay.querySelector('.megamenu-nav-primary li.menu-item-has-children');
        if (firstHasChildren) {
            renderLevel2(firstHasChildren);
        }
    };

    // Fechar Menu
    const closeMenu = (e) => {
        if (e) e.stopPropagation();
        megaOverlay.classList.remove('active');
    };

    if (btnOpenMega) btnOpenMega.addEventListener('click', openMenu);
    if (btnCloseMega) btnCloseMega.addEventListener('click', closeMenu);

    rootMenuItems.forEach(li => {
        li.addEventListener('mouseenter', () => renderLevel2(li));
    });

    document.addEventListener('click', (e) => {
        if (megaOverlay.classList.contains('active') && !megaOverlay.contains(e.target) && !btnOpenMega.contains(e.target)) {
            closeMenu(e);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && megaOverlay.classList.contains('active')) {
            closeMenu(e);
        }
    });
});
document.addEventListener('DOMContentLoaded', function() {
    
    // 1. Função Global do Leia Mais
    window.toggleLeiaMais = function(btn) {
        const wrapper = btn.previousElementSibling;
        wrapper.classList.toggle('expanded');
        if (wrapper.classList.contains('expanded')) {
            btn.textContent = 'Ler menos';
        } else {
            btn.textContent = 'Leia mais';
        }
    };

    // 2. Intersection Observer (Destaque do Card Central)
    const sliderTrack = document.querySelector('#depoimentos-home .js-slider-track');
    const depoimentoItems = document.querySelectorAll('#depoimentos-home .js-depoimento-item');

    if (sliderTrack && depoimentoItems.length > 0) {
        // Opções: Gatilho exato no centro do contêiner (margem negativa de 40% em cada lado)
        const observerOptions = {
            root: sliderTrack,
            rootMargin: '0px -40% 0px -40%', 
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const card = entry.target.querySelector('.card-depoimento');
                if (entry.isIntersecting) {
                    card.classList.add('card-destacado');
                } else {
                    card.classList.remove('card-destacado');
                }
            });
        }, observerOptions);

        depoimentoItems.forEach(item => {
            observer.observe(item);
        });
    }
});

 document.addEventListener('DOMContentLoaded', function() {
    
    // Pega TODOS os sliders do site (Unidades, Depoimentos, Especialistas, etc)
    const sliders = document.querySelectorAll('.js-slider-wrapper');

    sliders.forEach(wrapper => {
        const track = wrapper.querySelector('.js-slider-track');
        const btnsPrev = wrapper.querySelectorAll('.js-btn-prev');
        const btnsNext = wrapper.querySelectorAll('.js-btn-next');
        
        // Procura onde colocar as bolinhas (aceita as classes que você usou até agora)
        const paginationContainer = wrapper.querySelector('.unidades-pagination, .depoimentos-pagination');
        
        if (!track) return;

        // ==========================================
        // 1. LÓGICA DAS SETAS (CÁLCULO EXATO)
        // ==========================================
        const scrollSlider = (direction) => {
            // Encontra todos os cards visíveis no momento (ignora os com d-none)
            const visibleItems = Array.from(track.querySelectorAll('.item-slider:not(.d-none), .item-slider-clinica:not(.d-none), .js-depoimento-item:not(.d-none)'));
            
            // Se tiver só 1 médico (ou nenhum) visível, não há para onde rolar
            if (visibleItems.length < 2) return; 

            // O segredo de ouro: A distância exata entre o início do card 1 e o início do card 2
            // Isso engloba o tamanho real do card + o gap (espaçamento) com 100% de precisão no CSS
            const scrollAmount = visibleItems[1].offsetLeft - visibleItems[0].offsetLeft;
            
            if (direction === 'next') {
                track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
            } else {
                track.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
            }
        };

        btnsPrev.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                scrollSlider('prev');
            });
        });

        btnsNext.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                scrollSlider('next');
            });
        });

        // ==========================================
        // 2. LÓGICA DAS BOLINHAS (Dinâmica para qualquer seção)
        // ==========================================
        if (paginationContainer) {
            // Pega todos os cards dentro deste slider específico
            const items = track.querySelectorAll('.item-slider, .item-slider-clinica, .js-depoimento-item');
            
            if (items.length > 0) {
                paginationContainer.innerHTML = ''; // Limpa HTML velho/estático
                const dots = [];

                // Cria uma bolinha para cada card
                items.forEach((item, index) => {
                    const dot = document.createElement('button');
                    dot.classList.add('unidades-dot'); // Usa a classe CSS padrão da bolinha
                    if (index === 0) dot.classList.add('active'); // Primeira começa ativa
                    dot.setAttribute('aria-label', 'Slide ' + (index + 1));
                    
                    // Clicar na bolinha leva até o card
                    dot.addEventListener('click', () => {
                        const scrollPos = item.offsetLeft - track.offsetLeft - (track.clientWidth / 2) + (item.clientWidth / 2);
                        track.scrollTo({ left: scrollPos, behavior: 'smooth' });
                    });
                    
                    paginationContainer.appendChild(dot);
                    dots.push(dot);
                });

                // Atualiza a bolinha ativa enquanto o usuário arrasta/rola o dedo
                track.addEventListener('scroll', () => {
                    let indexAtivo = 0;
                    let menorDistancia = Infinity;
                    const centroTrack = track.scrollLeft + (track.clientWidth / 2);

                    items.forEach((item, index) => {
                        const centroItem = item.offsetLeft - track.offsetLeft + (item.clientWidth / 2);
                        const distancia = Math.abs(centroTrack - centroItem);
                        
                        // Descobre qual card está mais perto do centro da tela
                        if (distancia < menorDistancia) {
                            menorDistancia = distancia;
                            indexAtivo = index;
                        }
                    });

                    // Pinta a bolinha correta
                    dots.forEach(d => d.classList.remove('active'));
                    if(dots[indexAtivo]) dots[indexAtivo].classList.add('active');
                });
            }
        }
    });

});   
document.addEventListener('DOMContentLoaded', function() {
    const wrapper = document.querySelector('.js-programas-wrapper');
    if (!wrapper) return;

    const tabButtons = wrapper.querySelectorAll('#programasTab .btn-prog-tab');
    const mobileTitle = wrapper.querySelector('#js-prog-mobile-title');
    const dots = wrapper.querySelectorAll('.prog-dot');
    const prevBtns = wrapper.querySelectorAll('.js-prog-mobile-prev');
    const nextBtns = wrapper.querySelectorAll('.js-prog-mobile-next');
    
    let currentIndex = 0;
    const totalTabs = tabButtons.length;

    function activateTab(index) {
    if (index < 0) index = totalTabs - 1;
    if (index >= totalTabs) index = 0;

    currentIndex = index;

    // Atualiza o atributo no wrapper para mover a linha no CSS
    wrapper.setAttribute('data-active-tab', currentIndex);

    const targetTab = tabButtons[currentIndex];
    if (targetTab) {
        const bsTab = new bootstrap.Tab(targetTab);
        bsTab.show();
    }
}

    // Eventos nos botões de seta Mobile
    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => activateTab(currentIndex - 1));
    });

    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => activateTab(currentIndex + 1));
    });

    // Sincroniza quando o usuário clica nas abas desktop diretamente
    tabButtons.forEach((btn, idx) => {
        btn.addEventListener('shown.bs.tab', () => {
            currentIndex = idx;
            if (mobileTitle) mobileTitle.textContent = btn.textContent.trim();
            dots.forEach((dot, dIdx) => dot.classList.toggle('active', dIdx === currentIndex));
        });
    });
});
document.addEventListener('DOMContentLoaded', function() {
    
    // --- LÓGICA DO MODAL DO YOUTUBE ---
    const ytLinks = document.querySelectorAll('.js-open-yt-modal');
    const ytIframe = document.getElementById('iframe-player-youtube');
    const ytModalEl = document.getElementById('modal_video_youtube');

    // Ao clicar num vídeo, injeta o link no iframe
    ytLinks.forEach(link => {
        link.addEventListener('click', function() {
            const videoUrl = this.getAttribute('data-video-url');
            if (ytIframe && videoUrl) {
                ytIframe.setAttribute('src', videoUrl);
            }
        });
    });

    // Ao fechar o modal, apaga o link (para parar o áudio)
    if (ytModalEl && ytIframe) {
        ytModalEl.addEventListener('hidden.bs.modal', function () {
            ytIframe.setAttribute('src', '');
        });
    }

    // --- LÓGICA DO DESTAQUE CENTRAL (SCROLL) ---
    const ytTrack = document.querySelector('.youtube-slider-track');
    const ytCards = document.querySelectorAll('.js-yt-card');

    if (ytTrack && ytCards.length > 0) {
        
        const updateCenterCard = () => {
            let centerIndex = 0;
            let minDistance = Infinity;
            // Calcula o centro exato da tela rolável
            const trackCenter = ytTrack.scrollLeft + (ytTrack.clientWidth / 2);

            ytCards.forEach((card, index) => {
                // Remove a classe de todos
                card.classList.remove('is-center');
                
                // Calcula o centro do card específico
                const cardCenter = card.offsetLeft - ytTrack.offsetLeft + (card.clientWidth / 2);
                const distance = Math.abs(trackCenter - cardCenter);

                if (distance < minDistance) {
                    minDistance = distance;
                    centerIndex = index;
                }
            });

            // Adiciona a classe apenas ao card mais próximo do centro
            if(ytCards[centerIndex]) {
                ytCards[centerIndex].classList.add('is-center');
            }
        };

        // Dispara ao rolar
        ytTrack.addEventListener('scroll', updateCenterCard);
        
        // Dispara uma vez no load para destacar o primeiro visível
        setTimeout(updateCenterCard, 100);
        
        // Bônus: Centraliza automaticamente ao clicar num card menor
        ytCards.forEach(card => {
            card.addEventListener('click', function(e) {
                // Se clicar fora do link do modal (por exemplo, nas bordas) ele rola pro centro
                if(!e.target.closest('.js-open-yt-modal')) {
                    const scrollPos = card.offsetLeft - ytTrack.offsetLeft - (ytTrack.clientWidth / 2) + (card.clientWidth / 2);
                    ytTrack.scrollTo({ left: scrollPos, behavior: 'smooth' });
                }
            });
        });
    }
});
(function() {
    var initHeaderLogic = function() {
        // --- LÓGICA DO MENU MOBILE ---
        var btnOpen = document.getElementById('btn-open-mp-menu');
        var btnClose = document.getElementById('btn-close-mp-menu');
        var navMenu = document.getElementById('header-mp-nav');

        if (btnOpen && navMenu) {
            btnOpen.onclick = function(e) {
                e.preventDefault();
                navMenu.classList.add('menu-open');
                document.body.style.overflow = 'hidden'; 
            };
        }

        if (btnClose && navMenu) {
            btnClose.onclick = function(e) {
                e.preventDefault();
                navMenu.classList.remove('menu-open');
                document.body.style.overflow = ''; 
            };
        }

        // --- LÓGICA DO SCROLL (FUNDO VERDE) ---
        var headerDesktop = document.querySelector('.header-mater-preserva');
        var headerMobile = document.querySelector('.header-mp-mobile');

        window.addEventListener('scroll', function() {
            if (window.scrollY > 50) {
                if(headerDesktop) headerDesktop.classList.add('scrolled');
                if(headerMobile) headerMobile.classList.add('scrolled');
            } else {
                if(headerDesktop) headerDesktop.classList.remove('scrolled');
                if(headerMobile) headerMobile.classList.remove('scrolled');
            }
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHeaderLogic);
    } else {
        initHeaderLogic();
    }
})();
document.addEventListener('DOMContentLoaded', function() {
    // Busca apenas itens com filhos que estejam DENTRO do offcanvas mobile
    const mobileDropdowns = document.querySelectorAll('#header-mp-nav .menu-item-has-children');
    
    mobileDropdowns.forEach(function(item) {
        const link = item.querySelector('a');
        const submenu = item.querySelector('.sub-menu');
        
        if (link && submenu) {
            // Cria o botão da seta 
            const toggleBtn = document.createElement('button');
            toggleBtn.className = 'btn-toggle-submenu';
            toggleBtn.setAttribute('aria-label', 'Alternar submenu');
            
            // Insere o botão da seta ao lado do link do menu
            link.parentNode.insertBefore(toggleBtn, link.nextSibling);
            
            // Função para recolher/expandir o submenu respectivo
            const toggleSubmenu = function(e) {
                e.preventDefault();
                submenu.classList.toggle('open');
                toggleBtn.classList.toggle('open');
            };

            // Evento: sempre abre/fecha clicando na seta (para o caso do link original ir pra uma página real)
            toggleBtn.addEventListener('click', toggleSubmenu);
            
            // Facilidade: Se o link principal for estático (como #), o clique nele inteiro vira a seta
            if (link.getAttribute('href') === '#' || link.getAttribute('href') === '') {
                link.addEventListener('click', toggleSubmenu);
            }
        }
    });
});
document.addEventListener('DOMContentLoaded', function() {
    // ==========================================
    // SLIDER E FILTRO EXCLUSIVO DE ESPECIALISTAS
    // ==========================================
    const trackEsp = document.getElementById('track-especialistas');
    
    // NOVIDADE: Buscamos pelas CLASSES em vez de ID (Pega tanto os botões Desktop quanto Mobile)
    const btnsPrevEsp = document.querySelectorAll('.action-prev-esp');
    const btnsNextEsp = document.querySelectorAll('.action-next-esp');
    
    const filtroBtns = document.querySelectorAll('.js-filtros-esp .btn-filtro-esp');
    const cardsMedicos = document.querySelectorAll('.card-esp-filtro');

    if (!trackEsp || filtroBtns.length === 0) return;

    // Função de Filtro
    const filterCards = (categoria) => {
        cardsMedicos.forEach(card => {
            if (card.getAttribute('data-category') === categoria) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
        
        // Zera o scroll imediatamente para alinhar o primeiro card
        trackEsp.style.scrollBehavior = 'auto';
        trackEsp.scrollLeft = 0;
        
        setTimeout(() => {
            trackEsp.style.scrollBehavior = 'smooth';
        }, 50);
    };

    // Aplica o clique nos botões de filtro
    filtroBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filtroBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            filterCards(this.getAttribute('data-filter'));
        });
    });

    // Inicia na primeira categoria ativa
    filterCards(filtroBtns[0].getAttribute('data-filter'));

    // ==========================================
    // NAVEGAÇÃO PRECISA DAS SETAS (AGORA FUNCIONA NOS 4 BOTÕES)
    // ==========================================
    
    // Aplica o comportamento a TODAS as setas "Próximo"
    btnsNextEsp.forEach(btn => {
        btn.addEventListener('click', () => {
            const visibleCards = Array.from(cardsMedicos).filter(card => card.style.display !== 'none');
            const currentScroll = trackEsp.scrollLeft;
            
            const nextCard = visibleCards.find(card => {
                const cardLeft = card.offsetLeft - trackEsp.offsetLeft;
                return cardLeft > currentScroll + 10; 
            });

            if (nextCard) {
                const targetLeft = nextCard.offsetLeft - trackEsp.offsetLeft;
                trackEsp.scrollTo({ left: targetLeft, behavior: 'smooth' });
            }
        });
    });

    // Aplica o comportamento a TODAS as setas "Anterior"
    btnsPrevEsp.forEach(btn => {
        btn.addEventListener('click', () => {
            const visibleCards = Array.from(cardsMedicos).filter(card => card.style.display !== 'none');
            const currentScroll = trackEsp.scrollLeft;
            
            const prevCards = visibleCards.filter(card => {
                const cardLeft = card.offsetLeft - trackEsp.offsetLeft;
                return cardLeft < currentScroll - 10; 
            });

            if (prevCards.length > 0) {
                const targetCard = prevCards[prevCards.length - 1];
                const targetLeft = targetCard.offsetLeft - trackEsp.offsetLeft;
                trackEsp.scrollTo({ left: targetLeft, behavior: 'smooth' });
            }
        });
    });
});
document.addEventListener('DOMContentLoaded', function() {
    const footerLinks = document.querySelectorAll('.footer-navigation a');
    
    footerLinks.forEach(link => {
        const textoLink = link.textContent.trim().toLowerCase();
        
        if (textoLink === 'conteúdo' || textoLink === 'programas') {
            link.removeAttribute('href');
            link.style.cursor = 'default';
            link.style.textDecoration = 'none';
            link.classList.add('no-after'); // Adiciona a classe para identificar o link
        }
    });
});
document.addEventListener('DOMContentLoaded', function() {
    const stepChoice = document.getElementById('modal-step-choice');
    const stepUnits = document.getElementById('modal-step-units');
    const stepForm = document.getElementById('modal-step-form');

    const btnIsPatient = document.getElementById('btn-is-patient');
    const btnNotPatient = document.getElementById('btn-not-patient');
    const btnsVoltar = document.querySelectorAll('.js-btn-voltar-inicio');
    const modalWhatsapp = document.getElementById('modal_whatsapp');

    // Vai para a tela de Paciente (Unidades)
    if(btnIsPatient) {
        btnIsPatient.addEventListener('click', function() {
            stepChoice.style.display = 'none';
            stepForm.style.display = 'none';
            stepUnits.style.display = 'block';
        });
    }

    // Vai para a tela de Não Paciente (Formulário)
    if(btnNotPatient) {
        btnNotPatient.addEventListener('click', function() {
            stepChoice.style.display = 'none';
            stepUnits.style.display = 'none';
            stepForm.style.display = 'block';
        });
    }

    // Botões "Voltar" (Retorna à escolha inicial)
    btnsVoltar.forEach(btn => {
        btn.addEventListener('click', function() {
            stepUnits.style.display = 'none';
            stepForm.style.display = 'none';
            stepChoice.style.display = 'block';
        });
    });

    // Reseta o modal sempre que ele for fechado
    if(modalWhatsapp) {
        modalWhatsapp.addEventListener('hidden.bs.modal', function () {
            stepUnits.style.display = 'none';
            stepForm.style.display = 'none';
            stepChoice.style.display = 'block';
        });
    }
});
document.addEventListener('DOMContentLoaded', function() {
    var modalWhatsapp = document.getElementById('modal_whatsapp');
    
    if (modalWhatsapp) {
        // Seletores BLINDADOS: só buscam dentro do Passo 1
        var stepChoice = document.getElementById('modal-step-choice');
        var btnIsPatient = document.getElementById('btn-is-patient');
        var btnNotPatient = document.getElementById('btn-not-patient');
        
        // Só pega o link do Linktree se ele estiver estritamente dentro do Passo 1
        var linkNotPatient = stepChoice ? stepChoice.querySelector('a.btn-light') : null; 
        
        // Campo de seleção de unidade do formulário (Passo 3)
        var selectUnidade = document.getElementById('unidade_formulario_whatsapp');

        modalWhatsapp.addEventListener('show.bs.modal', function (event) {
            var button = event.relatedTarget; 
            var cidade = button ? button.getAttribute('data-cidade') : null;
            var waDireto = button ? button.getAttribute('data-wadireto') : null; 
            
            if (cidade) {
                var prepDe = (cidade.toLowerCase() === 'fivirtual') ? 'da ' : 'de ';
                var prepEm = (cidade.toLowerCase() === 'fivirtual') ? 'na ' : 'em ';
                
                // 1. Altera os textos dos botões do Passo 1
                if (btnIsPatient) {
                    btnIsPatient.innerText = "Já sou paciente " + prepDe + cidade;
                    btnIsPatient.setAttribute('data-direct-link', waDireto); 
                }
                if (btnNotPatient) btnNotPatient.innerText = "Quero agendar primeira consulta " + prepEm + cidade;
                if (linkNotPatient) linkNotPatient.innerText = "Quero agendar primeira consulta " + prepEm + cidade;

                // 2. Pré-seleciona a unidade no formulário (Passo 3)
                if (selectUnidade) {
                    var cidadeLower = cidade.toLowerCase();
                    if (cidadeLower.includes('sorocaba')) {
                        selectUnidade.value = "Sorocaba";
                    } else if (cidadeLower.includes('natal') || cidadeLower.includes('nordeste')) {
                        selectUnidade.value = "Nordeste";
                    } else if (cidadeLower.includes('paulo') || cidadeLower.includes('moema')) {
                        selectUnidade.value = "Moema";
                    } else {
                        selectUnidade.value = ""; 
                    }
                }

            } else {
                // Se clicou no botão global (flutuante), reseta tudo
                if (btnIsPatient) {
                    btnIsPatient.innerText = "Já sou paciente";
                    btnIsPatient.removeAttribute('data-direct-link');
                }
                if (btnNotPatient) btnNotPatient.innerText = "Quero agendar primeira consulta";
                if (linkNotPatient) linkNotPatient.innerText = "Quero agendar primeira consulta";
                
                if (selectUnidade) {
                    selectUnidade.value = "";
                }
            }
        });

        // Lógica de Redirecionamento Direto para quem já é paciente
        if (btnIsPatient) {
            btnIsPatient.addEventListener('click', function(e) {
                var directLink = this.getAttribute('data-direct-link');
                
                if (directLink) {
                    // Aborta a transição para a próxima tela do modal
                    e.preventDefault();
                    e.stopPropagation(); 
                    
                    // Abre o WhatsApp direto e fecha o modal
                    window.open(directLink, '_blank'); 
                    var bsModal = bootstrap.Modal.getInstance(modalWhatsapp);
                    if(bsModal) bsModal.hide();
                }
            }, true); 
        }
    }
});


/* YouTube facade (inc/custom/performance.php -> script_youtube_facade_footer) */
function carregarVideoYoutube(wrapper) {
    if (wrapper.classList.contains('carregado')) return;
    var src = wrapper.getAttribute('data-src');
    if (src.indexOf('?') > -1) { src += '&autoplay=1'; } else { src += '?autoplay=1'; }
    var iframe = document.createElement('iframe');
    iframe.setAttribute('src', src); iframe.setAttribute('frameborder', '0'); iframe.setAttribute('allowfullscreen', 'allowfullscreen'); iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
    iframe.style.position = 'absolute'; iframe.style.top = '0'; iframe.style.left = '0'; iframe.style.width = '100%'; iframe.style.height = '100%';
    wrapper.innerHTML = ''; wrapper.appendChild(iframe); wrapper.classList.add('carregado');
}
window.carregarVideoYoutube = carregarVideoYoutube;

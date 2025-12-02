// JavaScript principal para el micrositio de IA educativa
document.addEventListener('DOMContentLoaded', function() {
    
    // Variables globales
    let progressData = {
        inicio: false,
        'primer-momento': false,
        'test-ia': false,
        'escenarios': false,
        'tercer-momento': false,
        'cuarto-momento': false,
        'reflexion-final': false
    };

    // Cargar progreso desde localStorage
    function loadProgress() {
        const saved = localStorage.getItem('ia-course-progress');
        if (saved) {
            progressData = { ...progressData, ...JSON.parse(saved) };
            updateProgressDisplay();
            updateCheckboxes();
        }
    }

    // Guardar progreso en localStorage
    function saveProgress() {
        localStorage.setItem('ia-course-progress', JSON.stringify(progressData));
    }

    // Actualizar visualización del progreso
    function updateProgressDisplay() {
        const completed = Object.values(progressData).filter(Boolean).length;
        const total = Object.keys(progressData).length;
        const percentage = Math.round((completed / total) * 100);
        
        // Actualizar barra de progreso superior
        const progressFill = document.getElementById('progress-fill');
        if (progressFill) {
            progressFill.style.width = percentage + '%';
        }
        
        // Actualizar barra de progreso en header
        const headerProgressFill = document.getElementById('headerProgressFill');
        const headerProgressText = document.getElementById('headerProgressText');
        if (headerProgressFill) {
            headerProgressFill.style.width = percentage + '%';
        }
        if (headerProgressText) {
            headerProgressText.textContent = percentage + '%';
        }
    }

    // Actualizar estado de checkboxes
    function updateCheckboxes() {
        Object.keys(progressData).forEach(moment => {
            const checkbox = document.querySelector(`input[data-moment="${moment}"]`);
            if (checkbox) {
                checkbox.checked = progressData[moment];
                const icon = checkbox.nextElementSibling.querySelector('i');
                if (progressData[moment]) {
                    checkbox.nextElementSibling.style.backgroundColor = 'var(--primary-blue)';
                    checkbox.nextElementSibling.style.borderColor = 'var(--primary-blue)';
                    if (icon) icon.style.opacity = '1';
                } else {
                    checkbox.nextElementSibling.style.backgroundColor = 'transparent';
                    checkbox.nextElementSibling.style.borderColor = '#d1d5db';
                    if (icon) icon.style.opacity = '0';
                }
            }
        });
    }

    // Manejar clicks en checkboxes
    function setupCheckboxes() {
        document.querySelectorAll('.moment-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const moment = this.dataset.moment;
                progressData[moment] = this.checked;
                saveProgress();
                updateProgressDisplay();
                updateCheckboxes();
                
                // Mostrar confeti si se completa todo
                if (Object.values(progressData).every(Boolean)) {
                    showConfetti();
                }
            });
        });
    }

    // Navegación pegajosa
    function setupStickyNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        const sections = document.querySelectorAll('section[id]');
        
        // Manejar clicks en navegación
        navItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href').substring(1);
                const targetSection = document.getElementById(targetId);
                
                if (targetSection) {
                    const headerHeight = 140; // Altura del header pegajoso
                    const targetPosition = targetSection.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
                
                // Actualizar navegación activa
                navItems.forEach(nav => nav.classList.remove('active'));
                this.classList.add('active');
            });
        });
        
        // Actualizar navegación activa al hacer scroll
        window.addEventListener('scroll', function() {
            let current = '';
            const scrollPosition = window.scrollY + 200;
            
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    current = section.getAttribute('id');
                }
            });
            
            navItems.forEach(item => {
                item.classList.remove('active');
                if (item.getAttribute('href') === '#' + current) {
                    item.classList.add('active');
                }
            });
        });
    }

    // Configurar acordeones para interpretación de resultados
    function setupAccordions() {
        document.querySelectorAll('.interpretation-btn').forEach(button => {
            button.addEventListener('click', function() {
                const resultId = this.dataset.result;
                const content = document.getElementById('result' + resultId);
                const icon = this.querySelector('i');
                
                // Cerrar otros acordeones
                document.querySelectorAll('.interpretation-content').forEach(other => {
                    if (other !== content) {
                        other.classList.remove('accordion-open');
                        const otherIcon = other.previousElementSibling.querySelector('i');
                        if (otherIcon) {
                            otherIcon.style.transform = 'rotate(0deg)';
                        }
                    }
                });
                
                // Toggle el acordeón actual
                content.classList.toggle('accordion-open');
                
                // Rotar icono
                if (content.classList.contains('accordion-open')) {
                    icon.style.transform = 'rotate(180deg)';
                } else {
                    icon.style.transform = 'rotate(0deg)';
                }
            });
        });
    }

    // Configurar modales
    function setupModals() {
        // Botones que abren modales
        document.querySelectorAll('[data-target]').forEach(button => {
            button.addEventListener('click', function() {
                const targetModal = document.getElementById(this.dataset.target);
                if (targetModal) {
                    targetModal.style.display = 'block';
                    document.body.style.overflow = 'hidden';
                }
            });
        });

        // Cards de pedagogos que abren modales
        document.querySelectorAll('.pedagogue-card').forEach(card => {
            card.addEventListener('click', function() {
                const pedagogue = this.dataset.pedagogue;
                const modal = document.getElementById(pedagogue + '-modal');
                if (modal) {
                    modal.style.display = 'block';
                    document.body.style.overflow = 'hidden';
                }
            });
        });

        // Cards de diálogos que abren modales
        document.querySelectorAll('.dialogue-card').forEach(card => {
            card.addEventListener('click', function() {
                const dialogue = this.dataset.dialogue;
                if (dialogue === 'bitacora') {
                    const modal = document.getElementById('bitacora-modal');
                    if (modal) {
                        modal.style.display = 'block';
                        document.body.style.overflow = 'hidden';
                        loadBitacora();
                    }
                } else {
                    const modal = document.getElementById(dialogue + '-modal');
                    if (modal) {
                        modal.style.display = 'block';
                        document.body.style.overflow = 'hidden';
                    }
                }
            });
        });

        // Cerrar modales
        document.querySelectorAll('.modal-close').forEach(closeBtn => {
            closeBtn.addEventListener('click', function() {
                const modal = this.closest('.modal');
                if (modal) {
                    modal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            });
        });

        // Cerrar modal al hacer click fuera
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', function(e) {
                if (e.target === this) {
                    this.style.display = 'none';
                    document.body.style.overflow = 'auto';
                }
            });
        });

        // Escape key para cerrar modales
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal').forEach(modal => {
                    if (modal.style.display === 'block') {
                        modal.style.display = 'none';
                        document.body.style.overflow = 'auto';
                    }
                });
            }
        });
    }

    // Funcionalidad de bitácora
    function setupBitacora() {
        const saveBtn = document.getElementById('save-bitacora');
        if (saveBtn) {
            saveBtn.addEventListener('click', function() {
                const text = document.getElementById('bitacora-text').value;
                if (text.trim()) {
                    localStorage.setItem('bitacora-reflexion', text);
                    showNotification('Reflexión guardada exitosamente', 'success');
                    
                    // Cerrar modal después de guardar
                    setTimeout(() => {
                        const modal = document.getElementById('bitacora-modal');
                        if (modal) {
                            modal.style.display = 'none';
                            document.body.style.overflow = 'auto';
                        }
                    }, 1500);
                } else {
                    showNotification('Por favor, escribe tu reflexión antes de guardar', 'warning');
                }
            });
        }
    }

    // Cargar bitácora guardada
    function loadBitacora() {
        const saved = localStorage.getItem('bitacora-reflexion');
        const textarea = document.getElementById('bitacora-text');
        if (textarea && saved) {
            textarea.value = saved;
        }
    }

    // Mostrar notificaciones
    function showNotification(message, type = 'info') {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm transform translate-x-full transition-transform duration-300`;
        
        // Estilos según el tipo
        switch(type) {
            case 'success':
                notification.classList.add('bg-green-500', 'text-white');
                break;
            case 'warning':
                notification.classList.add('bg-yellow-500', 'text-white');
                break;
            case 'error':
                notification.classList.add('bg-red-500', 'text-white');
                break;
            default:
                notification.classList.add('bg-blue-500', 'text-white');
        }
        
        notification.innerHTML = `
            <div class="flex items-center gap-3">
                <i class="ph ph-check-circle text-xl"></i>
                <span>${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animar entrada
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);
        
        // Remover después de 3 segundos
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Mostrar confeti
    function showConfetti() {
        // Crear elementos de confeti
        for (let i = 0; i < 50; i++) {
            createConfettiPiece();
        }
        
        showNotification('¡Felicitaciones! Has completado todos los momentos del encuentro', 'success');
    }

    // Crear pieza de confeti
    function createConfettiPiece() {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = ['#4f46e5', '#7c3aed', '#db2777', '#0d9488', '#ea580c'][Math.floor(Math.random() * 5)];
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.top = '-10px';
        confetti.style.zIndex = '1000';
        confetti.style.borderRadius = '50%';
        confetti.style.pointerEvents = 'none';
        
        document.body.appendChild(confetti);
        
        // Animar caída
        const animation = confetti.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(100vh) rotate(720deg)`, opacity: 0 }
        ], {
            duration: 3000 + Math.random() * 2000,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        });
        
        animation.onfinish = () => {
            document.body.removeChild(confetti);
        };
    }

    // Efectos de hover para cards
    function setupCardEffects() {
        document.querySelectorAll('.scenario-card, .dialogue-card, .pedagogue-card').forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-6px)';
            });
            
            card.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
            });
        });
    }

    // Smooth scroll para enlaces internos
    function setupSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    const headerHeight = 140;
                    const targetPosition = target.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    // Lazy loading para imágenes
    function setupLazyLoading() {
        const images = document.querySelectorAll('img[src]');
        
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.classList.add('fade-in-up');
                    observer.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    }

    // Inicializar todas las funcionalidades
    function init() {
        loadProgress();
        setupCheckboxes();
        setupStickyNavigation();
        setupAccordions();
        setupModals();
        setupBitacora();
        setupCardEffects();
        setupSmoothScroll();
        setupLazyLoading();
        
        // Actualizar progreso inicial
        updateProgressDisplay();
        updateCheckboxes();
        
        console.log('Micrositio IA educativa inicializado correctamente');
    }

    // Inicializar cuando el DOM esté listo
    init();
});

// Funciones utilitarias globales
window.IAEducativa = {
    // Resetear progreso (para desarrollo/testing)
    resetProgress: function() {
        localStorage.removeItem('ia-course-progress');
        localStorage.removeItem('bitacora-reflexion');
        location.reload();
    },
    
    // Exportar progreso
    exportProgress: function() {
        const progress = localStorage.getItem('ia-course-progress');
        const bitacora = localStorage.getItem('bitacora-reflexion');
        
        const data = {
            progress: progress ? JSON.parse(progress) : {},
            bitacora: bitacora || '',
            timestamp: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'progreso-ia-educativa.json';
        a.click();
        URL.revokeObjectURL(url);
    }
};

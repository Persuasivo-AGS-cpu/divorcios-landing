// Data for the interactive test
const questions = [
    {
        id: 1,
        question: "¿Existen hijos menores de edad producto del matrimonio?",
        options: [
            { text: "Sí.", key: "Q1-A" },
            { text: "No.", key: "Q1-B" },
            { text: "Sí, pero ya son mayores de edad.", key: "Q1-C" }
        ]
    },
    {
        id: 2,
        question: "¿Bajo qué régimen matrimonial están y existen bienes importantes (casas, negocios) a dividir?",
        options: [
            { text: "Bienes Mancomunados con propiedades/negocios.", key: "Q2-A" },
            { text: "Bienes Separados con propiedades/negocios.", key: "Q2-B" },
            { text: "No hay bienes de valor significativo / No estoy seguro.", key: "Q2-C" }
        ]
    },
    {
        id: 3,
        question: "Si deciden separarse, ¿crees que tu pareja estaría dispuesta a llegar a un acuerdo pacífico?",
        options: [
            { text: "Sí, creo que podemos acordar pacíficamente.", key: "Q3-A" },
            { text: "Tal vez, dependerá de los términos.", key: "Q3-B" },
            { text: "No, será un proceso muy conflictivo y cerrado.", key: "Q3-C" }
        ]
    },
    {
        id: 4,
        question: "¿Actualmente siguen viviendo en la misma casa?",
        options: [
            { text: "Sí, seguimos viviendo juntos.", key: "Q4-A" },
            { text: "Sí, pero dormimos separados.", key: "Q4-B" },
            { text: "No, ya nos separamos físicamente.", key: "Q4-C" }
        ]
    },
    {
        id: 5,
        question: "¿Existen situaciones delicadas que requieran atención legal urgente (ej. ocultamiento de dinero, violencia, adicciones)?",
        options: [
            { text: "No, nada de eso.", key: "Q5-A" },
            { text: "Prefiero no decirlo en este momento.", key: "Q5-B" },
            { text: "Sí, hay situaciones complejas y necesito protección urgente.", key: "Q5-C" }
        ]
    },
    {
        id: 6,
        question: "Si te mostramos un camino legal claro y que proteja tu futuro, ¿qué tan pronto te gustaría iniciar el trámite?",
        options: [
            { text: "Lo antes posible", key: "Q6-A" },
            { text: "En los próximos meses", key: "Q6-B" },
            { text: "Solo estoy informándome por ahora", key: "Q6-C" }
        ]
    }
];

// Test State
let currentQuestionIndex = 0;
let userAnswers = [];
let currentFolio = "";
let testConsent = "";

// Cambiar junto con la fecha del aviso de privacidad
const PRIVACY_NOTICE_VERSION = "diciembre de 2026";

const WHATSAPP_NUMBER = "528119175769";
const LEAD_ENDPOINT = "https://formsubmit.co/ajax/rmorga@monterreyjuridico.com";
const SEND_TIMEOUT_MS = 15000;

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    // Las páginas de temas comparten este archivo, pero no tienen test ni formulario
    if (document.getElementById('interactive-test')) {
        initTest();
        initTestConsent();
        initLeadForms();
    }
    initWhatsAppTracking();
    initQuickExit();
    initAccordion();
    initScrollReveal();
    initWhatsAppTooltip();
    
    // Header scroll effect
    const header = document.getElementById('main-header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 10) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }

    // Mobile menu toggle
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const mainNav = document.getElementById('main-nav');
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            mainNav.classList.toggle('active');
        });
        
        // Close menu when clicking a link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                mainNav.classList.remove('active');
            });
        });
    }
});

function initTest() {
    const questionsContainer = document.getElementById("test-questions");
    questionsContainer.innerHTML = "";
    currentQuestionIndex = 0;
    userAnswers = [];
    currentFolio = "";
    resetTestContactForm();
    resetTestConsent();
    
    // Generate HTML for all questions
    questions.forEach((q, index) => {
        const slide = document.createElement("div");
        slide.className = `question-slide ${index === 0 ? "active" : ""}`;
        slide.id = `q-${index}`;
        
        const title = document.createElement("h3");
        title.innerText = `${q.id}. ${q.question}`;
        slide.appendChild(title);
        
        const optionsGrid = document.createElement("div");
        optionsGrid.className = "options-grid";
        
        q.options.forEach(opt => {
            const btn = document.createElement("button");
            btn.className = "option-btn";
            btn.innerText = opt.text;
            btn.onclick = () => handleOptionClick(index, q.question, opt.text, opt.key);
            optionsGrid.appendChild(btn);
        });
        
        slide.appendChild(optionsGrid);
        questionsContainer.appendChild(slide);
    });
    
    updateProgressBar();
    document.getElementById("question-counter").innerText = "Test confidencial";
}

function resetTestConsent() {
    const form = document.getElementById("test-consent");
    testConsent = "";
    form.reset();
    clearFormError(form);
    form.classList.remove("hidden");
    document.getElementById("test-questions").classList.add("hidden");
}

function initTestConsent() {
    const form = document.getElementById("test-consent");
    const check = document.getElementById("test-consent-check");
    form.addEventListener("submit", event => {
        event.preventDefault();
        clearFormError(form);
        if (!check.checked) {
            showFormError(form, "Marca la casilla para empezar el test.", { field: check });
            return;
        }
        testConsent = consentRecord();
        form.classList.add("hidden");
        document.getElementById("test-questions").classList.remove("hidden");
        updateProgressBar();
        document.querySelector("#q-0 .option-btn").focus({ preventScroll: true });
        document.getElementById("interactive-test").scrollIntoView({ behavior: "smooth", block: "start" });
    });
}

// Constancia que acompaña cada envío
function consentRecord() {
    return `Aceptó el Aviso de privacidad (${PRIVACY_NOTICE_VERSION}) el ${new Date().toISOString()}`;
}

function updateProgressBar() {
    const progress = (currentQuestionIndex / questions.length) * 100;
    document.getElementById("progress-bar").style.width = `${progress}%`;
    
    const counter = document.getElementById("question-counter");
    if (counter && currentQuestionIndex < questions.length) {
        counter.innerText = `Pregunta ${currentQuestionIndex + 1} de ${questions.length}`;
    }
}

const SPRING_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

function startTestUI() {
    const intro = document.getElementById("test-intro-container");
    const testEl = document.getElementById("test-ui-container");

    // Scroll immediately — user sees page move on click, not after 180ms
    document.getElementById("interactive-test").scrollIntoView({ behavior: 'smooth', block: 'start' });

    const fadeOut = intro.animate(
        [{ opacity: 1, transform: 'translateY(0)' },
         { opacity: 0, transform: 'translateY(-10px)' }],
        { duration: 180, easing: 'ease-in', fill: 'forwards' }
    );

    fadeOut.onfinish = () => {
        intro.classList.add("hidden");
        testEl.classList.remove("hidden");
        initTest();
        document.getElementById("test-questions").style.display = "block";
        document.getElementById("test-results").classList.add("hidden");

        requestAnimationFrame(() => {
            testEl.animate(
                [{ opacity: 0, transform: 'translateY(24px) scale(0.97)' },
                 { opacity: 1, transform: 'translateY(0) scale(1)' }],
                { duration: 450, easing: SPRING_EASE, fill: 'forwards' }
            );
        });
    };
}

function resetTestUI() {
    const testEl = document.getElementById("test-ui-container");
    const intro = document.getElementById("test-intro-container");

    const fadeOut = testEl.animate(
        [{ opacity: 1, transform: 'scale(1)' },
         { opacity: 0, transform: 'scale(0.97) translateY(10px)' }],
        { duration: 220, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
    );

    fadeOut.onfinish = () => {
        testEl.classList.add("hidden");
        intro.classList.remove("hidden");

        requestAnimationFrame(() => {
            intro.animate(
                [{ opacity: 0, transform: 'translateY(-10px)' },
                 { opacity: 1, transform: 'translateY(0)' }],
                { duration: 350, easing: SPRING_EASE, fill: 'forwards' }
            );
        });

        document.getElementById("interactive-test").scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
}

function handleOptionClick(qIndex, questionText, answerText, key) {
    // Ignora dobles clics durante la transición
    if (qIndex !== currentQuestionIndex) return;
    userAnswers.push({ question: questionText, answer: answerText, key: key });
    const currentSlide = document.getElementById(`q-${qIndex}`);
    
    // Animate out
    currentSlide.classList.remove("active");
    currentSlide.classList.add("prev");
    
    currentQuestionIndex++;
    updateProgressBar();
    
    if (currentQuestionIndex < questions.length) {
        // Show next
        setTimeout(() => {
            // Wait for transition before hiding completely
            setTimeout(() => { currentSlide.style.display = "none"; }, 500);
            
            const nextSlide = document.getElementById(`q-${currentQuestionIndex}`);
            nextSlide.style.display = "block";
            // slight delay to ensure display:block applies before class active
            setTimeout(() => nextSlide.classList.add("active"), 10);
        }, 150); // Small delay to create a sequence feel
    } else {
        // Show results
        setTimeout(() => {
            document.getElementById("test-questions").style.display = "none";
            showResults();
        }, 500);
    }
}

function hasAnswer(...keys) {
    return userAnswers.some(a => keys.includes(a.key));
}

function formatAnswers() {
    return userAnswers
        .map((a, i) => `Pregunta ${i + 1}: ${a.question}\nRespuesta: ${a.answer} (${a.key})`)
        .join("\n\n");
}

// Sufijo discreto del folio para que el despacho identifique el perfil
function getProfileCode() {
    if (hasAnswer("Q3-C", "Q5-C")) return "I"; // Incausado
    if (hasAnswer("Q4-C") && hasAnswer("Q3-A")) return "V"; // Voluntario
    if (hasAnswer("Q1-A", "Q2-A", "Q2-B")) return "C"; // Convenio
    return "A"; // Asesoría general
}

// Orientación general. El contenido legal debe validarlo el despacho.
function buildResult() {
    const urgent = hasAnswer("Q5-C");
    const minors = hasAnswer("Q1-A");
    const assets = hasAnswer("Q2-A", "Q2-B");
    let route;

    if (urgent || hasAnswer("Q3-C")) {
        route = {
            title: "Divorcio incausado",
            text: "Puedes solicitarlo aunque tu pareja no esté de acuerdo. Lo que no se resuelva por convenio lo decide un juez."
        };
    } else if (hasAnswer("Q3-A")) {
        route = {
            title: "Divorcio voluntario",
            text: "Si ambos están de acuerdo, pueden formalizar la separación con un convenio."
        };
        if (!minors && !assets) {
            route.text += " Un abogado puede revisar si cumplen los requisitos para hacerlo ante el Registro Civil.";
        }
    } else {
        route = {
            title: "Buscar un acuerdo, con una alternativa clara",
            text: "Pueden intentar un divorcio voluntario. Si no llegan a un acuerdo, existe el divorcio incausado, que no requiere el consentimiento de tu pareja."
        };
    }

    const topics = [];
    if (minors) topics.push("Custodia, convivencia y pensión alimenticia de tus hijos.");
    if (hasAnswer("Q2-A")) topics.push("Qué bienes y deudas forman parte de la sociedad conyugal y cómo dividirlos.");
    if (hasAnswer("Q2-B")) topics.push("Qué bienes están a nombre de cada quien y cómo comprobarlo.");
    if (hasAnswer("Q2-C")) topics.push("Confirmar bajo qué régimen matrimonial se casaron.");
    if (hasAnswer("Q4-A", "Q4-B")) topics.push("Cómo manejar la vivienda. Consulta a un abogado antes de mudarte o firmar algo.");
    if (hasAnswer("Q4-C")) topics.push("Desde cuándo viven separados y cómo se reparten los gastos hoy.");

    const documents = ["Acta de matrimonio.", "Identificación oficial."];
    if (minors) documents.push("Actas de nacimiento de tus hijos.");
    if (assets) documents.push("Escrituras, facturas y estados de cuenta que tengas a la mano.");
    if (hasAnswer("Q2-B")) documents.push("Capitulaciones matrimoniales, si las tienes.");

    const next = hasAnswer("Q6-C")
        ? "Informarte no te obliga a iniciar un trámite. Puedes aclarar tus dudas con un abogado y decidir después."
        : "Habla con un abogado para confirmar la vía y revisar tus documentos.";

    return { urgent, route, topics, documents, next };
}

function renderResult() {
    const { urgent, route, topics, documents, next } = buildResult();
    const body = document.getElementById("result-body");
    const list = items => `<ul>${items.map(i => `<li>${i}</li>`).join("")}</ul>`;

    // Solo textos fijos definidos arriba; nunca datos escritos por la persona
    body.innerHTML = `
        ${urgent ? `<div class="result-urgent"><strong>Tu seguridad es primero.</strong> Si tú o tus hijos están en peligro, llama al <a href="tel:911">911</a>. Al contactarnos, indica que tu caso es urgente.</div>` : ""}
        <div class="result-route">
            <p class="result-label">Vía por explorar</p>
            <h4>${route.title}</h4>
            <p>${route.text}</p>
        </div>
        <div class="result-columns">
            <div><h4>Temas por cuidar</h4>${list(topics)}</div>
            <div><h4>Documentos para empezar</h4>${list(documents)}</div>
        </div>
        <h4>Siguiente paso</h4>
        <p>${next}</p>`;
}

function showResults() {
    currentFolio = "FOLIO-" + Math.random().toString(36).substring(2, 6).toUpperCase();
    const reference = `${currentFolio}-${getProfileCode()}`;

    renderResult();
    document.getElementById("question-counter").innerText = "Test terminado";
    document.getElementById("result-whatsapp").href = whatsappUrl(
        `Hola, acabo de completar el test confidencial en la página web. Me gustaría agendar una asesoría privada para conocer mis opciones legales.\n\n[Folio de diagnóstico: ${reference}]`
    );
    document.getElementById("test-results").classList.remove("hidden");
    document.getElementById("result-title").focus({ preventScroll: true });
    document.getElementById("interactive-test").scrollIntoView({ behavior: "smooth", block: "start" });

    trackEvent("trackCustom", "TestCompleted");

    // Aviso sin datos de contacto, para relacionar el folio que llegue por WhatsApp
    sendToOffice({
        _subject: `Test terminado, sin datos de contacto - ${reference}`,
        "Folio del Cliente": reference,
        Consentimiento: testConsent,
        "Respuestas del Test": formatAnswers(),
        ...ANSWER_GUIDE
    }).catch(err => console.error("No se pudo enviar el test:", err));
}

const ANSWER_GUIDE = {
    "GUÍA RÁPIDA DE CÓDIGOS": "Significado e Impacto Legal",
    "Q1-A (Hijos menores)": "Hay que revisar custodia y pensión",
    "Q2-A/B (Bienes importantes)": "Mayor complejidad patrimonial / Lead high-ticket",
    "Q3-C (Sin acuerdo pacífico)": "Posible divorcio contencioso",
    "Q5-C (Riesgo alto/violencia)": "Urgencia máxima",
    "Q6-A (Iniciar de inmediato)": "Lead caliente"
};

// Smooth scroll wrapper to start test
function scrollToTest() {
    startTestUI();
}

// FAQ Accordion Logic
function initAccordion() {
    const items = document.querySelectorAll(".accordion-item");
    
    items.forEach(item => {
        const header = item.querySelector(".accordion-header");
        
        header.addEventListener("click", () => {
            const isActive = item.classList.contains("active");
            
            // Close all
            items.forEach(i => {
                i.classList.remove("active");
                i.querySelector(".accordion-content").style.maxHeight = null;
            });
            
            // Open clicked if it wasn't active
            if (!isActive) {
                item.classList.add("active");
                const content = item.querySelector(".accordion-content");
                content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    });
}

// Visual Effects & UI Interactions
function initScrollReveal() {
    // Dynamically assign reveal class so HTML stays clean
    const elementsToReveal = document.querySelectorAll('.section-title, .section-subtitle, .card, .timeline-step-hz, .accordion-col');
    elementsToReveal.forEach((el, index) => {
        el.classList.add('reveal');
        // Stagger delays for grid items
        if (el.classList.contains('card') || el.classList.contains('timeline-step-hz')) {
            const delayClass = 'reveal-delay-' + ((index % 3) + 1);
            el.classList.add(delayClass);
        }
    });

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function initWhatsAppTooltip() {
    const tooltip = document.getElementById('wa-tooltip');
    const wrapper = document.getElementById('wa-tooltip-wrapper');
    
    if (tooltip && wrapper) {
        // Auto show after 3.5s to catch attention
        setTimeout(() => {
            tooltip.classList.add('show');
            setTimeout(() => tooltip.classList.remove('show'), 5000);
        }, 3500);
        
        // Hover interaction
        wrapper.addEventListener('mouseenter', () => tooltip.classList.add('show'));
        wrapper.addEventListener('mouseleave', () => tooltip.classList.remove('show'));
    }
}

// ---- Envío de contactos y medición ----

// Oculta la página de inmediato y la reemplaza en el historial de la pestaña.
// No borra el historial del navegador.
function initQuickExit() {
    document.getElementById('quick-exit').addEventListener('click', () => {
        document.documentElement.style.display = 'none';
        document.title = 'Google';
        window.location.replace('https://www.google.com/');
    });
}

// Nunca enviar a Meta las respuestas del test ni datos personales
function trackEvent(method, name) {
    if (typeof fbq === 'function') fbq(method, name);
}

function initWhatsAppTracking() {
    document.addEventListener('click', event => {
        if (event.target.closest('a[href*="wa.me/"]')) trackEvent('track', 'Contact');
    });
}

function whatsappUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// Resuelve solo si FormSubmit confirma la recepción
async function sendToOffice(payload) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
    try {
        const response = await fetch(LEAD_ENDPOINT, {
            method: "POST",
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ _honey: "", ...payload }),
            signal: controller.signal
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (String(data.success) !== "true") throw new Error(data.message || "Envío no confirmado");
    } finally {
        clearTimeout(timer);
    }
}

// Devuelve el teléfono normalizado, o null si no es válido
function normalizePhone(value) {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 10) return digits;
    const mexican = digits.match(/^521?(\d{10})$/);
    if (mexican) return mexican[1];
    // Otros países, solo con prefijo internacional explícito
    if (/^\s*\+(?!52)/.test(value) && digits.length >= 10 && digits.length <= 15) return `+${digits}`;
    return null;
}

function showFormError(form, message, { field = null, offerWhatsApp = false } = {}) {
    const box = form.querySelector('.form-error');
    box.textContent = message;
    if (offerWhatsApp) {
        const link = document.createElement('a');
        link.href = whatsappUrl("Hola, intenté enviar mis datos en la página web y no se pudo. Me gustaría recibir asesoría.");
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "escríbenos por WhatsApp";
        box.append(" ", link);
    }
    box.hidden = false;
    if (field) {
        field.setAttribute('aria-invalid', 'true');
        field.focus();
    }
}

function clearFormError(form) {
    const box = form.querySelector('.form-error');
    box.hidden = true;
    box.textContent = "";
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
}

async function submitLead(form, { nameInput, phoneInput, consentInput, validate, buildPayload, onSuccess }) {
    clearFormError(form);

    const name = nameInput.value.trim();
    if (!name) return showFormError(form, "Escribe tu nombre.", { field: nameInput });

    const phone = normalizePhone(phoneInput.value);
    if (!phone) return showFormError(form, "Escribe un teléfono de 10 dígitos.", { field: phoneInput });

    const problem = validate && validate();
    if (problem) return showFormError(form, problem.message, { field: problem.field });

    if (!consentInput.checked) {
        return showFormError(form, "Marca la casilla para que podamos contactarte.", { field: consentInput });
    }

    const button = form.querySelector('button[type="submit"]');
    const originalContent = button.innerHTML;
    button.disabled = true;
    button.textContent = "Enviando...";

    try {
        await sendToOffice({ ...buildPayload(name, phone), Consentimiento: consentRecord() });
    } catch (error) {
        console.error("Error al enviar el formulario:", error);
        showFormError(form, "No pudimos confirmar tu envío. Tus datos siguen aquí: intenta de nuevo o", { offerWhatsApp: true });
        return;
    } finally {
        button.disabled = false;
        button.innerHTML = originalContent;
    }

    trackEvent('track', 'Lead');
    onSuccess();
}

function initLeadForms() {
    const contactForm = document.getElementById('contact-smart-form');
    const intent = document.getElementById('form-intent');
    contactForm.addEventListener('submit', event => {
        event.preventDefault();
        submitLead(contactForm, {
            nameInput: document.getElementById('form-name'),
            phoneInput: document.getElementById('form-phone'),
            consentInput: document.getElementById('form-consent'),
            validate: () => intent.value ? null : {
                message: "Elige en qué etapa te encuentras.",
                field: contactForm.querySelector('.custom-select-trigger')
            },
            buildPayload: (name, phone) => ({
                _subject: "Nuevo Lead - Asesoría Confidencial",
                Nombre: name,
                Telefono: phone,
                Etapa: intent.value
            }),
            onSuccess: () => {
                const success = document.getElementById('smart-form-success');
                contactForm.style.display = 'none';
                success.classList.add('active');
                success.focus();
            }
        });
    });

    const testForm = document.getElementById('test-contact-form');
    testForm.addEventListener('submit', event => {
        event.preventDefault();
        const folio = currentFolio;
        submitLead(testForm, {
            nameInput: document.getElementById('test-name'),
            phoneInput: document.getElementById('test-phone'),
            consentInput: document.getElementById('test-contact-consent'),
            buildPayload: (name, phone) => ({
                _subject: `Nuevo Lead del test - ${folio}-${getProfileCode()}`,
                Nombre: name,
                Telefono: phone,
                "Folio del Cliente": `${folio}-${getProfileCode()}`,
                "Respuestas del Test": formatAnswers(),
                ...ANSWER_GUIDE
            }),
            onSuccess: () => {
                // Si reinició el test mientras se enviaba, no tocar el nuevo intento
                if (folio !== currentFolio) return;
                const success = document.getElementById('test-contact-success');
                testForm.hidden = true;
                success.hidden = false;
                success.focus();
            }
        });
    });
}

function resetTestContactForm() {
    const form = document.getElementById('test-contact-form');
    form.reset();
    form.hidden = false;
    clearFormError(form);
    document.getElementById('test-contact-success').hidden = true;
}

// Custom Select Logic — with ARIA + keyboard navigation
document.addEventListener('DOMContentLoaded', () => {
    const customSelects = document.querySelectorAll('.custom-select-container');

    customSelects.forEach(container => {
        const trigger = container.querySelector('.custom-select-trigger');
        const list = container.querySelector('.custom-options-list');
        const opts = Array.from(list.querySelectorAll('li'));
        const hiddenSelect = container.querySelector('select');
        const selectedText = container.querySelector('.selected-text');

        if (!trigger || !list || !hiddenSelect) return;

        function openList() {
            container.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
        }

        function closeList() {
            container.classList.remove('open');
            trigger.setAttribute('aria-expanded', 'false');
            opts.forEach(o => o.classList.remove('focused'));
        }

        function selectOption(option) {
            selectedText.textContent = option.textContent;
            hiddenSelect.value = option.dataset.value;
            opts.forEach(o => o.setAttribute('aria-selected', 'false'));
            option.setAttribute('aria-selected', 'true');
            container.classList.add('has-value');
            closeList();
            trigger.focus();
        }

        function getFocusedIdx() {
            const focused = list.querySelector('.focused');
            return focused ? opts.indexOf(focused) : -1;
        }

        // Click to open/close
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            container.classList.contains('open') ? closeList() : openList();
        });

        // Keyboard navigation
        trigger.addEventListener('keydown', (e) => {
            const isOpen = container.classList.contains('open');
            const idx = getFocusedIdx();

            switch (e.key) {
                case 'Enter':
                case ' ':
                    e.preventDefault();
                    if (!isOpen) {
                        openList();
                        opts[0].classList.add('focused');
                    } else {
                        const focused = list.querySelector('.focused');
                        if (focused) selectOption(focused);
                        else if (opts[0]) selectOption(opts[0]);
                    }
                    break;
                case 'Escape':
                    e.preventDefault();
                    closeList();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    if (!isOpen) { openList(); }
                    opts.forEach(o => o.classList.remove('focused'));
                    opts[Math.min(idx + 1, opts.length - 1)].classList.add('focused');
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    if (!isOpen) { openList(); }
                    opts.forEach(o => o.classList.remove('focused'));
                    opts[Math.max(idx - 1, 0)].classList.add('focused');
                    break;
                case 'Tab':
                    if (isOpen) closeList();
                    break;
            }
        });

        // Click on option
        opts.forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                selectOption(option);
            });

            option.addEventListener('mouseenter', () => {
                opts.forEach(o => o.classList.remove('focused'));
                option.classList.add('focused');
            });
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!container.contains(e.target)) closeList();
        });
    });
});

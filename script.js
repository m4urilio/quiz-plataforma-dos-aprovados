const CHECKOUT_URL = 'https://ggcheckout.app/checkout/v5/PjnJf2LqO5CTPynNOWu6';
const TOTAL_STEPS = 8; // 0-7

let currentStep = 0;
const answers = {};

document.getElementById('checkoutLink').href = CHECKOUT_URL;

function updateProgress() {
    const percent = (currentStep / (TOTAL_STEPS - 1)) * 100;
    document.getElementById('progressFill').style.width = percent + '%';
}

function showStep(step) {
    document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
    const target = document.getElementById('step' + step);
    target.classList.remove('active');
    // Força reflow para re-triggerar animação
    void target.offsetWidth;
    target.classList.add('active');
    currentStep = step;
    updateProgress();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function nextStep(step) {
    showStep(step);

    // Se for tela de loading 1 (step 3), auto-avança
    if (step === 3) {
        startLoading1();
    }

    // Se for tela de loading final (step 6), auto-avança
    if (step === 6) {
        startFinalLoading();
    }
}

function prevStep(step) {
    showStep(step);
}

function selectAndNext(element, key, value, nextStepNum) {
    answers[key] = value;

    // Highlight visual antes de avançar
    const siblings = element.parentElement.querySelectorAll('.option-card');
    siblings.forEach(s => s.classList.remove('selected'));
    element.classList.add('selected');

    setTimeout(() => nextStep(nextStepNum), 300);
}

// Multi-select para áreas de interesse
function toggleOption(element) {
    element.classList.toggle('selected');
    updateContinueButton();
}

function toggleOutro(element) {
    element.classList.toggle('selected');
    const wrapper = document.getElementById('outroWrapper');

    if (element.classList.contains('selected')) {
        wrapper.style.display = 'block';
        document.getElementById('outroInput').focus();
    } else {
        wrapper.style.display = 'none';
        document.getElementById('outroInput').value = '';
    }

    updateContinueButton();
}

function updateContinueButton() {
    const selected = document.querySelectorAll('#step5 .option-card.selected');
    document.getElementById('btnContinue').disabled = selected.length === 0;
}

function submitAreas() {
    const selected = document.querySelectorAll('#step5 .option-card.selected');
    if (selected.length === 0) return;

    const areas = [];
    selected.forEach(card => {
        const text = card.querySelector('.option-text').textContent;
        if (text === 'Outro') {
            const outroValue = document.getElementById('outroInput').value.trim();
            if (outroValue) {
                areas.push(outroValue);
            }
        } else {
            areas.push(text);
        }
    });

    answers.areas = areas;
    nextStep(6);
}

// Loading 1: pesquisa de concursos (~4s)
function startLoading1() {
    const bar = document.getElementById('loadingBar1');
    let progress = 0;

    const interval = setInterval(() => {
        progress += 2;
        bar.style.width = progress + '%';

        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => nextStep(4), 400);
        }
    }, 70);
}

// Loading final: 10 segundos
function startFinalLoading() {
    const bar = document.getElementById('loadingBar2');
    const percent = document.getElementById('loadingPercent');
    const status = document.getElementById('loadingStatus');
    let progress = 0;

    const messages = [
        { at: 0, text: 'Analisando seu perfil' },
        { at: 20, text: 'Selecionando conteúdos relevantes' },
        { at: 45, text: 'Organizando módulos de estudo' },
        { at: 70, text: 'Montando sua apostila personalizada' },
        { at: 90, text: 'Finalizando...' }
    ];

    const interval = setInterval(() => {
        progress += 1;
        bar.style.width = progress + '%';
        percent.textContent = progress + '%';

        const msg = messages.filter(m => m.at <= progress).pop();
        if (msg) status.textContent = msg.text;

        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => nextStep(7), 600);
        }
    }, 100);
}

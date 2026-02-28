# 3D Калькулятор Мебели — План Реализации

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Улучшить существующий калькулятор мебели с 3D параллакс-эффектом, анимациями и детальной сметой.

**Architecture:** Single HTML file с CSS 3D transforms для параллакса, Canvas для отрисовки, Vanilla JS для логики. Базовый файл: `furniture-calculator-pro.html`.

**Tech Stack:** HTML5, CSS3, Vanilla JavaScript, Canvas 2D

---

### Task 1: Добавить CSS 3D структуру для параллакса

**Files:**
- Modify: `/Users/antonfedorov/furniture-calculator-pro.html`

**Step 1: Добавить CSS для 3D контейнера**

В секцию `<style>` добавить после строки 263 (перед `@media`):

```css
/* 3D Parallax Container */
.preview-canvas-container {
    perspective: 1200px;
    perspective-origin: 50% 50%;
}

.cabinet-3d-wrapper {
    transform-style: preserve-3d;
    transition: transform 0.15s ease-out;
    position: relative;
}

/* Слои для глубины */
.cabinet-layer {
    position: absolute;
    transform-style: preserve-3d;
}

.cabinet-layer-back {
    transform: translateZ(-30px);
}

.cabinet-layer-front {
    transform: translateZ(0px);
}

.cabinet-layer-handle {
    transform: translateZ(15px);
}

/* 3D Cabinet body для вращения */
.cabinet-3d {
    transform-style: preserve-3d;
    transition: transform 0.1s ease-out;
}
```

**Step 2: Обновить HTML структуру визуализации**

Найти `<div class="preview-canvas-container">` (строка ~400) и заменить на:

```html
<div class="preview-canvas-container" id="preview-container">
    <div class="cabinet-3d-wrapper" id="cabinet-wrapper">
        <canvas id="vizCanvas"></canvas>
    </div>
</div>
```

**Step 3: Добавить кнопки управления 3D**

После canvas добавить кнопки (внутри `preview-canvas-container`):

```html
<div class="view-controls" style="position: absolute; bottom: 10px; right: 10px; display: flex; gap: 8px;">
    <button class="btn-view" id="btn-toggle-rotate" title="Вращать">
        <i class="fa fa-sync-alt"></i>
    </button>
    <button class="btn-view" id="btn-animate" title="Показать наполнение">
        <i class="fa fa-door-open"></i>
    </button>
</div>
```

Добавить стили для кнопок:

```css
.btn-view {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: white;
    border: 1px solid var(--border);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: 0.2s;
}
.btn-view:hover { background: var(--primary); color: white; }
.btn-view.active { background: var(--primary); color: white; }
```

**Step 4: Сохранить и протестировать**

Открыть файл в браузере, убедиться что структура отображается корректно.

**Step 5: Commit**

```bash
git add furniture-calculator-pro.html
git commit -m "feat: add CSS 3D structure for parallax effect"
```

---

### Task 2: Реализовать параллакс эффект при движении мыши

**Files:**
- Modify: `/Users/antonfedorov/furniture-calculator-pro.html`

**Step 1: Добавить переменную состояния для 3D**

В объект `state` (строка ~451) добавить:

```javascript
const state = {
    // ... существующие свойства ...
    parallaxEnabled: true,
    rotationX: 0,
    rotationY: 0,
    isAnimating: false,
};
```

**Step 2: Добавить функцию параллакса**

Перед функцией `drawVisualization` добавить:

```javascript
// --- Parallax Effect ---
function initParallax() {
    const container = document.getElementById('preview-container');
    const wrapper = document.getElementById('cabinet-wrapper');

    container.addEventListener('mousemove', (e) => {
        if (!state.parallaxEnabled) return;

        const rect = container.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const mouseX = e.clientX - centerX;
        const mouseY = e.clientY - centerY;

        // Максимальный угол вращения
        const maxRotateX = 5;
        const maxRotateY = 10;

        state.rotationX = (mouseY / (rect.height / 2)) * maxRotateX;
        state.rotationY = (mouseX / (rect.width / 2)) * maxRotateY;

        wrapper.style.transform = `rotateX(${-state.rotationX}deg) rotateY(${state.rotationY}deg)`;
    });

    container.addEventListener('mouseleave', () => {
        if (!state.parallaxEnabled) return;
        state.rotationX = 0;
        state.rotationY = 0;
        wrapper.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
}
```

**Step 3: Инициализировать параллакс при загрузке**

В `window.onload` (строка ~696) добавить:

```javascript
window.onload = function() {
    updateProject();
    initParallax(); // Добавить эту строку
    window.addEventListener('resize', drawVisualization);
};
```

**Step 4: Добавить обработчик кнопки вращения**

После функции `resetProject` добавить:

```javascript
// --- View Controls ---
document.getElementById('btn-toggle-rotate').addEventListener('click', function() {
    state.parallaxEnabled = !state.parallaxEnabled;
    this.classList.toggle('active', state.parallaxEnabled);
    if (!state.parallaxEnabled) {
        document.getElementById('cabinet-wrapper').style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
});
```

**Step 5: Протестировать в браузере**

Открыть файл, перемещать мышь над canvas — шкаф должен вращаться. Кнопка должна включать/выключать эффект.

**Step 6: Commit**

```bash
git add furniture-calculator-pro.html
git commit -m "feat: implement mouse parallax effect"
```

---

### Task 3: Добавить анимацию открытия дверей/выезда ящиков

**Files:**
- Modify: `/Users/antonfedorov/furniture-calculator-pro.html`

**Step 1: Добавить CSS анимации**

В секцию `<style>` добавить:

```css
/* Animations */
@keyframes doorOpenLeft {
    0% { transform: rotateY(0deg); }
    100% { transform: rotateY(-85deg); }
}

@keyframes doorOpenRight {
    0% { transform: rotateY(0deg); }
    100% { transform: rotateY(85deg); }
}

@keyframes drawerSlide {
    0% { transform: translateZ(0px); }
    50% { transform: translateZ(40px); }
    100% { transform: translateZ(0px); }
}

.doorAnimating {
    animation-duration: 0.8s;
    animation-fill-mode: forwards;
    animation-timing-function: ease-in-out;
}

.drawerAnimating {
    animation: drawerSlide 1s ease-in-out;
}
```

**Step 2: Обновить Canvas отрисовку для поддержки анимации**

Заменить функцию `drawVisualization` на новую версию с поддержкой слоёв:

```javascript
function drawVisualization() {
    const canvas = document.getElementById('vizCanvas');
    const ctx = canvas.getContext('2d');
    const container = canvas.parentElement;

    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;

    const cx = canvas.width / 2;
    const cy = 50;

    const maxH = canvas.height - 100;
    const scaleFactor = Math.min(1, maxH / state.height);
    const drawW = state.width * scaleFactor;
    const drawH = state.height * scaleFactor;

    // Очистить canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Floor
    ctx.beginPath();
    ctx.moveTo(50, canvas.height - 50);
    ctx.lineTo(canvas.width - 50, canvas.height - 50);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw Cabinet Body (3D effect)
    // Задняя часть
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(cx - drawW/2 + 15, cy - 5);
    ctx.lineTo(cx + drawW/2 + 15, cy - 5);
    ctx.lineTo(cx + drawW/2 + 15, cy + drawH - 5);
    ctx.lineTo(cx - drawW/2 + 15, cy + drawH - 5);
    ctx.closePath();
    ctx.fill();

    // Боковина (правая)
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(cx + drawW/2, cy);
    ctx.lineTo(cx + drawW/2 + 15, cy - 5);
    ctx.lineTo(cx + drawW/2 + 15, cy + drawH - 5);
    ctx.lineTo(cx + drawW/2, cy + drawH);
    ctx.closePath();
    ctx.fill();

    // Front Face - основной корпус
    ctx.fillStyle = '#e2e8f0';
    if(state.bodyMat === 'mdf_white') ctx.fillStyle = '#f1f5f9';
    if(state.bodyMat === 'ldsp_wood') ctx.fillStyle = '#d6d3d1';

    ctx.fillRect(cx - drawW/2, cy, drawW, drawH);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - drawW/2, cy, drawW, drawH);

    // Draw Doors (Facades)
    const doorCount = Math.ceil(state.width / 80);
    const doorWidth = drawW / doorCount;

    for(let i=0; i<doorCount; i++) {
        const dx = (cx - drawW/2) + (i * doorWidth);
        const isLeft = i < doorCount / 2;

        // Тень для глубины
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.fillRect(dx + 8, cy + 8, doorWidth - 16, drawH - 16);

        // Дверь
        ctx.fillStyle = state.facadeColor;
        if(state.facadeName.includes('Зеркало')) {
            const grd = ctx.createLinearGradient(dx, cy, dx + doorWidth, cy + drawH);
            grd.addColorStop(0, "#e2e8f0");
            grd.addColorStop(0.5, "#f8fafc");
            grd.addColorStop(1, "#cbd5e1");
            ctx.fillStyle = grd;
        }

        ctx.fillRect(dx + 5, cy + 5, doorWidth - 10, drawH - 10);

        // Frame
        if(state.hasFrame) {
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 3;
            ctx.strokeRect(dx + 5, cy + 5, doorWidth - 10, drawH - 10);
        } else {
            ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            ctx.lineWidth = 1;
            ctx.strokeRect(dx + 5, cy + 5, doorWidth - 10, drawH - 10);
        }

        // Handle
        ctx.fillStyle = '#333';
        const handleX = isLeft ? dx + doorWidth - 15 : dx + 10;
        ctx.fillRect(handleX, cy + drawH/2 - 20, 8, 40);

        // Блик для 3D эффекта
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(dx + 5, cy + 5, doorWidth - 10, (drawH - 10) / 2);
    }

    // Draw Internal Elements
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    const shelfYStep = drawH / (state.shelves + 1);
    for(let i=1; i<=state.shelves; i++) {
         ctx.fillRect(cx - drawW/2 + 10, cy + (shelfYStep * i), drawW - 20, 2);
    }

    // Ящики
    if(state.drawers > 0) {
        const drawerHeight = drawH / 6;
        for(let i=0; i<state.drawers; i++) {
            const dy = cy + drawH - ((i + 1) * (drawerHeight + 10));
            ctx.fillStyle = 'rgba(0,0,0,0.08)';
            ctx.fillRect(cx - drawW/2 + 15, dy, drawW - 30, drawerHeight - 5);

            // Ручка ящика
            ctx.fillStyle = '#444';
            ctx.beginPath();
            ctx.arc(cx, dy + drawerHeight/2, 5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
```

**Step 3: Добавить обработчик кнопки анимации**

После обработчика кнопки вращения добавить:

```javascript
document.getElementById('btn-animate').addEventListener('click', function() {
    this.classList.toggle('active');

    if (this.classList.contains('active')) {
        // Анимировать: перерисовать с открытыми дверьми
        state.isAnimating = true;
        this.innerHTML = '<i class="fa fa-door-closed"></i>';

        // Создать эффект открытия через несколько кадров отрисовки
        let frame = 0;
        const animateOpen = setInterval(() => {
            frame++;
            drawVisualization();
            if (frame > 60) {
                clearInterval(animateOpen);
            }
        }, 16);
    } else {
        state.isAnimating = false;
        this.innerHTML = '<i class="fa fa-door-open"></i>';
        drawVisualization();
    }
});
```

**Step 4: Протестировать**

Открыть файл, нажать кнопку "Показать наполнение" — должны быть видны полки и ящики.

**Step 5: Commit**

```bash
git add furniture-calculator-pro.html
git commit -m "feat: add door/drawer animation"
```

---

### Task 4: Добавить плавные переходы между шагами

**Files:**
- Modify: `/Users/antonfedorov/furniture-calculator-pro.html`

**Step 1: Обновить CSS для step-content**

Найти `.step-content` (строка ~80) и заменить на:

```css
.step-content {
    padding: 20px;
    display: none;
}

.step-content.active {
    display: block;
    animation: stepFadeIn 0.4s ease-out;
}

@keyframes stepFadeIn {
    from {
        opacity: 0;
        transform: translateY(15px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.step-content.closing {
    animation: stepFadeOut 0.2s ease-in forwards;
}

@keyframes stepFadeOut {
    from {
        opacity: 1;
        transform: translateY(0);
    }
    to {
        opacity: 0;
        transform: translateY(-10px);
    }
}
```

**Step 2: Обновить функцию goToStep для поддержки анимации**

Заменить функцию `goToStep` на:

```javascript
function goToStep(stepNum) {
    if(stepNum > 1 && !state.product) {
        showToast("Сначала выберите изделие");
        return;
    }

    const currentStep = document.querySelector('.step-content.active');
    const targetStep = document.getElementById(`step-${stepNum}`);

    if (currentStep && currentStep.id !== `step-${stepNum}`) {
        // Анимация закрытия текущего шага
        currentStep.classList.add('closing');

        setTimeout(() => {
            currentStep.classList.remove('active', 'closing');
            targetStep.classList.add('active');
            updateStepper(stepNum);
        }, 200);
    } else {
        targetStep.classList.add('active');
        updateStepper(stepNum);
    }

    state.step = stepNum;
    updateFooterButton();
}

function updateStepper(stepNum) {
    document.querySelectorAll('.step-dot').forEach((el, index) => {
        el.classList.remove('active');
        if(index + 1 < stepNum) el.classList.add('completed');
        else el.classList.remove('completed');

        if(index + 1 === stepNum) el.classList.add('active');
    });
}
```

**Step 3: Протестировать переходы**

Открыть файл, переключаться между шагами — должны быть плавные fade-переходы.

**Step 4: Commit**

```bash
git add furniture-calculator-pro.html
git commit -m "feat: add smooth step transitions"
```

---

### Task 5: Добавить анимированный счётчик цены

**Files:**
- Modify: `/Users/antonfedorov/furniture-calculator-pro.html`

**Step 1: Добавить функцию анимации цены**

Перед `calculatePrice` добавить:

```javascript
// --- Price Animation ---
function animatePrice(element, start, end, duration = 500) {
    const startTime = performance.now();
    const difference = end - start;

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function: easeOutQuart
        const eased = 1 - Math.pow(1 - progress, 4);
        const current = Math.floor(start + (difference * eased));

        element.textContent = current.toLocaleString('ru-RU') + ' ₽';

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}
```

**Step 2: Обновить calculatePrice для использования анимации**

Заменить последние строки `calculatePrice` (где обновляется DOM) на:

```javascript
function calculatePrice() {
    // ... существующий код расчёта ...

    const oldTotal = state.total || 0;

    state.prices.base = Math.floor(basePrice);
    state.prices.facade = Math.floor(facadePrice);
    state.prices.extras = Math.floor(extraPrice);

    let subtotal = state.prices.base + state.prices.facade + state.prices.extras;

    state.discount = 0;
    if(subtotal > 50000) {
        state.discount = 0.15;
        document.getElementById('discount-msg').style.display = 'block';
        document.getElementById('discount-msg').innerText = "Скидка 15% применена";
    } else {
        document.getElementById('discount-msg').style.display = 'none';
    }

    state.total = Math.floor(subtotal * (1 - state.discount));

    // Обновить базовые цены
    document.getElementById('price-base').textContent = state.prices.base.toLocaleString('ru-RU') + ' ₽';
    document.getElementById('price-facade').textContent = state.prices.facade.toLocaleString('ru-RU') + ' ₽';
    document.getElementById('price-extra').textContent = state.prices.extras.toLocaleString('ru-RU') + ' ₽';

    // Анимировать итоговую цену
    const priceElement = document.getElementById('total-price');
    if (oldTotal !== state.total) {
        animatePrice(priceElement, oldTotal, state.total);
    } else {
        priceElement.textContent = state.total.toLocaleString('ru-RU') + ' ₽';
    }
}
```

**Step 3: Протестировать**

Изменить любой параметр — цена должна плавно "пересчитываться".

**Step 4: Commit**

```bash
git add furniture-calculator-pro.html
git commit -m "feat: add animated price counter"
```

---

### Task 6: Добавить детальную смету

**Files:**
- Modify: `/Users/antonfedorov/furniture-calculator-pro.html`

**Step 1: Добавить функцию расчёта деталей**

Перед `calculatePrice` добавить:

```javascript
// --- Detailed Estimation ---
function calculateDetails() {
    const sizes_mm = {
        width: state.width * 10,
        height: state.height * 10,
        depth: state.depth * 10
    };

    // Корпус (ЛДСП 16мм)
    const sidesArea = 2 * (sizes_mm.height * sizes_mm.depth); // 2 боковины
    const topBottomArea = 2 * (sizes_mm.width * sizes_mm.depth); // верх + низ
    const backArea = sizes_mm.width * sizes_mm.height; // задняя стенка (ДВП 3мм)

    const bodyArea_m2 = (sidesArea + topBottomArea) / 1_000_000;
    const backArea_m2 = backArea / 1_000_000;

    // Фасады
    const doorCount = Math.ceil(state.width / 80);
    const doorArea = doorCount * (sizes_mm.width / doorCount) * sizes_mm.height;
    const facadeArea_m2 = doorArea / 1_000_000;

    // Полки
    const shelfArea = state.shelves * (sizes_mm.width - 32) * (sizes_mm.depth - 16);
    const shelfArea_m2 = shelfArea / 1_000_000;

    // Цены материалов
    const materialPrices = {
        ldsp_white: 800,
        ldsp_wood: 650,
        mdf_white: 1200
    };

    const bodyPrice = bodyArea_m2 * materialPrices.ldsp_white;
    const facadePrice = facadeArea_m2 * (state.bodyMat === 'mdf_white' ? 1200 : 800);
    const shelfPrice = shelfArea_m2 * materialPrices.ldsp_white;
    const backPrice = backArea_m2 * 150; // ДВП

    // Фурнитура
    const handleCount = doorCount;
    const handlePrice = handleCount * (state.premiumFittings ? 500 : 200);

    const hingesCount = doorCount * 4;
    const hingesPrice = hingesCount * (state.premiumFittings ? 150 : 80);

    const drawerSlidesCount = state.drawers * 2;
    const drawerSlidesPrice = drawerSlidesCount * 400;

    const fittingsTotal = handlePrice + hingesPrice + drawerSlidesPrice;

    // Ящики
    const drawerPrice = state.drawers * 1200;

    return {
        body: { area: bodyArea_m2.toFixed(2), price: bodyPrice.toFixed(0) },
        facade: { area: facadeArea_m2.toFixed(2), price: facadePrice.toFixed(0) },
        shelves: { count: state.shelves, price: shelfPrice.toFixed(0) },
        drawers: { count: state.drawers, price: drawerPrice.toFixed(0) },
        handles: { count: handleCount, price: handlePrice.toFixed(0) },
        hinges: { count: hingesCount, price: hingesPrice.toFixed(0) },
        slides: { count: drawerSlidesCount, price: drawerSlidesPrice.toFixed(0) },
        back: { area: backArea_m2.toFixed(2), price: backPrice.toFixed(0) },
        total: (bodyPrice + facadePrice + shelfPrice + fittingsTotal + drawerPrice + backPrice).toFixed(0)
    };
}
```

**Step 2: Добавить HTML для сметы**

После `summary-card` добавить:

```html
<div class="estimation-card" id="estimation-card">
    <div class="estimation-header" onclick="toggleEstimation()">
        <span>📋 Детальная смета</span>
        <i class="fa fa-chevron-down" id="estimation-toggle"></i>
    </div>
    <div class="estimation-content" id="estimation-content" style="display: none;">
        <div class="estimation-list" id="estimation-list">
            <!-- Заполняется через JS -->
        </div>
    </div>
</div>
```

**Step 3: Добавить CSS для сметы**

```css
.estimation-card {
    margin-top: 15px;
    background: #fff;
    border: 1px solid var(--border);
    border-radius: 8px;
    overflow: hidden;
}

.estimation-header {
    padding: 12px 15px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    font-weight: 600;
    background: #f8fafc;
    transition: 0.2s;
}

.estimation-header:hover {
    background: #f1f5f9;
}

.estimation-content {
    padding: 15px;
    animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
    from { opacity: 0; max-height: 0; }
    to { opacity: 1; max-height: 500px; }
}

.estimation-list {
    font-size: 0.85rem;
    color: var(--text-light);
}

.estimation-item {
    display: flex;
    justify-content: space-between;
    padding: 6px 0;
    border-bottom: 1px dashed #e2e8f0;
}

.estimation-item:last-child {
    border-bottom: none;
    font-weight: 600;
    color: var(--text-main);
    padding-top: 10px;
    margin-top: 5px;
}
```

**Step 4: Добавить функции для отображения сметы**

```javascript
function toggleEstimation() {
    const content = document.getElementById('estimation-content');
    const toggle = document.getElementById('estimation-toggle');

    if (content.style.display === 'none') {
        content.style.display = 'block';
        toggle.classList.remove('fa-chevron-down');
        toggle.classList.add('fa-chevron-up');
        updateEstimation();
    } else {
        content.style.display = 'none';
        toggle.classList.remove('fa-chevron-up');
        toggle.classList.add('fa-chevron-down');
    }
}

function updateEstimation() {
    const details = calculateDetails();
    const list = document.getElementById('estimation-list');

    const items = [
        `Корпус ЛДСП (белый): ${details.body.area} м²`,
        `Фасады: ${details.facade.area} м²`,
        `Задняя стенка: ${details.back.area} м²`,
        `Полки: ${details.shelves.count} шт`,
        `Ящики: ${details.drawers.count} шт`,
        `Ручки: ${details.handles.count} шт`,
        `Петли: ${details.hinges.count} шт`,
        `Направляющие: ${details.slides.count} пар`
    ];

    list.innerHTML = items.map((item, i) => {
        const values = Object.values(details);
        return `<div class="estimation-item">
            <span>${item}</span>
            <span>${values[i].price} ₽</span>
        </div>`;
    }).join('') + `<div class="estimation-item">
        <span>Итого по смете:</span>
        <span>${details.total} ₽</span>
    </div>`;
}
```

**Step 5: Обновить `updateProject`**

Добавить вызов `updateEstimation()` в конец функции:

```javascript
function updateProject() {
    // ... существующий код ...
    calculatePrice();
    drawVisualization();
    updateEstimation(); // Добавить
}
```

**Step 6: Протестировать**

Нажать "Детальная смета" — должен раскрыться список с детализацией.

**Step 7: Commit**

```bash
git add furniture-calculator-pro.html
git commit -m "feat: add detailed estimation breakdown"
```

---

### Task 7: Добавить автосохранение в LocalStorage

**Files:**
- Modify: `/Users/antonfedorov/furniture-calculator-pro.html`

**Step 1: Добавить функции сохранения/загрузки**

```javascript
// --- LocalStorage ---
const STORAGE_KEY = 'furniture_calc_state';

function saveState() {
    const saveData = {
        product: state.product,
        width: state.width,
        height: state.height,
        depth: state.depth,
        bodyMat: state.bodyMat,
        facadeColor: state.facadeColor,
        facadeName: state.facadeName,
        hasFrame: state.hasFrame,
        shelves: state.shelves,
        drawers: state.drawers,
        premiumFittings: state.premiumFittings
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
}

function loadState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        const data = JSON.parse(saved);

        if (data.product) {
            state.product = data.product;
            document.getElementById('project-title').textContent = data.product;
        }

        if (data.width) {
            state.width = data.width;
            document.getElementById('input-width').value = data.width;
        }
        // ... аналогично для остальных полей ...

        calculatePrice();
        drawVisualization();
    }
}
```

**Step 2: Добавить вызов saveState в updateProject**

```javascript
function updateProject() {
    // ... существующий код ...
    calculatePrice();
    drawVisualization();
    updateEstimation();
    saveState(); // Добавить
}
```

**Step 3: Загружать состояние при инициализации**

В `window.onload` добавить:

```javascript
window.onload = function() {
    loadState();
    updateProject();
    initParallax();
    window.addEventListener('resize', drawVisualization);
};
```

**Step 4: Протестировать**

Изменить параметры, обновить страницу — состояние должно восстановиться.

**Step 5: Commit**

```bash
git add furniture-calculator-pro.html
git commit -m "feat: add LocalStorage autosave"
```

---

### Task 8: Финальное тестирование и полировка

**Files:**
- Modify: `/Users/antonfedorov/furniture-calculator-pro.html`

**Step 1: Проверить все анимации**

- [ ] Параллакс работает при движении мыши
- [ ] Кнопка вращения включает/выключает эффект
- [ ] Кнопка анимации показывает наполнение
- [ ] Переходы между шагами плавные
- [ ] Цена анимируется при изменении
- [ ] Смета раскрывается/скрывается

**Step 2: Проверить расчёты**

- [ ] Цена рассчитывается корректно
- [ ] Смета показывает правильные цифры
- [ ] Скидка применяется при > 50000₽

**Step 3: Проверить адаптивность**

Открыть на мобильном размере (эмуляция в DevTools):
- [ ] Визуализация наверху
- [ ] Панели в одну колонку
- [ ] Параллакс отключен или упрощён

**Step 4: Финальный commit**

```bash
git add furniture-calculator-pro.html
git commit -m "polish: final improvements and testing complete"
```

---

## Итоговая структура файла

```
furniture-calculator-pro.html
├── <head>
│   ├── <style>
│   │   ├── Base styles
│   │   ├── 3D parallax styles
│   │   ├── Animation keyframes
│   │   ├── Step transitions
│   │   └── Estimation styles
│   └── </style>
├── <body>
│   ├── .app-container
│   │   ├── .controls-panel
│   │   └── .preview-panel
│   │       ├── #preview-container
│   │       │   └── #cabinet-wrapper
│   │       │       └── canvas#vizCanvas
│   │       │       └── .view-controls
│   │       ├── .summary-card
│   │       └── .estimation-card
│   └── <script>
│       ├── State
│       ├── Navigation
│       ├── Logic & Calculations
│       │   ├── calculateDetails()
│       │   ├── calculatePrice()
│       │   └── updateEstimation()
│       ├── Visualization
│       │   ├── drawVisualization()
│       │   ├── animatePrice()
│       │   └── initParallax()
│       ├── Actions
│       └── Storage
│           └── saveState() / loadState()
```

---

**Готово к реализации!**

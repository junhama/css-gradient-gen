/* CSS Gradient Generator */
(() => {
    'use strict';

    const gradientTypeSelect = document.getElementById('gradient-type');
    const angleInput = document.getElementById('angle');
    const angleValueSpan = document.getElementById('angle-value');
    const radialShapeSelect = document.getElementById('radial-shape');
    const radialControlsDiv = document.getElementById('radial-controls');
    const colorStopsDiv = document.getElementById('color-stops');
    const addStopBtn = document.getElementById('add-stop');
    const copyBtn = document.getElementById('copy-btn');
    const copyCodeBtn = document.getElementById('copy-code-btn');
    const gradientPreview = document.getElementById('gradient-preview');
    const cssOutput = document.getElementById('css-output');

    // State
    let state = {
        type: 'linear', // 'linear' or 'radial'
        angle: 0, // degrees
        shape: 'circle', // 'circle' or 'ellipse'
        stops: [
            { color: '#ffffff', position: 0 },
            { color: '#000000', position: 100 }
        ]
    };

    // Initialize
    function init() {
        renderStops();
        updatePreview();
        bindEvents();
    }

    function bindEvents() {
        gradientTypeSelect.addEventListener('change', () => {
            state.type = gradientTypeSelect.value;
            // Show/hide angle/radial controls
            angleInput.parentElement.style.display = state.type === 'linear' ? 'block' : 'none';
            radialControlsDiv.style.display = state.type === 'radial' ? 'block' : 'none';
            updatePreview();
        });

        angleInput.addEventListener('input', () => {
            state.angle = parseInt(angleInput.value, 10);
            angleValueSpan.textContent = state.angle + 'deg';
            updatePreview();
        });

        radialShapeSelect.addEventListener('change', () => {
            state.shape = radialShapeSelect.value;
            updatePreview();
        });

        addStopBtn.addEventListener('click', addColorStop);

        copyBtn.addEventListener('click', copyCss);
        copyCodeBtn.addEventListener('click', copyCss);

        // Listen for changes in color stops via event delegation
        colorStopsDiv.addEventListener('input', (e) => {
            if (e.target.matches('.color-stop input[type="color"], .color-stop input[type="number"]')) {
                updateStopFromElement(e.target);
                updatePreview();
            }
        });

        colorStopsDiv.addEventListener('click', (e) => {
            if (e.target.matches('.color-stop button')) {
                const stopEl = e.target.closest('.color-stop');
                const index = Array.from(colorStopsDiv.children).indexOf(stopEl);
                if (index !== -1) {
                    removeColorStop(index);
                }
            }
        });
    }

    function renderStops() {
        // Clear existing
        colorStopsDiv.innerHTML = '';
        state.stops.forEach((stop, index) => {
            const stopEl = document.createElement('div');
            stopEl.className = 'color-stop';
            stopEl.innerHTML = `
                <input type="color" value="${stop.color}">
                <input type="number" min="0" max="100" value="${stop.position}" placeholder="%">
                <button ${state.stops.length <= 2 ? 'disabled' : ''}>−</button>
            `;
            // Disable remove button if only 2 stops left
            if (state.stops.length <= 2) {
                stopEl.querySelector('button').disabled = true;
            }
            colorStopsDiv.appendChild(stopEl);
        });
    }

    function addColorStop() {
        // Add a new stop in the middle
        const newStop = { color: '#ff0000', position: 50 };
        state.stops.push(newStop);
        state.stops.sort((a, b) => a.position - b.position);
        renderStops();
        updatePreview();
    }

    function removeColorStop(index) {
        if (state.stops.length <= 2) return; // Keep at least 2 stops
        state.stops.splice(index, 1);
        renderStops();
        updatePreview();
    }

    function updateStopFromElement(input) {
        const stopEl = input.closest('.color-stop');
        const index = Array.from(colorStopsDiv.children).indexOf(stopEl);
        if (index === -1) return;
        const stop = state.stops[index];
        if (input.type === 'color') {
            stop.color = input.value;
        } else if (input.type === 'number') {
            let val = parseInt(input.value, 10);
            if (isNaN(val)) val = 0;
            if (val < 0) val = 0;
            if (val > 100) val = 100;
            stop.position = val;
            input.value = val; // clamp
        }
        // Re-sort by position
        state.stops.sort((a, b) => a.position - b.position);
        renderStops();
    }

    function updatePreview() {
        // Build gradient string
        let gradientCss = '';
        if (state.type === 'linear') {
            gradientCss = `linear-gradient(${state.angle}deg, `;
        } else {
            gradientCss = `radial-gradient(${state.shape} at center, `;
        }
        const stopStrings = state.stops.map(s => `${s.color} ${s.position}%`);
        gradientCss += stopStrings.join(', ') + ')';
        // Apply to preview
        gradientPreview.style.background = gradientCss;
        // Update code output
        cssOutput.textContent = `background: ${gradientCss};`;
        // Also output with vendor prefixes? Not needed for modern browsers.
    }

    function copyCss() {
        const css = cssOutput.textContent;
        navigator.clipboard.writeText(css).then(() => {
            // Show temporary feedback
            const originalText = copyBtn.textContent;
            copyBtn.textContent = 'コピー済み!';
            setTimeout(() => {
                copyBtn.textContent = originalText;
            }, 1500);
        }).catch(err => {
            console.error('Clipboard write failed', err);
            alert('コピーに失敗しました');
        });
    }

    // Initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
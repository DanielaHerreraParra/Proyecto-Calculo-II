// Datos reales simulados por estación
const stationData = {
    portal_norte: [100, 240, 310, 150, 80],
    calle_100: [60, 130, 220, 280, 190],
    heroes: [120, 280, 360, 210, 130]
};

const labels = ['06:00', '07:00', '08:00', '09:00', '10:00'];
let myChart;
const ctx = document.getElementById('mainChart').getContext('2d');

function cambiarEstacion() {
    const station = document.getElementById('stationSelect').value;
    const data = stationData[station];
    
    document.getElementById('stationTitle').innerText = `Estación: ${station.replace('_', ' ').toUpperCase()}`;
    
    // Resetear a modo Monitor
    irAMonitor();
    
    // Generar Inputs
    const grid = document.getElementById('inputGrid');
    grid.innerHTML = '';
    data.forEach((val, i) => {
        grid.innerHTML += `
            <div class="in-box">
                <span>${labels[i]}</span>
                <input type="number" value="${val}" class="flow-input" onchange="actualizarGrafica()">
            </div>
        `;
    });

    actualizarGrafica();
}

function actualizarGrafica() {
    const inputs = document.querySelectorAll('.flow-input');
    const values = Array.from(inputs).map(i => parseFloat(i.value) || 0);

    if (myChart) myChart.destroy();

    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(59, 130, 246, 0.4)');
    gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');

    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                borderColor: '#3b82f6',
                borderWidth: 3,
                backgroundColor: gradient,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        }
    });
}

function irAMonitor() {
    // UI Updates
    document.getElementById('nav-realtime').classList.add('active');
    document.getElementById('nav-integral').classList.remove('active');
    document.getElementById('viewSubtitle').innerText = "Panel de control de flujo en vivo";
    document.getElementById('statusMessage').innerHTML = "<p>Modifique los valores para simular cambios.</p>";
    document.getElementById('integralDisplay').innerText = "0";
    
    // Habilitar Inputs
    document.querySelectorAll('.flow-input').forEach(i => i.disabled = false);
}

function ejecutarAnalisisHistorico() {
    // UI Updates
    document.getElementById('nav-realtime').classList.remove('active');
    document.getElementById('nav-integral').classList.add('active');
    document.getElementById('viewSubtitle').innerText = "Análisis de Integral Definida (Área bajo la curva)";
    
    // 1. Obtener datos
    const inputs = document.querySelectorAll('.flow-input');
    const y = Array.from(inputs).map(i => parseFloat(i.value) || 0);
    
    // 2. Cálculo Integral (Regla del Trapecio)
    // h = 60 minutos entre cada punto
    const h = 60;
    let total = 0;
    for (let i = 0; i < y.length - 1; i++) {
        total += ((y[i] + y[i + 1]) / 2) * h;
    }

    // 3. Mostrar Resultado con animación
    document.getElementById('integralDisplay').innerText = Math.round(total).toLocaleString();
    
    document.getElementById('statusMessage').innerHTML = `
        <p style="color: #3b82f6; font-weight: bold;">Análisis completado.</p>
        <small>Se utilizó la Regla del Trapecio para aproximar el flujo total.</small>
    `;

    // Deshabilitar inputs para "congelar" el histórico
    inputs.forEach(i => i.disabled = true);
}

// Carga inicial
cambiarEstacion();
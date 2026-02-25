// script.js
// Data for Chart and Table
const sampleData = [
    { id: "S01", hours: 1, sgpa: 9.5, status: "Excellent" },
    { id: "S02", hours: 2, sgpa: 9.0, status: "Excellent" },
    { id: "S03", hours: 3, sgpa: 8.5, status: "Excellent" },
    { id: "S04", hours: 4, sgpa: 8.0, status: "Good" },
    { id: "S05", hours: 5, sgpa: 7.5, status: "Good" },
    { id: "S06", hours: 6, sgpa: 7.0, status: "Good" },
    { id: "S07", hours: 7, sgpa: 6.5, status: "Average" },
    { id: "S08", hours: 8, sgpa: 6.0, status: "Average" },
    { id: "S09", hours: 9, sgpa: 5.5, status: "Needs Improvement" },
    { id: "S10", hours: 10, sgpa: 5.0, status: "Needs Improvement" },
];

document.addEventListener("DOMContentLoaded", () => {
    initParticles();
    populateTable();
    initChart();
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('.nav-links a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
    
    const predictBtn = document.getElementById('predictBtn');
    predictBtn.addEventListener('click', handlePrediction);
});

// Particles System (Anti-Gravity Floating Particles)
function initParticles() {
    const canvas = document.getElementById("particleCanvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particlesArray = [];
    const numberOfParticles = 80;

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.4 - 0.2; // Slow drifting
            this.speedY = Math.random() * 0.4 - 0.2;
            this.color = Math.random() > 0.5 ? 'rgba(0, 229, 255, 0.6)' : 'rgba(176, 38, 255, 0.6)'; // Blue & Purple
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Screen wrap
            if(this.x < 0) this.x = canvas.width;
            if(this.x > canvas.width) this.x = 0;
            if(this.y < 0) this.y = canvas.height;
            if(this.y > canvas.height) this.y = 0;
        }
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
            particlesArray[i].draw();
            // Network lines connecting nearby particles
            for(let j = i; j < particlesArray.length; j++){
                const dx = particlesArray[i].x - particlesArray[j].x;
                const dy = particlesArray[i].y - particlesArray[j].y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if(dist < 120) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(255,255,255, ${0.1 - dist/1200})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                    ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }
    animate();

    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// Populate Dataset Table
function populateTable() {
    const tbody = document.getElementById('dataTableBody');
    tbody.innerHTML = '';
    
    sampleData.forEach(row => {
        let statusClass = '';
        if (row.status === 'Excellent') statusClass = 'neon-green';
        else if (row.status === 'Good') statusClass = 'neon-blue';
        else if (row.status === 'Average') statusClass = 'neon-purple';
        else statusClass = 'neon-red';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.id}</td>
            <td>${row.hours}</td>
            <td>${row.sgpa.toFixed(2)}</td>
            <td class="${statusClass}">${row.status}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Chart.js Implementation (Linear Validation)
function initChart() {
    const ctx = document.getElementById('trendChart').getContext('2d');
    
    const xData = sampleData.map(d => d.hours);
    const yData = sampleData.map(d => d.sgpa);

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: xData,
            datasets: [{
                label: 'SGPA Trend via Linear Decay',
                data: yData,
                borderColor: '#00e5ff',
                backgroundColor: 'rgba(0, 229, 255, 0.1)',
                borderWidth: 3,
                tension: 0.1, // Slight curve for smoothness
                fill: true,
                pointBackgroundColor: '#b026ff',
                pointBorderColor: '#fff',
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#e0e0e0', font: { family: 'Rajdhani', size: 14 } } }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Screen Time (Hours)', color: '#a0a0a0', font: { size: 14 } },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#e0e0e0' }
                },
                y: {
                    title: { display: true, text: 'Predicted SGPA', color: '#a0a0a0', font: { size: 14 } },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: { color: '#e0e0e0' }
                }
            }
        }
    });
}

// Handle Prediction (AJAX)
async function handlePrediction() {
    const screenTimeInput = document.getElementById('screenTime').value;
    const loader = document.getElementById('loader');
    const sgpaOutput = document.getElementById('sgpaOutput');
    const statusOutput = document.getElementById('statusOutput');
    const gaugeBar = document.getElementById('gaugeBar');
    const alertBox = document.getElementById('alertBox');
    
    if (screenTimeInput === '') {
        alert("Please enter a valid screen time in hours.");
        return;
    }

    const value = parseFloat(screenTimeInput);
    if (value < 0 || value > 10) {
        alert("Please enter a value between 0 and 10.");
        return;
    }

    // Show Loader UI
    loader.classList.remove('hidden');
    sgpaOutput.innerText = '--';
    statusOutput.innerText = 'Calculating...';
    gaugeBar.style.width = '0%';
    alertBox.classList.add('hidden');

    try {
        const response = await fetch('/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ screen_time: value })
        });

        const data = await response.json();
        
        // Hide Loader
        loader.classList.add('hidden');

        if (response.ok) {
            // Animate Number count up
            animateValue(sgpaOutput, 0, data.predicted_sgpa, 1000);
            
            // Wait for numbers to finish before showing status
            setTimeout(() => {
                statusOutput.innerHTML = `${data.badge} ${data.status}`;
                
                // Clear previous classes
                sgpaOutput.className = 'sgpa-value';
                statusOutput.className = 'status-display';

                let perc = (data.predicted_sgpa / 10) * 100;
                gaugeBar.style.width = `${perc}%`;

                // Status Theme coloring
                if (data.status === 'Excellent') {
                    sgpaOutput.classList.add('neon-green');
                    statusOutput.style.color = 'var(--neon-green)';
                    statusOutput.style.borderBottom = '2px solid var(--neon-green)';
                } else if (data.status === 'Good') {
                    sgpaOutput.classList.add('neon-blue');
                    statusOutput.style.color = 'var(--neon-blue)';
                    statusOutput.style.borderBottom = '2px solid var(--neon-blue)';
                } else if (data.status === 'Average') {
                    sgpaOutput.classList.add('neon-purple');
                    statusOutput.style.color = 'var(--neon-purple)';
                    statusOutput.style.borderBottom = '2px solid var(--neon-purple)';
                } else {
                    sgpaOutput.classList.add('neon-red');
                    statusOutput.style.color = 'var(--neon-red)';
                    statusOutput.style.borderBottom = '2px solid var(--neon-red)';
                }

                // Alert Logic
                if (value > 5) {
                    document.getElementById('alertMessage').innerText = `Warning: ${value} hours of screen time heavily degrades academic momentum and eye health!`;
                    alertBox.classList.remove('hidden');
                }
            }, 1000);
            
        } else {
            alert(data.error);
        }
    } catch (error) {
        loader.classList.add('hidden');
        alert("Server Error. Please ensure Flask backend is running.");
    }
}

// Helper to animate numbers dynamically
function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = (progress * (end - start) + start).toFixed(2);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

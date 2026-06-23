document.addEventListener("DOMContentLoaded", function () {

    // =========================
    // THEME SYSTEM (FIXED)
    // =========================
    const theme = localStorage.getItem("theme");

    if (theme === "dark") {
        document.body.classList.add("dark-theme");
    }

    window.toggleTheme = function () {
        document.body.classList.toggle("dark-theme");

        if (document.body.classList.contains("dark-theme")) {
            localStorage.setItem("theme", "dark");
        } else {
            localStorage.setItem("theme", "light");
        }
    };

    // =========================
    // DASHBOARD CHARTS
    // =========================
    if (document.getElementById('contractChart')) {

        const layout = {
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            font: { color: '#94a3b8' },
            margin: { t: 20, b: 20, l: 40, r: 20 },
            height: 250
        };

        Plotly.newPlot('contractChart', [{
            values: [42, 25, 33],
            labels: ['Month-to-Month', 'One Year', 'Two Year'],
            type: 'pie'
        }], layout);

        Plotly.newPlot('internetChart', [{
            x: ['Fiber Optic', 'DSL', 'None'],
            y: [1200, 800, 200],
            type: 'bar'
        }], layout);

        Plotly.newPlot('revenueTrendChart', [{
            x: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            y: [40, 45, 42, 50, 48, 55],
            type: 'scatter',
            mode: 'lines+markers'
        }], layout);

        Plotly.newPlot('tenureChart', [{
            x: [1, 10, 20, 30, 40, 50],
            y: [500, 300, 200, 150, 250, 400],
            type: 'bar'
        }], layout);
    }

    // =========================
    // LOAD MODEL METRICS
    // =========================
    if (document.getElementById("rocCurve")) {

        fetch("/api/model-metrics")
            .then(res => res.json())
            .then(data => {

                Plotly.newPlot("rocCurve", [{
                    x: data.roc.fpr,
                    y: data.roc.tpr,
                    type: "scatter",
                    mode: "lines"
                }]);

                Plotly.newPlot("confusionMatrix", [{
                    z: data.confusion_matrix,
                    type: "heatmap"
                }]);

                const features = Object.keys(data.feature_importance);
                const values = Object.values(data.feature_importance);

                Plotly.newPlot("featureImportance", [{
                    x: values,
                    y: features,
                    type: "bar",
                    orientation: "h"
                }]);
            });
    }

    // =========================
    // PREDICTION LOGIC
    // =========================
    const predForm = document.getElementById('predictionForm');

    if (predForm) {
        predForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const formData = new FormData(predForm);

            const response = await fetch('/api/predict', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.error) {
                alert(result.error);
                return;
            }

            document.getElementById('resultContainer').classList.remove('d-none');
            document.getElementById('probabilityText').innerText = result.probability + '%';

            const badge = document.getElementById('riskBadge');
            badge.innerText = result.risk_level;
            badge.className = 'badge p-2 px-4 mb-3 ' + result.badge_class;

            // Gauge
            Plotly.newPlot('riskMeter', [{
                domain: { x: [0, 1], y: [0, 1] },
                value: result.probability,
                type: "indicator",
                mode: "gauge+number",
                gauge: {
                    axis: { range: [0, 100] },
                    bar: { color: result.probability > 70 ? "#ef4444" : "#06b6d4" }
                }
            }]);

            // Recommendations
            const recList = document.getElementById('recommendationsList');
            recList.innerHTML = '';

            let recs = [];

            if (result.probability > 70) {
                recs = [
                    "Priority retention call",
                    "Offer discount plan"
                ];
            } else if (result.probability > 40) {
                recs = [
                    "Send engagement email",
                    "Promote support services"
                ];
            } else {
                recs = [
                    "Upsell premium plans",
                    "Maintain engagement"
                ];
            }

            recs.forEach(r => {
                recList.innerHTML += `
                    <div class="d-flex mb-2">
                        <i class="bi bi-check2-circle text-info me-2"></i>
                        <span class="text-secondary small">${r}</span>
                    </div>`;
            });

        });
    }

});
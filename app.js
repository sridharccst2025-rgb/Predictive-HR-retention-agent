document.addEventListener('DOMContentLoaded', () => {
    initDashboard();
});

let currentEmployeeState = [];

function initDashboard() {
    // Clone data so we can mutate risk levels
    currentEmployeeState = JSON.parse(JSON.stringify(window.mockEmployees));
    
    // Initial Render
    renderTable(currentEmployeeState);
    updateKPIs();

    // Search functionality
    document.getElementById('search-input').addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = currentEmployeeState.filter(emp => 
            emp.name.toLowerCase().includes(term) || 
            emp.role.toLowerCase().includes(term)
        );
        renderTable(filtered);
    });

    // Navigation Active State & Routing Handling
    const navItems = document.querySelectorAll('.nav-item');
    const pageViews = document.querySelectorAll('.page-view');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault(); // Prevent standard anchor scroll
            
            // 1. Update Active Nav Link
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');

            // 2. View Switching Logic
            const targetId = this.getAttribute('href').substring(1); // e.g. "strategies"
            
            pageViews.forEach(view => {
                if (view.id === targetId) {
                    view.classList.remove('hidden');
                } else {
                    view.classList.add('hidden');
                }
            });
        });
    });
}

function updateKPIs() {
    const totalEl = document.getElementById('kpi-total');
    const highRiskEl = document.getElementById('kpi-high-risk');

    if (totalEl) {
        totalEl.textContent = currentEmployeeState.length;
    }
    if (highRiskEl) {
        const highRiskCount = currentEmployeeState.filter(emp => emp.riskLevel === 'High').length;
        highRiskEl.textContent = highRiskCount;
    }
}

function renderTable(employees) {
    const tbody = document.getElementById('employee-tbody');
    tbody.innerHTML = '';

    // 1. Define priority mapping
    const riskPriority = {
        'High': 1,
        'Medium': 2,
        'Low': 3,
        'Pending AI': 4
    };

    // 2. Sort array based on risk priority dynamically
    employees.sort((a, b) => {
        const priorityA = riskPriority[a.riskLevel || 'Pending AI'];
        const priorityB = riskPriority[b.riskLevel || 'Pending AI'];
        return priorityA - priorityB;
    });

    // 3. Map sorted data to HTML table dynamically
    employees.forEach(emp => {
        const riskLevel = emp.riskLevel || 'Pending AI';
        const riskClass = riskLevel.toLowerCase().replace(' ', '-');
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <div class="user-cell">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=${emp.avatarBg}&color=fff" alt="${emp.name}" class="avatar">
                    <div class="user-cell-info">
                        <strong>${emp.name}</strong>
                        <span>${emp.department}</span>
                    </div>
                </div>
            </td>
            <td>${emp.role}</td>
            <td>${emp.experience}</td>
            <td>${emp.performance} / 5</td>
            <td>${emp.engagement} / 10</td>
            <td><span class="badge ${riskClass === 'pending-ai' ? '' : riskClass}">${riskLevel}</span></td>
            <td>
                <button class="btn btn-secondary" onclick="window.viewEmployee('${emp.id}')">
                    <i class="fa-solid fa-microchip"></i> Agent View
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Global functions for inline HTML events
window.runBatchAnalysis = async function() {
    const btn = document.querySelector('.table-actions .btn-primary');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Analyzing...';
    btn.disabled = true;

    for (let emp of currentEmployeeState) {
        const result = await window.HRAgent.analyzeEmployee(emp);
        emp.riskLevel = result.riskLevel;
        emp.agentResult = result;
    }

    renderTable(currentEmployeeState);
    updateKPIs();
    updateGlobalStrategies();
    
    btn.innerHTML = '<i class="fa-solid fa-check"></i> Analysis Complete';
    setTimeout(() => {
        btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Run AI Analysis';
        btn.disabled = false;
    }, 2000);
};

function updateGlobalStrategies() {
    const container = document.getElementById('global-strategies-container');
    if (!container) return;

    let allStratsHTML = '';

    currentEmployeeState.forEach(emp => {
        if (emp.agentResult && emp.agentResult.strategies && emp.agentResult.riskLevel !== 'Low') {
            const strats = emp.agentResult.strategies.map(strat => `
                <div class="strategy-card glass-panel" style="margin-bottom: 8px;">
                    <h4 style="margin-bottom: 4px;">${strat.icon} ${strat.title}</h4>
                    <p style="font-size: 0.85rem; color: var(--text-muted);">${strat.desc}</p>
                </div>
            `).join('');
            
            if (strats) {
                allStratsHTML += `
                    <div style="margin-bottom: 24px; padding: 16px; border: 1px solid var(--border-glass); border-radius: 8px; background: rgba(0,0,0,0.1);">
                        <h4 style="color: var(--text-main); margin-bottom: 12px; font-weight: 500;">Strategies for ${emp.name} (${emp.agentResult.riskLevel} Risk)</h4>
                        <div class="strategy-cards">${strats}</div>
                    </div>
                `;
            }
        }
    });

    if (allStratsHTML) {
        container.innerHTML = allStratsHTML;
    } else {
        container.innerHTML = '<p class="text-muted">No high-priority strategies generated yet. Run AI Analysis to generate.</p>';
    }
}

window.shareDashboard = async function() {
    const shareData = {
        title: 'HR Retention Agent',
        text: 'Review the latest AI-Powered HR Analytics Dashboard!',
        url: window.location.href
    };

    try {
        // Try to use the modern Native Web Share API (mobile & modern browsers)
        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            // Fallback: Copy to clipboard!
            await navigator.clipboard.writeText(shareData.url);
            
            // Temporary button text update to show success
            const btn = document.querySelector('.header-actions .btn-secondary');
            if (btn) {
                const originalHTML = btn.innerHTML;
                btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
                setTimeout(() => btn.innerHTML = originalHTML, 2000);
            } else {
                alert("Dashboard link copied to clipboard!");
            }
        }
    } catch (err) {
        console.warn('Share operation cancelled or failed:', err);
    }
};

window.exportReport = function() {
    if (currentEmployeeState.length === 0) return alert("No data available to export.");

    // Create CSV Headers
    const headers = ["Employee ID", "Name", "Department", "Role", "Tenure (Yrs)", "Performance", "Engagement", "Risk Level"];
    
    // Create CSV Rows
    const rows = currentEmployeeState.map(emp => [
        emp.id, 
        `"${emp.name}"`, 
        `"${emp.department}"`, 
        `"${emp.role}"`, 
        emp.experience, 
        emp.performance, 
        emp.engagement, 
        emp.riskLevel || 'Pending AI'
    ]);
    
    // Combine to String
    const csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(",") + "\n" 
        + rows.map(r => r.join(",")).join("\n");

    // Native Browser Download Trigger
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `HR_Risk_Report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link); // Required for Firefox
    
    link.click(); // Trigger execution
    document.body.removeChild(link);
};

window.viewEmployee = async function(id) {
    const emp = currentEmployeeState.find(e => e.id === id);
    if (!emp) return;

    const modalBody = document.getElementById('modal-body-content');
    if (!modalBody) return;
    
    // Show Loading Skeleton
    modalBody.innerHTML = `
        <div class="profile-header">
            <div class="profile-avatar" style="background: rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; font-size: 2rem; width: 100px; height: 100px; border-radius: 50%;">
               <i class="fa-solid fa-spinner fa-spin"></i>
            </div>
            <div class="profile-info">
                <h2>Analyzing ${emp.name}...</h2>
                <p>Agent is crunching ${emp.experience} years of HR data</p>
            </div>
        </div>
    `;
    
    window.openModal();

    const result = await window.HRAgent.analyzeEmployee(emp);
    emp.riskLevel = result.riskLevel || 'Low'; 
    emp.agentResult = result;
    
    // Render updated table AND kpis after analysis
    renderTable(currentEmployeeState);
    updateKPIs();

    // Render result securely
    const riskLabel = emp.riskLevel;
    const badgeClass = riskLabel === 'High' ? 'high' : (riskLabel === 'Medium' ? 'medium' : 'low');
    
    let thoughtsHtml = (result.thoughts || []).map(thought => `
        <div class="thought-step animate-fade-in-left">
            <div class="step-icon">${thought.icon}</div>
            <div class="step-content">
                <strong>${thought.title}</strong>
                <p>${thought.desc}</p>
            </div>
        </div>
    `).join('');

    let strategiesHtml = '';
    let strategiesContainer = '';

    if (result.strategies && result.strategies.length > 0) {
        strategiesHtml = result.strategies.map(strat => `
            <div class="strategy-card animate-fade-in-up">
                <h4>${strat.icon} ${strat.title}</h4>
                <p style="font-size: 0.85rem; color: var(--text-muted); line-height: 1.4;">${strat.desc}</p>
            </div>
        `).join('');

        strategiesContainer = `
            <div style="margin-top: 32px;" class="animate-fade-in-up" style="animation-delay: 0.4s;">
                <h3 style="margin-bottom: 12px; font-size: 1.1rem;"><i class="fa-solid fa-bullseye var-blue"></i> Generated Retention Strategies</h3>
                <div class="strategy-cards">
                    ${strategiesHtml}
                </div>
            </div>
        `;
    }

    modalBody.innerHTML = `
        <div class="profile-header animate-fade-in-down">
            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=${emp.avatarBg || '3b82f6'}&color=fff&size=100" class="profile-avatar">
            <div class="profile-info">
                <h2>${emp.name} <span class="badge ${badgeClass}" style="margin-left: 12px; font-size: 0.8rem; vertical-align: middle;">${riskLabel} Risk</span></h2>
                <p>${emp.role} • ${emp.department} Dept • ${emp.experience} yrs tenure</p>
            </div>
        </div>

        <div class="agent-reasoning-block animate-fade-in-left" style="animation-delay: 0.2s;">
            <div class="agent-header">
                <i class="fa-solid fa-bolt"></i> Agent Reasoning Trace
            </div>
            <div class="thought-flow">
                ${thoughtsHtml}
            </div>
        </div>
        ${strategiesContainer}
    `;
};

window.openModal = function() {
    document.getElementById('employee-modal').classList.remove('hidden');
    // slight delay to allow display:block to apply before animation
    setTimeout(() => {
        document.getElementById('employee-modal').classList.add('active');
    }, 10);
};

window.closeModal = function() {
    document.getElementById('employee-modal').classList.remove('active');
    setTimeout(() => {
        document.getElementById('employee-modal').classList.add('hidden');
    }, 300); // Wait for transition
};

// Close modal on outside click
document.getElementById('employee-modal').addEventListener('click', (e) => {
    if(e.target === document.getElementById('employee-modal')) {
        window.closeModal();
    }
});

// Settings Logic
window.saveSettings = function() {
    const highRisk = parseInt(document.getElementById('setting-high-risk').value);
    const medRisk = parseInt(document.getElementById('setting-med-risk').value);
    const compWeight = parseInt(document.getElementById('setting-comp-weight').value);
    const commuteWeight = parseInt(document.getElementById('setting-commute-weight').value);

    if (isNaN(highRisk) || isNaN(medRisk) || isNaN(compWeight) || isNaN(commuteWeight)) {
        return alert("Please enter valid numbers for all fields.");
    }

    if (medRisk >= highRisk) {
        return alert("Medium Risk threshold must be lower than High Risk threshold.");
    }

    // Update the live Agent Settings
    window.AGENT_SETTINGS.highRiskThreshold = highRisk;
    window.AGENT_SETTINGS.mediumRiskThreshold = medRisk;
    window.AGENT_SETTINGS.compensationWeight = compWeight;
    window.AGENT_SETTINGS.commuteWeight = commuteWeight;

    const btn = document.querySelector('#settings .btn-primary');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = '<i class="fa-solid fa-check"></i> Saved Successfully!';
    btn.disabled = true;
    
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }, 2000);
};

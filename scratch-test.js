const fs = require('fs');

// Mock DOM
const domElements = {};
global.document = {
    addEventListener: () => {},
    getElementById: (id) => domElements[id] || (domElements[id] = { 
        classList: { 
            has: () => false, 
            add: () => {}, 
            remove: () => {} 
        }, 
        innerHTML: '',
        addEventListener: () => {}
    }),
    querySelectorAll: () => [],
    querySelector: () => ({ disabled: false, innerHTML: '' }),
    createElement: () => ({ innerHTML: '' })
};
global.window = {};

// Load agent
eval(fs.readFileSync('./js/agent.js', 'utf8'));

// Load data
eval(fs.readFileSync('./js/data.js', 'utf8'));

// Load app
eval(fs.readFileSync('./js/app.js', 'utf8'));

// Try executing viewEmployee
(async () => {
    try {
        console.log("Initializing dashboard...");
        initDashboard();
        console.log("Dashboard initialized. Calling viewEmployee('E001')...");
        
        await window.viewEmployee("E001");
        console.log("Successfully ran viewEmployee");
    } catch (err) {
        console.error("ERROR CAUGHT IN viewEmployee:", err);
    }
})();

// Configuration & State
const CONFIG = {
    devices: [
        { id: 'h1', name: 'Host 01', type: 'host', ip: '192.168.1.10', mac: 'AA:BB:CC:01', x: 20, y: 50, icon: 'monitor' },
        { id: 'sw', name: 'Switch', type: 'switch', x: 50, y: 50, icon: 'layers' },
        { id: 'h2', name: 'Host 02', type: 'host', ip: '192.168.1.20', mac: 'AA:BB:CC:02', x: 80, y: 30, icon: 'monitor' },
        { id: 'srv', name: 'RARP Srv', type: 'server', ip: '192.168.1.1', mac: 'AA:BB:CC:FE', x: 80, y: 70, icon: 'database' }
    ],
    protocols: {
        ARP: [
            { title: "Initiation", desc: "H1 needs to reach 192.168.1.20. It checks its local cache, finds nothing, and prepares an ARP Request.", action: "broadcast", from: 'h1', packet: "ARP REQ" },
            { title: "Broadcast", desc: "The request is flooded across the network. 'Who has 192.168.1.20? Tell 192.168.1.10'.", action: "switch_flood", from: 'sw' },
            { title: "Identification", desc: "H2 recognizes its own IP. Others discard the packet. H2 prepares a direct response.", action: "process", target: 'h2' },
            { title: "Unicast Reply", desc: "H2 sends its MAC address directly back to H1. The identity is now resolved.", action: "unicast", from: 'h2', to: 'h1', packet: "ARP REP" },
            { title: "Resolution", desc: "H1 updates its local cache. Communication can now proceed at the physical layer.", action: "resolve", target: 'h1', data: { ip: '192.168.1.20', mac: 'AA:BB:CC:02' } }
        ],
        RARP: [
            { title: "Identity Query", desc: "A diskless H1 boots up. It knows its MAC but lacks an IP. It broadcasts a RARP Request.", action: "broadcast", from: 'h1', packet: "RARP REQ" },
            { title: "Propagation", desc: "The switch floods the request. The RARP server listens for these specific hardware queries.", action: "switch_flood", from: 'sw' },
            { title: "Server Lookup", desc: "The server consults its mapping table and finds the IP assigned to H1's hardware address.", action: "process", target: 'srv' },
            { title: "Assigned Identity", desc: "The server replies with the assigned IP: 192.168.1.10. H1 now knows who it is.", action: "unicast", from: 'srv', to: 'h1', packet: "RARP REP" },
            { title: "Configuration", desc: "H1 configures its interface with the new IP. The network identity is established.", action: "resolve", target: 'h1', data: { ip: '192.168.1.10', mac: 'AA:BB:CC:01' } }
        ]
    }
};

let state = {
    protocol: 'ARP',
    step: -1,
    animating: false,
    cache: []
};

// Elements
const stage = document.getElementById('device-container');
const svg = document.getElementById('connections-group');
const stepTitle = document.getElementById('step-title');
const stepDesc = document.getElementById('step-description');
const flowSteps = document.getElementById('flow-steps');
const cacheTable = document.getElementById('arp-table-rows');
const nextBtn = document.getElementById('next-btn');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const protocolLabel = document.getElementById('protocol-label');

// Initialize
function init() {
    console.log('NetViz: Initializing Visual Study...');
    renderDevices();
    renderConnections();
    updateUI();
    
    // Event Listeners
    startBtn.onclick = start;
    nextBtn.onclick = next;
    resetBtn.onclick = reset;
    
    document.getElementById('nav-arp').onclick = () => switchProtocol('ARP');
    document.getElementById('nav-rarp').onclick = () => switchProtocol('RARP');
}

function renderDevices() {
    stage.innerHTML = '';
    CONFIG.devices.forEach(dev => {
        const el = document.createElement('div');
        el.className = `device-node absolute -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer group`;
        el.style.left = `${dev.x}%`;
        el.style.top = `${dev.y}%`;
        el.id = `dev-${dev.id}`;
        
        el.innerHTML = `
            <div class="device-icon-container w-16 h-16 rounded-3xl border border-white/5 bg-white/[0.02] flex items-center justify-center backdrop-blur-sm relative">
                <i data-lucide="${dev.icon}" class="w-6 h-6 opacity-40 group-hover:opacity-100 transition-all duration-500"></i>
                
                <!-- Minimal Tooltip -->
                <div class="absolute -bottom-14 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none whitespace-nowrap">
                    <p class="font-mono text-[9px] tracking-widest uppercase opacity-40 mb-1">${dev.name}</p>
                    <p class="text-[10px] font-light">${dev.ip || '?.?.?.?'} • ${dev.mac}</p>
                </div>
            </div>
        `;
        stage.appendChild(el);
    });
    
    if (window.lucide) {
        lucide.createIcons();
    }
}

function renderConnections() {
    svg.innerHTML = '';
    const sw = CONFIG.devices.find(d => d.id === 'sw');
    CONFIG.devices.filter(d => d.id !== 'sw').forEach(dev => {
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", `${dev.x}%`);
        line.setAttribute("y1", `${dev.y}%`);
        line.setAttribute("x2", `${sw.x}%`);
        line.setAttribute("y2", `${sw.y}%`);
        line.setAttribute("stroke", "white");
        line.setAttribute("stroke-width", "1");
        line.setAttribute("stroke-dasharray", "4 8");
        line.setAttribute("opacity", "0.1");
        svg.appendChild(line);
    });
}

function switchProtocol(p) {
    if (state.animating) return;
    state.protocol = p;
    protocolLabel.textContent = p;
    
    // UI Update
    document.querySelectorAll('nav button').forEach(btn => {
        btn.classList.toggle('active-nav', btn.id === `nav-${p.toLowerCase()}`);
    });
    
    reset();
}

function reset() {
    state.step = -1;
    state.cache = [];
    state.animating = false;
    updateUI();
    renderDevices();
    
    if (window.gsap) {
        gsap.to('.packet', { opacity: 0, scale: 0, duration: 0.3, onComplete: () => {
            document.querySelectorAll('.packet').forEach(p => p.remove());
        }});
    } else {
        document.querySelectorAll('.packet').forEach(p => p.remove());
    }
}

function start() {
    reset();
    next();
}

async function next() {
    if (state.animating) return;
    const steps = CONFIG.protocols[state.protocol];
    if (state.step >= steps.length - 1) return;
    
    state.step++;
    state.animating = true;
    updateUI();
    
    const step = steps[state.step];
    await executeStep(step);
    
    state.animating = false;
    updateUI();
}

async function executeStep(step) {
    if (!window.gsap) {
        console.warn('GSAP not loaded, skipping animation');
        if (step.action === 'resolve') {
            state.cache.push(step.data);
            updateCacheTable();
        }
        return;
    }

    switch (step.action) {
        case 'broadcast':
            // From Host to Switch, then it's removed instantly at Switch (to prepare for flood)
            await animatePacket(step.from, 'sw', step.packet, true);
            break;
        case 'switch_flood':
            // From Switch to all others, fade out at each destination
            const sw = CONFIG.devices.find(d => d.id === 'sw');
            const targets = CONFIG.devices.filter(d => d.id !== 'sw' && d.id !== CONFIG.protocols[state.protocol][0].from);
            await Promise.all(targets.map(t => animatePacket('sw', t.id, step.packet || 'REQ', false)));
            break;
        case 'unicast':
            // From Source to Switch (no fade, hand-off)
            await animatePacket(step.from, 'sw', step.packet, true);
            // From Switch to Target (fade out at destination)
            await animatePacket('sw', step.to, step.packet, false);
            break;
        case 'process':
            const el = document.querySelector(`#dev-${step.target} .device-icon-container`);
            if (el) {
                await gsap.to(el, { scale: 1.1, borderColor: 'rgba(249,115,22,0.6)', duration: 0.4, yoyo: true, repeat: 1 });
            }
            break;
        case 'resolve':
            state.cache.push(step.data);
            updateCacheTable();
            break;
    }
}

function animatePacket(fromId, toId, label, isFirstLeg) {
    console.log(`Animate Packet: from ${fromId} to ${toId} (${label})`);
    return new Promise(resolve => {
        const from = CONFIG.devices.find(d => d.id === fromId);
        const to = CONFIG.devices.find(d => d.id === toId);
        
        if (!from || !to || !window.gsap) {
            console.warn('Animation skipped: Missing device or GSAP');
            resolve();
            return;
        }

        const p = document.createElement('div');
        // Increase background opacity and font weight for visibility
        p.className = 'packet absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-1/2';
        p.style.left = `${from.x}%`;
        p.style.top = `${from.y}%`;
        p.innerHTML = `
            <div class="px-3 py-1.5 rounded-full bg-orange-500 border border-white/20 backdrop-blur-md shadow-lg">
                <span class="font-mono text-[9px] font-bold tracking-[0.2em] text-white uppercase">${label}</span>
            </div>
        `;
        stage.appendChild(p);
        
        // Slightly faster initial animation
        gsap.from(p, { scale: 0, opacity: 0, duration: 0.3, ease: "back.out(2)" });
        
        // Movement with explicit percentage string
        gsap.to(p, {
            left: to.x + "%",
            top: to.y + "%",
            duration: 0.7,
            delay: 0.1, // Reduced delay to keep it snappy
            ease: "power2.inOut",
            onComplete: () => {
                if (isFirstLeg) {
                    p.remove();
                    resolve();
                } else {
                    gsap.to(p, { 
                        scale: 0, 
                        opacity: 0, 
                        duration: 0.3, 
                        ease: "power2.in",
                        onComplete: () => {
                            p.remove();
                            resolve();
                        }
                    });
                }
            }
        });
    });
}

function updateUI() {
    const steps = CONFIG.protocols[state.protocol];
    const current = steps[state.step];
    
    if (state.step === -1) {
        stepTitle.textContent = "Interactive Study";
        stepDesc.textContent = "Witness the silent dialogue between machines as they resolve their identities on the network. Select a protocol to begin.";
        startBtn.textContent = "Start";
        nextBtn.disabled = true;
    } else {
        stepTitle.textContent = current.title;
        stepDesc.textContent = current.desc;
        startBtn.textContent = "Restart";
        nextBtn.disabled = state.step >= steps.length - 1 || state.animating;
    }
    
    // Update Flow Steps List
    flowSteps.innerHTML = '';
    steps.forEach((s, i) => {
        const active = i === state.step;
        const passed = i < state.step;
        
        const item = document.createElement('div');
        item.className = `step-item flex items-center gap-6 ${active ? 'active' : ''} ${passed ? 'step-passed' : ''} ${!active && !passed ? 'step-pending' : ''}`;
        const labelClass = active
            ? 'text-white'
            : passed
                ? 'text-white/80'
                : 'text-white/55';
        const dotClass = active
            ? 'border-orange-500/70 bg-orange-500/20 shadow-[0_0_12px_rgba(249,115,22,0.35)]'
            : passed
                ? 'border-white/35 bg-white/15'
                : 'border-white/30 bg-white/[0.08]';
        item.innerHTML = `
            <div class="step-dot w-5 h-5 rounded-full border flex-shrink-0 relative z-10 flex items-center justify-center ${dotClass}">
                ${passed ? '<i data-lucide="check" class="w-2.5 h-2.5 text-orange-400/90"></i>' : ''}
            </div>
            <span class="font-mono text-[11px] md:text-xs tracking-widest uppercase ${labelClass}">${s.title}</span>
        `;
        flowSteps.appendChild(item);
    });
    
    if (window.lucide) {
        lucide.createIcons();
    }
    
    updateCacheTable();
}

function updateCacheTable() {
    if (state.cache.length === 0) {
        cacheTable.innerHTML = '<p class="cache-empty text-sm md:text-base font-mono text-white/35 italic py-2">Cache currently empty</p>';
        return;
    }
    
    cacheTable.innerHTML = '';
    state.cache.forEach(entry => {
        const el = document.createElement('div');
        el.className = 'table-row-new cache-row flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-4 py-3 border-b border-white/[0.06] last:border-0';
        el.innerHTML = `
            <span class="font-mono text-base md:text-lg text-orange-400/90 tracking-tight">${entry.ip}</span>
            <span class="font-mono text-sm md:text-base text-white/55 tracking-wide">${entry.mac}</span>
        `;
        cacheTable.appendChild(el);
    });
}

// Kickoff
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

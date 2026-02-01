// Global Variables
let currentPanel = 'executive';
let currentSubPanel = null;
let charts = {};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
        initializeLandingPage();
    } else if (window.location.pathname.includes('dashboard.html')) {
        initializeDashboard();
    }
    
    // Initialize Ask Jays AI
    initializeAskBox();
    
    // Setup navigation
    setupNavigation();
    
    // Setup URL parameters
    handleURLParams();
}

// Landing Page Functions
function initializeLandingPage() {
    setupQuickTabs();
    setupActivityCards();
}

function setupQuickTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            const tabName = this.getAttribute('data-tab');
            showNotification(`Switched to ${tabName} view`, 'info');
        });
    });
}

function setupActivityCards() {
    const activityItems = document.querySelectorAll('.activity-item');
    activityItems.forEach(item => {
        item.addEventListener('click', function() {
            const name = this.querySelector('.activity-name').textContent;
            showNotification(`Opening details for ${name}`, 'info');
        });
    });
}

// Dashboard Functions
function initializeDashboard() {
    setupMainNavigation();
    initializeExecutiveCharts();
    setupPanelContent();
}

function setupMainNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const panel = this.getAttribute('data-panel');
            switchToPanel(panel);
        });
    });
}

function switchToPanel(panelName) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-panel="${panelName}"]`).classList.add('active');
    
    // Update content
    document.querySelectorAll('.panel-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const targetPanel = document.getElementById(`${panelName}-panel`);
    if (targetPanel) {
        targetPanel.classList.add('active');
    }
    
    // Load sub-navigation
    loadSubNavigation(panelName);
    
    // Load panel content
    loadPanelContent(panelName);
    
    currentPanel = panelName;
}

function loadSubNavigation(panelName) {
    const subPanelNav = document.getElementById('subPanelNav');
    let subNavHTML = '';
    
    switch(panelName) {
        case 'bd':
            subNavHTML = `
                <div class="sub-nav-title">Business Development</div>
                <div class="sub-nav-item active" data-sub="leads">
                    <i class="fas fa-users"></i>
                    <span>Leads</span>
                </div>
                <div class="sub-nav-item" data-sub="deals">
                    <i class="fas fa-handshake"></i>
                    <span>Deals</span>
                </div>
                <div class="sub-nav-item" data-sub="partnerships">
                    <i class="fas fa-link"></i>
                    <span>Deal Partnerships</span>
                </div>
                <div class="sub-nav-item" data-sub="proposals">
                    <i class="fas fa-file-alt"></i>
                    <span>Proposal Deck</span>
                </div>
                <div class="sub-nav-item" data-sub="walt-labs">
                    <i class="fas fa-flask"></i>
                    <span>Walt Labs</span>
                </div>
            `;
            break;
        case 'partnership':
            subNavHTML = `
                <div class="sub-nav-title">Partnership</div>
                <div class="sub-nav-item active" data-sub="gcp">
                    <i class="fas fa-cloud"></i>
                    <span>GCP</span>
                </div>
                <div class="sub-nav-item" data-sub="fsr">
                    <i class="fas fa-user-tie"></i>
                    <span>FSR</span>
                </div>
            `;
            break;
        case 'client':
            subNavHTML = `
                <div class="sub-nav-title">Client Relation</div>
                <div class="sub-nav-item active" data-sub="farming">
                    <i class="fas fa-seedling"></i>
                    <span>Farming</span>
                </div>
            `;
            break;
        case 'analytics':
            subNavHTML = `
                <div class="sub-nav-title">Analytics</div>
                <div class="sub-nav-item active" data-sub="bd-performance">
                    <i class="fas fa-chart-line"></i>
                    <span>BD Performance</span>
                </div>
                <div class="sub-nav-item" data-sub="partnership-effectiveness">
                    <i class="fas fa-handshake"></i>
                    <span>Partnership</span>
                </div>
                <div class="sub-nav-item" data-sub="client-retention">
                    <i class="fas fa-users"></i>
                    <span>Client Retention</span>
                </div>
            `;
            break;
    }
    
    subPanelNav.innerHTML = subNavHTML;
    
    // Setup sub-navigation clicks
    const subNavItems = subPanelNav.querySelectorAll('.sub-nav-item');
    subNavItems.forEach(item => {
        item.addEventListener('click', function() {
            subNavItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            const subPanel = this.getAttribute('data-sub');
            loadSubPanelContent(panelName, subPanel);
        });
    });
}

function loadPanelContent(panelName) {
    const contentArea = document.getElementById(`${panelName}Content`);
    if (!contentArea) return;
    
    let content = '';
    
    switch(panelName) {
        case 'bd':
            content = loadLeadsModule();
            break;
        case 'partnership':
            content = loadGCPModule();
            break;
        case 'client':
            content = loadFarmingModule();
            break;
        case 'analytics':
            content = loadAnalyticsModule();
            break;
    }
    
    contentArea.innerHTML = content;
    
    // Initialize analytics charts if analytics panel is loaded
    if (panelName === 'analytics') {
        setTimeout(() => initializeAnalyticsCharts(), 100);
    } else {
        // Initialize module charts for other panels
        setTimeout(() => initializeModuleCharts(), 100);
    }
    
    // Initialize filters after content is loaded
    setTimeout(() => {
        initializeFilters();
    }, 200);
}

function loadSubPanelContent(panelName, subPanel) {
    const contentArea = document.getElementById(`${panelName}Content`);
    if (!contentArea) return;
    
    let content = '';
    
    switch(panelName) {
        case 'bd':
            switch(subPanel) {
                case 'leads':
                    content = loadLeadsModule();
                    break;
                case 'deals':
                    content = loadDealsModule();
                    break;
                case 'partnerships':
                    content = loadDealPartnershipsModule();
                    break;
                case 'proposals':
                    content = loadProposalDeckModule();
                    break;
                case 'walt-labs':
                    content = loadWallLabsModule();
                    break;
            }
            break;
        case 'partnership':
            switch(subPanel) {
                case 'gcp':
                    content = loadGCPModule();
                    break;
                case 'fsr':
                    content = loadFSRModule();
                    break;
            }
            break;
        case 'client':
            content = loadFarmingModule();
            break;
        case 'analytics':
            content = loadAnalyticsModule();
            break;
    }
    
    contentArea.innerHTML = content;
    
    // Initialize filters after content is loaded
    setTimeout(() => {
        initializeFilters();
    }, 200);
}

// Module Loaders
function loadLeadsModule() {
    return `
        <div class="module-header">
            <h2>Leads Management</h2>
            <div class="module-stats">
                <span class="stat-item">Total: 156</span>
                <span class="stat-item">This Month: 42</span>
            </div>
        </div>
        <div class="table-filters">
            <div class="filter-group">
                <label>Filter by Tag:</label>
                <select class="filter-select" id="leadsTagFilter">
                    <option value="">All Tags</option>
                    <option value="bd">BD</option>
                    <option value="gcp">GCP</option>
                    <option value="walt-labs">Walt Labs</option>
                    <option value="fsr">FSR</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Filter by Temperature:</label>
                <select class="filter-select" id="leadsTempFilter">
                    <option value="">All Temperatures</option>
                    <option value="hot">Hot</option>
                    <option value="warm">Warm</option>
                    <option value="cold">Cold</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Filter by Industry Size:</label>
                <select class="filter-select" id="leadsSizeFilter">
                    <option value="">All Sizes</option>
                    <option value="enterprise">Enterprise</option>
                    <option value="mid-market">Mid-Market</option>
                    <option value="smb">SMB</option>
                    <option value="startup">Startup</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Search:</label>
                <input type="text" class="filter-input" id="leadsSearchFilter" placeholder="Search leads...">
            </div>
            <button class="btn btn-secondary" onclick="clearLeadsFilters()">Clear Filters</button>
        </div>
        <div class="table-wrapper">
            <table id="leadsTable">
                <thead>
                    <tr>
                        <th>TAGS</th>
                        <th>Salutation</th>
                        <th>Lead Name</th>
                        <th>Company</th>
                        <th>Company Source</th>
                        <th>Temperature</th>
                        <th>Industry Size</th>
                        <th>Location</th>
                        <th>Assigned To</th>
                        <th>Note</th>
                    </tr>
                </thead>
                <tbody id="leadsTableBody">
                    <tr data-tag="bd" data-temp="hot" data-size="enterprise">
                        <td><span class="tag bd">BD</span></td>
                        <td>Mr.</td>
                        <td>John Smith</td>
                        <td>TechCorp Inc.</td>
                        <td>Website</td>
                        <td><span class="temp-hot">Hot</span></td>
                        <td>Enterprise</td>
                        <td>USA</td>
                        <td>Sarah Johnson</td>
                        <td><button class="note-btn" onclick="openLeadDetail(1)">Note</button></td>
                    </tr>
                    <tr data-tag="gcp" data-temp="warm" data-size="mid-market">
                        <td><span class="tag gcp">GCP</span></td>
                        <td>Ms.</td>
                        <td>Emily Davis</td>
                        <td>Global Solutions</td>
                        <td>Referral</td>
                        <td><span class="temp-warm">Warm</span></td>
                        <td>Mid-Market</td>
                        <td>Canada</td>
                        <td>Michael Chen</td>
                        <td><button class="note-btn" onclick="openLeadDetail(2)">Note</button></td>
                    </tr>
                    <tr data-tag="walt-labs" data-temp="cold" data-size="startup">
                        <td><span class="tag walt-labs">Walt Labs</span></td>
                        <td>Dr.</td>
                        <td>Robert Wilson</td>
                        <td>Innovation Labs</td>
                        <td>Conference</td>
                        <td><span class="temp-cold">Cold</span></td>
                        <td>Startup</td>
                        <td>UK</td>
                        <td>Lisa Anderson</td>
                        <td><button class="note-btn" onclick="openLeadDetail(3)">Note</button></td>
                    </tr>
                    <tr data-tag="fsr" data-temp="warm" data-size="smb">
                        <td><span class="tag fsr">FSR</span></td>
                        <td>Mr.</td>
                        <td>David Kim</td>
                        <td>DataFlow Systems</td>
                        <td>Cold Email</td>
                        <td><span class="temp-warm">Warm</span></td>
                        <td>SMB</td>
                        <td>Australia</td>
                        <td>James Brown</td>
                        <td><button class="note-btn" onclick="openLeadDetail(4)">Note</button></td>
                    </tr>
                    <tr data-tag="bd" data-temp="hot" data-size="enterprise">
                        <td><span class="tag bd">BD</span></td>
                        <td>Mrs.</td>
                        <td>Jennifer Lee</td>
                        <td>Fortune 500 Corp</td>
                        <td>LinkedIn</td>
                        <td><span class="temp-hot">Hot</span></td>
                        <td>Enterprise</td>
                        <td>USA</td>
                        <td>Sarah Johnson</td>
                        <td><button class="note-btn" onclick="openLeadDetail(5)">Note</button></td>
                    </tr>
                    <tr data-tag="gcp" data-temp="cold" data-size="mid-market">
                        <td><span class="tag gcp">GCP</span></td>
                        <td>Mr.</td>
                        <td>Carlos Rodriguez</td>
                        <td>Tech Innovators</td>
                        <td>Trade Show</td>
                        <td><span class="temp-cold">Cold</span></td>
                        <td>Mid-Market</td>
                        <td>Spain</td>
                        <td>Michael Chen</td>
                        <td><button class="note-btn" onclick="openLeadDetail(6)">Note</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div class="leads-charts">
            <div class="chart-card">
                <h3>Lead Generation Trend</h3>
                <div class="chart-container">
                    <canvas id="leadsTrendChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Conversion Funnel</h3>
                <div class="chart-container">
                    <canvas id="leadsFunnelChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Lead Sources</h3>
                <div class="chart-container">
                    <canvas id="leadsSourceChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Temperature Distribution</h3>
                <div class="chart-container">
                    <canvas id="leadsTempChart"></canvas>
                </div>
            </div>
        </div>
    `;
}

function loadDealsModule() {
    return `
        <div class="module-header">
            <h2>Deals Pipeline</h2>
            <div class="module-stats">
                <span class="stat-item">Active: 42</span>
                <span class="stat-item">This Month: 8</span>
            </div>
        </div>
        <div class="table-filters">
            <div class="filter-group">
                <label>Filter by Tag:</label>
                <select class="filter-select" id="dealsTagFilter">
                    <option value="">All Tags</option>
                    <option value="bd">BD</option>
                    <option value="gcp">GCP</option>
                    <option value="walt-labs">Walt Labs</option>
                    <option value="fsr">FSR</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Filter by Stage:</label>
                <select class="filter-select" id="dealsStageFilter">
                    <option value="">All Stages</option>
                    <option value="lead">Lead</option>
                    <option value="qualified">Qualified</option>
                    <option value="proposal">Proposal</option>
                    <option value="negotiation">Negotiation</option>
                    <option value="closed-won">Closed Won</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Filter by GCP Funds:</label>
                <select class="filter-select" id="dealsGCPFilter">
                    <option value="">All Deals</option>
                    <option value="yes">With GCP Funds</option>
                    <option value="no">Without GCP Funds</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Search:</label>
                <input type="text" class="filter-input" id="dealsSearchFilter" placeholder="Search deals...">
            </div>
            <button class="btn btn-secondary" onclick="clearDealsFilters()">Clear Filters</button>
        </div>
        <div class="table-wrapper">
            <table id="dealsTable">
                <thead>
                    <tr>
                        <th>TAGS</th>
                        <th>Deal Name</th>
                        <th>Company</th>
                        <th>Deal Size</th>
                        <th>Stage</th>
                        <th>Probability</th>
                        <th>Expected Close</th>
                        <th>Assigned To</th>
                        <th>GCP Funds</th>
                        <th>Note</th>
                    </tr>
                </thead>
                <tbody id="dealsTableBody">
                    <tr data-tag="bd" data-stage="proposal" data-gcp="no">
                        <td><span class="tag bd">BD</span></td>
                        <td>Cloud Migration</td>
                        <td>TechCorp Inc.</td>
                        <td>$75,000</td>
                        <td>Proposal</td>
                        <td>75%</td>
                        <td>2024-03-15</td>
                        <td>Sarah Johnson</td>
                        <td>No</td>
                        <td><button class="note-btn" onclick="openDealDetail(1)">Note</button></td>
                    </tr>
                    <tr data-tag="gcp" data-stage="negotiation" data-gcp="yes">
                        <td><span class="tag gcp">GCP</span></td>
                        <td>GCP Partnership</td>
                        <td>Global Solutions</td>
                        <td>$120,000</td>
                        <td>Negotiation</td>
                        <td>90%</td>
                        <td>2024-02-28</td>
                        <td>Michael Chen</td>
                        <td>Yes</td>
                        <td><button class="note-btn" onclick="openDealDetail(2)">Note</button></td>
                    </tr>
                    <tr data-tag="bd" data-stage="qualified" data-gcp="no">
                        <td><span class="tag bd">BD</span></td>
                        <td>AI Implementation</td>
                        <td>DataFlow Systems</td>
                        <td>$95,000</td>
                        <td>Qualified</td>
                        <td>60%</td>
                        <td>2024-04-10</td>
                        <td>James Brown</td>
                        <td>No</td>
                        <td><button class="note-btn" onclick="openDealDetail(3)">Note</button></td>
                    </tr>
                    <tr data-tag="walt-labs" data-stage="proposal" data-gcp="no">
                        <td><span class="tag walt-labs">Walt Labs</span></td>
                        <td>Research Project</td>
                        <td>Innovation Labs</td>
                        <td>$45,000</td>
                        <td>Proposal</td>
                        <td>70%</td>
                        <td>2024-03-20</td>
                        <td>Lisa Anderson</td>
                        <td>No</td>
                        <td><button class="note-btn" onclick="openDealDetail(4)">Note</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div class="deals-charts">
            <div class="chart-card">
                <h3>Deal Pipeline</h3>
                <div class="chart-container">
                    <canvas id="dealsPipelineChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Deal Value by Stage</h3>
                <div class="chart-container">
                    <canvas id="dealsValueChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Win Rate Trend</h3>
                <div class="chart-container">
                    <canvas id="dealsWinRateChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Average Deal Size</h3>
                <div class="chart-container">
                    <canvas id="dealsSizeChart"></canvas>
                </div>
            </div>
        </div>
    `;
}

function loadGCPModule() {
    return `
        <div class="module-header">
            <h2>GCP Partnerships</h2>
            <div class="module-stats">
                <span class="stat-item">Active: 12</span>
                <span class="stat-item">Total Value: $450K</span>
            </div>
        </div>
        <div class="table-filters">
            <div class="filter-group">
                <label>Filter by DAF Status:</label>
                <select class="filter-select" id="gcpDAFFilter">
                    <option value="">All Status</option>
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Filter by PSF Status:</label>
                <select class="filter-select" id="gcpPSFFilter">
                    <option value="">All Status</option>
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Filter by MDF Status:</label>
                <select class="filter-select" id="gcpMDFFilter">
                    <option value="">All Status</option>
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Search:</label>
                <input type="text" class="filter-input" id="gcpSearchFilter" placeholder="Search GCP opportunities...">
            </div>
            <button class="btn btn-secondary" onclick="clearGCPFilters()">Clear Filters</button>
        </div>
        <div class="table-wrapper">
            <table id="gcpTable">
                <thead>
                    <tr>
                        <th>TAGS</th>
                        <th>Opportunities</th>
                        <th>Deal Size</th>
                        <th>FSR Name</th>
                        <th>FSR Email</th>
                        <th>DAF Status</th>
                        <th>PSF Status</th>
                        <th>MDF Status</th>
                        <th>Note</th>
                    </tr>
                </thead>
                <tbody id="gcpTableBody">
                    <tr data-daf="approved" data-psf="pending" data-mdf="approved">
                        <td><span class="tag gcp">GCP</span></td>
                        <td>Global Solutions</td>
                        <td>$120,000</td>
                        <td>Alice Johnson</td>
                        <td>alice@global.com</td>
                        <td><span class="status-approved">Approved</span></td>
                        <td><span class="status-pending">Pending</span></td>
                        <td><span class="status-approved">Approved</span></td>
                        <td><button class="note-btn" onclick="openGCPDetail(1)">Note</button></td>
                    </tr>
                    <tr data-daf="pending" data-psf="approved" data-mdf="pending">
                        <td><span class="tag gcp">GCP</span></td>
                        <td>TechCorp Inc.</td>
                        <td>$85,000</td>
                        <td>Bob Smith</td>
                        <td>bob@techcorp.com</td>
                        <td><span class="status-pending">Pending</span></td>
                        <td><span class="status-approved">Approved</span></td>
                        <td><span class="status-pending">Pending</span></td>
                        <td><button class="note-btn" onclick="openGCPDetail(2)">Note</button></td>
                    </tr>
                    <tr data-daf="approved" data-psf="approved" data-mdf="approved">
                        <td><span class="tag gcp">GCP</span></td>
                        <td>DataFlow Systems</td>
                        <td>$150,000</td>
                        <td>Carol White</td>
                        <td>carol@dataflow.com</td>
                        <td><span class="status-approved">Approved</span></td>
                        <td><span class="status-approved">Approved</span></td>
                        <td><span class="status-approved">Approved</span></td>
                        <td><button class="note-btn" onclick="openGCPDetail(3)">Note</button></td>
                    </tr>
                    <tr data-daf="pending" data-psf="pending" data-mdf="rejected">
                        <td><span class="tag gcp">GCP</span></td>
                        <td>Innovation Labs</td>
                        <td>$65,000</td>
                        <td>David Brown</td>
                        <td>david@innovation.com</td>
                        <td><span class="status-pending">Pending</span></td>
                        <td><span class="status-pending">Pending</span></td>
                        <td><span class="status-rejected">Rejected</span></td>
                        <td><button class="note-btn" onclick="openGCPDetail(4)">Note</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div class="gcp-charts">
            <div class="chart-card">
                <h3>GCP Fund Status</h3>
                <div class="chart-container">
                    <canvas id="gcpFundsChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Approval Success Rate</h3>
                <div class="chart-container">
                    <canvas id="gcpApprovalChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>GCP Revenue Growth</h3>
                <div class="chart-container">
                    <canvas id="gcpRevenueChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>FSR Performance</h3>
                <div class="chart-container">
                    <canvas id="gcpFSRChart"></canvas>
                </div>
            </div>
        </div>
    `;
}

function loadFSRModule() {
    return `
        <div class="module-header">
            <h2>FSR Directory</h2>
            <div class="module-stats">
                <span class="stat-item">Active: 8</span>
                <span class="stat-item">Top Performers: 3</span>
            </div>
        </div>
        <div class="table-filters">
            <div class="filter-group">
                <label>Filter by Role:</label>
                <select class="filter-select" id="fsrRoleFilter">
                    <option value="">All Roles</option>
                    <option value="senior-fsr">Senior FSR</option>
                    <option value="fsr">FSR</option>
                    <option value="junior-fsr">Junior FSR</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Filter by Support Level:</label>
                <select class="filter-select" id="fsrSupportFilter">
                    <option value="">All Levels</option>
                    <option value="premium">Premium</option>
                    <option value="standard">Standard</option>
                    <option value="basic">Basic</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Filter by Domain:</label>
                <select class="filter-select" id="fsrDomainFilter">
                    <option value="">All Domains</option>
                    <option value="cloud-computing">Cloud Computing</option>
                    <option value="enterprise">Enterprise</option>
                    <option value="data-analytics">Data Analytics</option>
                    <option value="ai-ml">AI/ML</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Search:</label>
                <input type="text" class="filter-input" id="fsrSearchFilter" placeholder="Search FSRs...">
            </div>
            <button class="btn btn-secondary" onclick="clearFSRFilters()">Clear Filters</button>
        </div>
        <div class="table-wrapper">
            <table id="fsrTable">
                <thead>
                    <tr>
                        <th>TAGS</th>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Email</th>
                        <th>Calendar Link</th>
                        <th>Opportunity</th>
                        <th>Company</th>
                        <th>Domain</th>
                        <th>Support Level</th>
                        <th>Note</th>
                    </tr>
                </thead>
                <tbody id="fsrTableBody">
                    <tr data-role="senior-fsr" data-support="premium" data-domain="cloud-computing">
                        <td><span class="tag fsr">FSR</span></td>
                        <td>Alice Johnson</td>
                        <td>Senior FSR</td>
                        <td>alice@global.com</td>
                        <td><a href="#">Calendar</a></td>
                        <td>GCP Partnership</td>
                        <td>Global Solutions</td>
                        <td>Cloud Computing</td>
                        <td>Premium</td>
                        <td><button class="note-btn" onclick="openFSRDetail(1)">Note</button></td>
                    </tr>
                    <tr data-role="fsr" data-support="standard" data-domain="enterprise">
                        <td><span class="tag fsr">FSR</span></td>
                        <td>Bob Smith</td>
                        <td>FSR</td>
                        <td>bob@techcorp.com</td>
                        <td><a href="#">Calendar</a></td>
                        <td>Cloud Migration</td>
                        <td>TechCorp Inc.</td>
                        <td>Enterprise</td>
                        <td>Standard</td>
                        <td><button class="note-btn" onclick="openFSRDetail(2)">Note</button></td>
                    </tr>
                    <tr data-role="junior-fsr" data-support="basic" data-domain="data-analytics">
                        <td><span class="tag fsr">FSR</span></td>
                        <td>Carol White</td>
                        <td>Junior FSR</td>
                        <td>carol@dataflow.com</td>
                        <td><a href="#">Calendar</a></td>
                        <td>Data Analytics</td>
                        <td>DataFlow Systems</td>
                        <td>Data Analytics</td>
                        <td>Basic</td>
                        <td><button class="note-btn" onclick="openFSRDetail(3)">Note</button></td>
                    </tr>
                    <tr data-role="senior-fsr" data-support="premium" data-domain="ai-ml">
                        <td><span class="tag fsr">FSR</span></td>
                        <td>David Brown</td>
                        <td>Senior FSR</td>
                        <td>david@innovation.com</td>
                        <td><a href="#">Calendar</a></td>
                        <td>AI Implementation</td>
                        <td>Innovation Labs</td>
                        <td>AI/ML</td>
                        <td>Premium</td>
                        <td><button class="note-btn" onclick="openFSRDetail(4)">Note</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div class="fsr-charts">
            <div class="chart-card">
                <h3>FSR Performance Metrics</h3>
                <div class="chart-container">
                    <canvas id="fsrPerformanceChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Support Level Distribution</h3>
                <div class="chart-container">
                    <canvas id="fsrSupportChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Domain Expertise</h3>
                <div class="chart-container">
                    <canvas id="fsrDomainChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>FSR Utilization</h3>
                <div class="chart-container">
                    <canvas id="fsrUtilizationChart"></canvas>
                </div>
            </div>
        </div>
    `;
}

function loadFarmingModule() {
    return `
        <div class="module-header">
            <h2>Farming - Client Management</h2>
            <div class="module-stats">
                <span class="stat-item">Live: 18</span>
                <span class="stat-item">Completed: 6</span>
            </div>
        </div>
        <div class="table-filters">
            <div class="filter-group">
                <label>Filter by Project Type:</label>
                <select class="filter-select" id="farmingTypeFilter">
                    <option value="">All Projects</option>
                    <option value="live">Live Projects</option>
                    <option value="completed">Completed Projects</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Filter by Phase:</label>
                <select class="filter-select" id="farmingPhaseFilter">
                    <option value="">All Phases</option>
                    <option value="implementation">Implementation</option>
                    <option value="optimization">Optimization</option>
                    <option value="support">Support</option>
                    <option value="completed">Completed</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Filter by Client Health:</label>
                <select class="filter-select" id="farmingHealthFilter">
                    <option value="">All Health Levels</option>
                    <option value="high">High (8-10)</option>
                    <option value="medium">Medium (5-7)</option>
                    <option value="low">Low (1-4)</option>
                </select>
            </div>
            <div class="filter-group">
                <label>Search:</label>
                <input type="text" class="filter-input" id="farmingSearchFilter" placeholder="Search clients...">
            </div>
            <button class="btn btn-secondary" onclick="clearFarmingFilters()">Clear Filters</button>
        </div>
        <div class="farming-sections">
            <div class="farming-section">
                <h3>Live Projects</h3>
                <div class="table-wrapper">
                    <table id="farmingLiveTable">
                        <thead>
                            <tr>
                                <th>TAGS</th>
                                <th>Company</th>
                                <th>Phase</th>
                                <th>Opportunities</th>
                                <th>Current Status</th>
                                <th>Start Date</th>
                                <th>Client Health</th>
                                <th>Customer Yearly Value</th>
                                <th>Note</th>
                            </tr>
                        </thead>
                        <tbody id="farmingLiveTableBody">
                            <tr data-type="live" data-phase="implementation" data-health="high">
                                <td><span class="tag live">LIVE</span></td>
                                <td>TechCorp Inc.</td>
                                <td>Implementation</td>
                                <td>Expansion</td>
                                <td>On Track</td>
                                <td>2024-01-15</td>
                                <td><span class="health-high">9/10</span></td>
                                <td>$150,000</td>
                                <td><button class="note-btn" onclick="openFarmingDetail(1)">Note</button></td>
                            </tr>
                            <tr data-type="live" data-phase="optimization" data-health="medium">
                                <td><span class="tag live">LIVE</span></td>
                                <td>Global Solutions</td>
                                <td>Optimization</td>
                                <td>Support</td>
                                <td>Needs Attention</td>
                                <td>2023-11-20</td>
                                <td><span class="health-medium">7/10</span></td>
                                <td>$85,000</td>
                                <td><button class="note-btn" onclick="openFarmingDetail(2)">Note</button></td>
                            </tr>
                            <tr data-type="live" data-phase="support" data-health="high">
                                <td><span class="tag live">LIVE</span></td>
                                <td>DataFlow Systems</td>
                                <td>Support</td>
                                <td>Renewal</td>
                                <td>Stable</td>
                                <td>2023-09-10</td>
                                <td><span class="health-high">8/10</span></td>
                                <td>$120,000</td>
                                <td><button class="note-btn" onclick="openFarmingDetail(3)">Note</button></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="farming-section">
                <h3>Completed Projects</h3>
                <div class="table-wrapper">
                    <table id="farmingCompletedTable">
                        <thead>
                            <tr>
                                <th>TAGS</th>
                                <th>Company</th>
                                <th>Phase</th>
                                <th>Opportunities</th>
                                <th>End Date</th>
                                <th>Client Health</th>
                                <th>Customer Yearly Value</th>
                                <th>Note</th>
                            </tr>
                        </thead>
                        <tbody id="farmingCompletedTableBody">
                            <tr data-type="completed" data-phase="completed" data-health="high">
                                <td><span class="tag completed">COMPLETED</span></td>
                                <td>Innovation Labs</td>
                                <td>Completed</td>
                                <td>New Project</td>
                                <td>2023-12-31</td>
                                <td><span class="health-high">8/10</span></td>
                                <td>$65,000</td>
                                <td><button class="note-btn" onclick="openFarmingDetail(4)">Note</button></td>
                            </tr>
                            <tr data-type="completed" data-phase="completed" data-health="medium">
                                <td><span class="tag completed">COMPLETED</span></td>
                                <td>Startup Ventures</td>
                                <td>Completed</td>
                                <td>Support</td>
                                <td>2023-11-15</td>
                                <td><span class="health-medium">6/10</span></td>
                                <td>$45,000</td>
                                <td><button class="note-btn" onclick="openFarmingDetail(5)">Note</button></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        <div class="farming-charts">
            <div class="chart-card">
                <h3>Client Health Distribution</h3>
                <div class="chart-container">
                    <canvas id="farmingHealthChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Revenue Retention</h3>
                <div class="chart-container">
                    <canvas id="farmingRetentionChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Project Lifecycle</h3>
                <div class="chart-container">
                    <canvas id="farmingLifecycleChart"></canvas>
                </div>
            </div>
            <div class="chart-card">
                <h3>Customer Value Growth</h3>
                <div class="chart-container">
                    <canvas id="farmingValueChart"></canvas>
                </div>
            </div>
        </div>
    `;
}

function loadAnalyticsModule() {
    return `
        <div class="module-header">
            <h2>Analytics & Reports</h2>
            <div class="module-stats">
                <span class="stat-item">Reports: 15</span>
                <span class="stat-item">Last Updated: Today</span>
            </div>
        </div>
        
        <!-- Executive Summary -->
        <div class="analytics-summary">
            <div class="summary-card">
                <div class="summary-icon">
                    <i class="fas fa-chart-line"></i>
                </div>
                <div class="summary-content">
                    <h4>Total Revenue</h4>
                    <p class="summary-value">$2.4M</p>
                    <span class="summary-change positive">+12.5%</span>
                </div>
            </div>
            <div class="summary-card">
                <div class="summary-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="summary-content">
                    <h4>Active Clients</h4>
                    <p class="summary-value">186</p>
                    <span class="summary-change positive">+8.2%</span>
                </div>
            </div>
            <div class="summary-card">
                <div class="summary-icon">
                    <i class="fas fa-handshake"></i>
                </div>
                <div class="summary-content">
                    <h4>Conversion Rate</h4>
                    <p class="summary-value">24.8%</p>
                    <span class="summary-change negative">-2.1%</span>
                </div>
            </div>
            <div class="summary-card">
                <div class="summary-icon">
                    <i class="fas fa-trophy"></i>
                </div>
                <div class="summary-content">
                    <h4>Win Rate</h4>
                    <p class="summary-value">68.4%</p>
                    <span class="summary-change positive">+5.3%</span>
                </div>
            </div>
        </div>

        <!-- Main Analytics Grid -->
        <div class="analytics-grid">
            <div class="analytics-card full-width">
                <h3>Revenue Trend Analysis</h3>
                <div class="chart-controls">
                    <select class="chart-filter">
                        <option value="6months">Last 6 Months</option>
                        <option value="1year">Last Year</option>
                        <option value="all">All Time</option>
                    </select>
                </div>
                <div class="chart-container large">
                    <canvas id="revenueTrendChart"></canvas>
                </div>
            </div>
            
            <div class="analytics-card">
                <h3>Business Development Performance</h3>
                <div class="chart-container">
                    <canvas id="bdPerformanceChart"></canvas>
                </div>
                <div class="chart-legend">
                    <div class="legend-item">
                        <span class="legend-color" style="background: var(--primary-color)"></span>
                        <span>Leads Generated</span>
                    </div>
                    <div class="legend-item">
                        <span class="legend-color" style="background: var(--success-color)"></span>
                        <span>Conversion Rate</span>
                    </div>
                </div>
            </div>
            
            <div class="analytics-card">
                <h3>Partnership Effectiveness</h3>
                <div class="chart-container">
                    <canvas id="partnershipChart"></canvas>
                </div>
                <div class="chart-stats">
                    <div class="stat">
                        <span class="stat-label">GCP Partnerships</span>
                        <span class="stat-value">42</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">Success Rate</span>
                        <span class="stat-value">78%</span>
                    </div>
                </div>
            </div>
        </div>

        <div class="analytics-grid">
            <div class="analytics-card">
                <h3>Client Retention Metrics</h3>
                <div class="chart-container">
                    <canvas id="retentionChart"></canvas>
                </div>
                <div class="retention-summary">
                    <div class="retention-item">
                        <span class="retention-label">New Clients</span>
                        <span class="retention-value">24</span>
                    </div>
                    <div class="retention-item">
                        <span class="retention-label">Returning Clients</span>
                        <span class="retention-value">162</span>
                    </div>
                </div>
            </div>
            
            <div class="analytics-card">
                <h3>Revenue by Module</h3>
                <div class="chart-container">
                    <canvas id="revenueChart"></canvas>
                </div>
                <div class="revenue-breakdown">
                    <div class="revenue-item">
                        <span class="revenue-label">BD</span>
                        <span class="revenue-value">$890K</span>
                    </div>
                    <div class="revenue-item">
                        <span class="revenue-label">GCP</span>
                        <span class="revenue-value">$650K</span>
                    </div>
                    <div class="revenue-item">
                        <span class="revenue-label">FSR</span>
                        <span class="revenue-value">$520K</span>
                    </div>
                    <div class="revenue-item">
                        <span class="revenue-label">Farming</span>
                        <span class="revenue-value">$340K</span>
                    </div>
                </div>
            </div>
            
            <div class="analytics-card">
                <h3>Lead Source Analysis</h3>
                <div class="chart-container">
                    <canvas id="leadSourceChart"></canvas>
                </div>
            </div>
            
            <div class="analytics-card">
                <h3>Team Performance</h3>
                <div class="chart-container">
                    <canvas id="teamPerformanceChart"></canvas>
                </div>
            </div>
        </div>

        <!-- Detailed Tables -->
        <div class="analytics-tables">
            <div class="table-card">
                <h3>Top Performing Deals</h3>
                <div class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Deal Name</th>
                                <th>Client</th>
                                <th>Value</th>
                                <th>Status</th>
                                <th>Probability</th>
                                <th>Team Member</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Cloud Migration</td>
                                <td>TechCorp Inc.</td>
                                <td>$450,000</td>
                                <td><span class="status-active">Active</span></td>
                                <td>85%</td>
                                <td>Sarah Johnson</td>
                            </tr>
                            <tr>
                                <td>GCP Partnership</td>
                                <td>Global Solutions</td>
                                <td>$320,000</td>
                                <td><span class="status-active">Active</span></td>
                                <td>92%</td>
                                <td>Michael Chen</td>
                            </tr>
                            <tr>
                                <td>AI Implementation</td>
                                <td>DataFlow Systems</td>
                                <td>$280,000</td>
                                <td><span class="status-pending">Pending</span></td>
                                <td>67%</td>
                                <td>James Brown</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

function loadDealPartnershipsModule() {
    return `
        <div class="module-header">
            <h2>Deal Partnerships</h2>
            <div class="module-stats">
                <span class="stat-item">Active: 15</span>
                <span class="stat-item">This Month: 4</span>
            </div>
        </div>
        <div class="partnership-grid">
            <div class="partnership-node">
                <div class="node-header">TechCorp Inc.</div>
                <div class="node-content">
                    <div class="deal-info">Cloud Migration - $75K</div>
                    <div class="partner-info">Partner: Global Solutions</div>
                </div>
            </div>
            <div class="partnership-node">
                <div class="node-header">Global Solutions</div>
                <div class="node-content">
                    <div class="deal-info">GCP Partnership - $120K</div>
                    <div class="partner-info">Partner: TechCorp Inc.</div>
                </div>
            </div>
        </div>
    `;
}

function loadProposalDeckModule() {
    return `
        <div class="module-header">
            <h2>Proposal Deck</h2>
            <div class="module-stats">
                <span class="stat-item">Total: 28</span>
                <span class="stat-item">This Month: 6</span>
            </div>
        </div>
        <div class="table-wrapper">
            <table>
                <thead>
                    <tr>
                        <th>TAGS</th>
                        <th>Proposal Name</th>
                        <th>Proposal Type</th>
                        <th>Date of Inquiry</th>
                        <th>Delivery Requirement</th>
                        <th>Source</th>
                        <th>Contact Person</th>
                        <th>Assigned To</th>
                        <th>Deck Link</th>
                        <th>Note</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><span class="tag bd">BD</span></td>
                        <td>Cloud Migration Proposal</td>
                        <td>New</td>
                        <td>2024-02-01</td>
                        <td>2024-02-15</td>
                        <td>Website</td>
                        <td>John Smith</td>
                        <td>Sarah Johnson</td>
                        <td><a href="#">View Deck</a></td>
                        <td><button class="note-btn" onclick="openProposalDetail(1)">Note</button></td>
                    </tr>
                    <tr>
                        <td><span class="tag gcp">GCP</span></td>
                        <td>GCP Partnership Deck</td>
                        <td>Existing</td>
                        <td>2024-01-28</td>
                        <td>2024-02-10</td>
                        <td>Referral</td>
                        <td>Emily Davis</td>
                        <td>Michael Chen</td>
                        <td><a href="#">View Deck</a></td>
                        <td><button class="note-btn" onclick="openProposalDetail(2)">Note</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
}

function loadWallLabsModule() {
    return `
        <div class="module-header">
            <h2>Walt Labs</h2>
            <div class="module-stats">
                <span class="stat-item">Projects: 8</span>
                <span class="stat-item">Team: 12</span>
            </div>
        </div>
        <div class="walt-labs-grid">
            <div class="project-card">
                <h3>AI Research Project</h3>
                <p>Advanced AI algorithms for data processing</p>
                <div class="project-team">
                    <span>Team Lead: Dr. Robert Wilson</span>
                    <span>Members: 5</span>
                </div>
                <button class="note-btn" onclick="openWallLabsDetail(1)">View Details</button>
            </div>
            <div class="project-card">
                <h3>Cloud Optimization</h3>
                <p>Performance optimization for cloud infrastructure</p>
                <div class="project-team">
                    <span>Team Lead: Lisa Anderson</span>
                    <span>Members: 3</span>
                </div>
                <button class="note-btn" onclick="openWallLabsDetail(2)">View Details</button>
            </div>
        </div>
    `;
}

// Executive Dashboard Charts
function initializeExecutiveCharts() {
    // Lead Conversion Trend - Enhanced with gradient
    const leadsCtx = document.getElementById('leadsChart');
    if (leadsCtx) {
        const gradient = leadsCtx.getContext('2d').createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(37, 99, 235, 0.8)');
        gradient.addColorStop(1, 'rgba(37, 99, 235, 0.1)');
        
        charts.leads = new Chart(leadsCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Leads Generated',
                    data: [65, 78, 90, 81, 96, 105],
                    borderColor: '#2563eb',
                    backgroundColor: gradient,
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#2563eb',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }, {
                    label: 'Leads Converted',
                    data: [28, 35, 40, 38, 43, 48],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: {
                        labels: { color: '#64748b', font: { size: 12, weight: '500' } }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 1,
                        cornerRadius: 8,
                        padding: 12
                    }
                },
                scales: {
                    y: {
                        ticks: { color: '#64748b', font: { size: 11 } },
                        grid: { color: '#dbeafe', borderDash: [5, 5] },
                        border: { display: false }
                    },
                    x: {
                        ticks: { color: '#64748b', font: { size: 11 } },
                        grid: { display: false },
                        border: { display: false }
                    }
                }
            }
        });
    }

    // Deal Pipeline - Enhanced with creative bar design
    const dealsCtx = document.getElementById('dealsChart');
    if (dealsCtx) {
        charts.deals = new Chart(dealsCtx, {
            type: 'bar',
            data: {
                labels: ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won'],
                datasets: [{
                    label: 'Deal Count',
                    data: [42, 28, 15, 8, 4],
                    backgroundColor: [
                        'rgba(37, 99, 235, 0.8)',
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(245, 158, 11, 0.8)',
                        'rgba(239, 68, 68, 0.8)'
                    ],
                    borderColor: [
                        '#2563eb',
                        '#3b82f6',
                        '#10b981',
                        '#f59e0b',
                        '#ef4444'
                    ],
                    borderWidth: 2,
                    borderRadius: 8,
                    borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 1,
                        cornerRadius: 8,
                        padding: 12
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#64748b', font: { size: 11 } },
                        grid: { color: '#dbeafe', borderDash: [5, 5] },
                        border: { display: false }
                    },
                    x: {
                        ticks: { color: '#64748b', font: { size: 11 } },
                        grid: { display: false },
                        border: { display: false }
                    }
                }
            }
        });
    }

    // Revenue Distribution - Enhanced creative doughnut
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        charts.revenue = new Chart(revenueCtx, {
            type: 'doughnut',
            data: {
                labels: ['BD', 'GCP', 'FSR', 'Farming'],
                datasets: [{
                    data: [35, 25, 20, 20],
                    backgroundColor: [
                        '#2563eb',
                        '#10b981',
                        '#f59e0b',
                        '#ef4444'
                    ],
                    borderColor: '#ffffff',
                    borderWidth: 3,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { 
                            color: '#64748b',
                            font: { size: 12, weight: '500' },
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 1,
                        cornerRadius: 8,
                        padding: 12,
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ' + context.parsed + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    // Client Satisfaction - Enhanced radar with creative styling
    const satisfactionCtx = document.getElementById('satisfactionChart');
    if (satisfactionCtx) {
        charts.satisfaction = new Chart(satisfactionCtx, {
            type: 'radar',
            data: {
                labels: ['Quality', 'Support', 'Value', 'Communication', 'Innovation'],
                datasets: [{
                    label: 'Current',
                    data: [8.7, 9.2, 7.8, 8.5, 9.0],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.2)',
                    borderWidth: 3,
                    pointBackgroundColor: '#2563eb',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }, {
                    label: 'Target',
                    data: [9.0, 9.5, 8.5, 9.0, 9.5],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    borderWidth: 3,
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#64748b', font: { size: 12, weight: '500' } }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 1,
                        cornerRadius: 8,
                        padding: 12
                    }
                },
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 10,
                        ticks: { 
                            color: '#64748b',
                            backdropColor: 'transparent',
                            font: { size: 10 }
                        },
                        grid: { 
                            color: '#dbeafe',
                            borderDash: [5, 5]
                        },
                        pointLabels: { 
                            color: '#0f172a',
                            font: { size: 12, weight: '600' }
                        }
                    }
                }
            }
        });
    }
}

// Analytics Charts
function initializeAnalyticsCharts() {
    // Revenue Trend Analysis - Enhanced with creative gradient and animations
    const revenueTrendCtx = document.getElementById('revenueTrendChart');
    if (revenueTrendCtx) {
        const gradient = revenueTrendCtx.getContext('2d').createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, 'rgba(37, 99, 235, 0.8)');
        gradient.addColorStop(1, 'rgba(37, 99, 235, 0.1)');
        
        charts.revenueTrend = new Chart(revenueTrendCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Revenue',
                    data: [180000, 220000, 195000, 280000, 320000, 350000],
                    borderColor: '#2563eb',
                    backgroundColor: gradient,
                    borderWidth: 4,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#2563eb',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 3,
                    pointRadius: 8,
                    pointHoverRadius: 12,
                    pointHoverBackgroundColor: '#3b82f6'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 2,
                        cornerRadius: 12,
                        padding: 16,
                        titleFont: { size: 14, weight: '600' },
                        bodyFont: { size: 12 },
                        callbacks: {
                            label: function(context) {
                                return 'Revenue: $' + context.parsed.y.toLocaleString();
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { 
                            color: '#64748b',
                            font: { size: 12, weight: '500' },
                            callback: function(value) {
                                return '$' + (value / 1000) + 'K';
                            }
                        },
                        grid: { 
                            color: '#dbeafe',
                            borderDash: [8, 4]
                        },
                        border: { display: false }
                    },
                    x: {
                        ticks: { 
                            color: '#64748b',
                            font: { size: 12, weight: '500' }
                        },
                        grid: { display: false },
                        border: { display: false }
                    }
                },
                animation: {
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    // Business Development Performance - Enhanced with creative combination
    const bdPerformanceCtx = document.getElementById('bdPerformanceChart');
    if (bdPerformanceCtx) {
        const barGradient = bdPerformanceCtx.getContext('2d').createLinearGradient(0, 0, 0, 300);
        barGradient.addColorStop(0, 'rgba(37, 99, 235, 0.8)');
        barGradient.addColorStop(1, 'rgba(37, 99, 235, 0.3)');
        
        charts.bdPerformance = new Chart(bdPerformanceCtx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Leads Generated',
                    data: [65, 78, 90, 81, 96, 105],
                    backgroundColor: barGradient,
                    borderColor: '#2563eb',
                    borderWidth: 2,
                    borderRadius: 8,
                    borderSkipped: false
                }, {
                    label: 'Conversion Rate (%)',
                    data: [43, 45, 44, 47, 45, 46],
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderColor: '#10b981',
                    borderWidth: 3,
                    tension: 0.4,
                    type: 'line',
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 8,
                    pointHoverRadius: 12,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { 
                            color: '#64748b',
                            font: { size: 12, weight: '500' },
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 2,
                        cornerRadius: 12,
                        padding: 16
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#64748b', font: { size: 11 } },
                        grid: { color: '#dbeafe', borderDash: [8, 4] },
                        border: { display: false }
                    },
                    x: {
                        ticks: { color: '#64748b', font: { size: 11 } },
                        grid: { display: false },
                        border: { display: false }
                    }
                },
                animation: {
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    // Partnership Effectiveness - Enhanced creative doughnut
    const partnershipCtx = document.getElementById('partnershipChart');
    if (partnershipCtx) {
        charts.partnership = new Chart(partnershipCtx, {
            type: 'doughnut',
            data: {
                labels: ['GCP', 'FSR', 'Direct', 'Referral'],
                datasets: [{
                    data: [42, 28, 18, 12],
                    backgroundColor: [
                        '#2563eb',
                        '#10b981',
                        '#f59e0b',
                        '#ef4444'
                    ],
                    borderColor: '#ffffff',
                    borderWidth: 3,
                    hoverOffset: 8,
                    hoverBorderWidth: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { 
                            color: '#64748b',
                            font: { size: 12, weight: '500' },
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 2,
                        cornerRadius: 12,
                        padding: 16,
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ' + context.parsed + '%';
                            }
                        }
                    }
                },
                animation: {
                    animateRotate: true,
                    animateScale: true,
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    // Client Retention Metrics - Enhanced with creative dual area chart
    const retentionCtx = document.getElementById('retentionChart');
    if (retentionCtx) {
        const newClientsGradient = retentionCtx.getContext('2d').createLinearGradient(0, 0, 0, 300);
        newClientsGradient.addColorStop(0, 'rgba(37, 99, 235, 0.8)');
        newClientsGradient.addColorStop(1, 'rgba(37, 99, 235, 0.1)');
        
        const returningGradient = retentionCtx.getContext('2d').createLinearGradient(0, 0, 0, 300);
        returningGradient.addColorStop(0, 'rgba(16, 185, 129, 0.8)');
        returningGradient.addColorStop(1, 'rgba(16, 185, 129, 0.1)');
        
        charts.retention = new Chart(retentionCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'New Clients',
                    data: [8, 12, 6, 10, 8, 4],
                    borderColor: '#2563eb',
                    backgroundColor: newClientsGradient,
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#2563eb',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 8,
                    pointHoverRadius: 12
                }, {
                    label: 'Returning Clients',
                    data: [145, 147, 151, 153, 155, 162],
                    borderColor: '#10b981',
                    backgroundColor: returningGradient,
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 8,
                    pointHoverRadius: 12
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { 
                            color: '#64748b',
                            font: { size: 12, weight: '500' },
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 2,
                        cornerRadius: 12,
                        padding: 16
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { color: '#64748b', font: { size: 11 } },
                        grid: { color: '#dbeafe', borderDash: [8, 4] },
                        border: { display: false }
                    },
                    x: {
                        ticks: { color: '#64748b', font: { size: 11 } },
                        grid: { display: false },
                        border: { display: false }
                    }
                },
                animation: {
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    // Revenue by Module - Enhanced with creative stacked bars
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        charts.revenue = new Chart(revenueCtx, {
            type: 'bar',
            data: {
                labels: ['BD', 'GCP', 'FSR', 'Farming'],
                datasets: [{
                    label: 'Revenue',
                    data: [890000, 650000, 520000, 340000],
                    backgroundColor: [
                        'rgba(37, 99, 235, 0.8)',
                        'rgba(16, 185, 129, 0.8)',
                        'rgba(245, 158, 11, 0.8)',
                        'rgba(239, 68, 68, 0.8)'
                    ],
                    borderColor: [
                        '#2563eb',
                        '#10b981',
                        '#f59e0b',
                        '#ef4444'
                    ],
                    borderWidth: 2,
                    borderRadius: 8,
                    borderSkipped: false,
                    hoverBackgroundColor: [
                        'rgba(37, 99, 235, 1)',
                        'rgba(16, 185, 129, 1)',
                        'rgba(245, 158, 11, 1)',
                        'rgba(239, 68, 68, 1)'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 2,
                        cornerRadius: 12,
                        padding: 16,
                        callbacks: {
                            label: function(context) {
                                return '$' + (context.parsed.y / 1000) + 'K';
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { 
                            color: '#64748b',
                            font: { size: 11 },
                            callback: function(value) {
                                return '$' + (value / 1000) + 'K';
                            }
                        },
                        grid: { 
                            color: '#dbeafe',
                            borderDash: [8, 4]
                        },
                        border: { display: false }
                    },
                    x: {
                        ticks: { color: '#64748b', font: { size: 12, weight: '500' } },
                        grid: { display: false },
                        border: { display: false }
                    }
                },
                animation: {
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    // Lead Source Analysis - Enhanced creative polar area
    const leadSourceCtx = document.getElementById('leadSourceChart');
    if (leadSourceCtx) {
        charts.leadSource = new Chart(leadSourceCtx, {
            type: 'polarArea',
            data: {
                labels: ['Website', 'LinkedIn', 'Referral', 'Email', 'Conference', 'Trade Show'],
                datasets: [{
                    data: [35, 25, 20, 12, 5, 3],
                    backgroundColor: [
                        'rgba(37, 99, 235, 0.9)',
                        'rgba(59, 130, 246, 0.8)',
                        'rgba(37, 99, 235, 0.7)',
                        'rgba(37, 99, 235, 0.6)',
                        'rgba(37, 99, 235, 0.5)',
                        'rgba(37, 99, 235, 0.4)'
                    ],
                    borderColor: '#ffffff',
                    borderWidth: 2,
                    hoverBackgroundColor: [
                        'rgba(37, 99, 235, 1)',
                        'rgba(59, 130, 246, 1)',
                        'rgba(37, 99, 235, 0.9)',
                        'rgba(37, 99, 235, 0.8)',
                        'rgba(37, 99, 235, 0.7)',
                        'rgba(37, 99, 235, 0.6)'
                    ],
                    hoverBorderWidth: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 2,
                        cornerRadius: 12,
                        padding: 16,
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ' + context.parsed + '%';
                            }
                        }
                    }
                },
                scales: {
                    r: {
                        beginAtZero: true,
                        ticks: { 
                            color: '#64748b',
                            backdropColor: 'transparent',
                            font: { size: 10 }
                        },
                        grid: { 
                            color: '#dbeafe',
                            borderDash: [8, 4]
                        },
                        pointLabels: { 
                            color: '#0f172a',
                            font: { size: 12, weight: '600' }
                        }
                    }
                },
                animation: {
                    animateRotate: true,
                    animateScale: true,
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    // Team Performance - Enhanced creative radar
    const teamPerformanceCtx = document.getElementById('teamPerformanceChart');
    if (teamPerformanceCtx) {
        charts.teamPerformance = new Chart(teamPerformanceCtx, {
            type: 'radar',
            data: {
                labels: ['Leads', 'Deals', 'Revenue', 'Satisfaction', 'Efficiency'],
                datasets: [{
                    label: 'Sarah Johnson',
                    data: [85, 78, 92, 88, 90],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.2)',
                    borderWidth: 3,
                    pointBackgroundColor: '#2563eb',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 8,
                    pointHoverRadius: 12
                }, {
                    label: 'Michael Chen',
                    data: [92, 85, 88, 85, 87],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    borderWidth: 3,
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 8,
                    pointHoverRadius: 12
                }, {
                    label: 'James Brown',
                    data: [78, 82, 85, 90, 83],
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.2)',
                    borderWidth: 3,
                    pointBackgroundColor: '#f59e0b',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 8,
                    pointHoverRadius: 12
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { 
                            color: '#64748b',
                            font: { size: 12, weight: '500' },
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 2,
                        cornerRadius: 12,
                        padding: 16
                    }
                },
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100,
                        ticks: { 
                            color: '#64748b',
                            backdropColor: 'transparent',
                            font: { size: 10 }
                        },
                        grid: { 
                            color: '#dbeafe',
                            borderDash: [8, 4]
                        },
                        pointLabels: { 
                            color: '#0f172a',
                            font: { size: 12, weight: '600' }
                        }
                    }
                },
                animation: {
                    duration: 2000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }
}

// Module Charts Initialization
function initializeModuleCharts() {
    // Leads Charts
    initializeLeadsCharts();
    
    // Deals Charts
    initializeDealsCharts();
    
    // GCP Charts
    initializeGCPCharts();
    
    // FSR Charts
    initializeFSRCharts();
    
    // Farming Charts
    initializeFarmingCharts();
}

function initializeLeadsCharts() {
    // Lead Generation Trend - Enhanced with creative gradient
    const leadsTrendCtx = document.getElementById('leadsTrendChart');
    if (leadsTrendCtx) {
        const gradient = leadsTrendCtx.getContext('2d').createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, 'rgba(37, 99, 235, 0.8)');
        gradient.addColorStop(1, 'rgba(37, 99, 235, 0.1)');
        
        charts.leadsTrend = new Chart(leadsTrendCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Leads Generated',
                    data: [12, 19, 15, 25, 22, 30],
                    borderColor: '#2563eb',
                    backgroundColor: gradient,
                    borderWidth: 4,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#2563eb',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 3,
                    pointRadius: 8,
                    pointHoverRadius: 12
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 2,
                        cornerRadius: 12,
                        padding: 16
                    }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b', font: { size: 11 } }, grid: { color: '#dbeafe', borderDash: [8, 4] }, border: { display: false } },
                    x: { ticks: { color: '#64748b', font: { size: 11 } }, grid: { display: false }, border: { display: false } }
                },
                animation: { duration: 2000, easing: 'easeInOutQuart' }
            }
        });
    }

    // Conversion Funnel - Enhanced with creative gradient bars
    const leadsFunnelCtx = document.getElementById('leadsFunnelChart');
    if (leadsFunnelCtx) {
        const funnelGradient = leadsFunnelCtx.getContext('2d').createLinearGradient(0, 0, 0, 300);
        funnelGradient.addColorStop(0, 'rgba(37, 99, 235, 0.8)');
        funnelGradient.addColorStop(1, 'rgba(37, 99, 235, 0.3)');
        
        charts.leadsFunnel = new Chart(leadsFunnelCtx, {
            type: 'bar',
            data: {
                labels: ['Leads', 'Qualified', 'Proposal', 'Negotiation', 'Closed'],
                datasets: [{
                    label: 'Conversion Funnel',
                    data: [100, 65, 35, 20, 12],
                    backgroundColor: funnelGradient,
                    borderColor: '#2563eb',
                    borderWidth: 2,
                    borderRadius: 8,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 2,
                        cornerRadius: 12,
                        padding: 16
                    }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b', font: { size: 11 } }, grid: { color: '#dbeafe', borderDash: [8, 4] }, border: { display: false } },
                    x: { ticks: { color: '#64748b', font: { size: 11 } }, grid: { display: false }, border: { display: false } }
                },
                animation: { duration: 2000, easing: 'easeInOutQuart' }
            }
        });
    }

    // Lead Sources - Enhanced creative doughnut
    const leadsSourceCtx = document.getElementById('leadsSourceChart');
    if (leadsSourceCtx) {
        charts.leadsSource = new Chart(leadsSourceCtx, {
            type: 'doughnut',
            data: {
                labels: ['Website', 'LinkedIn', 'Referral', 'Email', 'Conference'],
                datasets: [{
                    data: [35, 25, 20, 12, 8],
                    backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
                    borderColor: '#ffffff',
                    borderWidth: 3,
                    hoverOffset: 8,
                    hoverBorderWidth: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#64748b', font: { size: 12, weight: '500' }, padding: 20, usePointStyle: true, pointStyle: 'circle' }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 2,
                        cornerRadius: 12,
                        padding: 16
                    }
                },
                animation: { animateRotate: true, animateScale: true, duration: 2000, easing: 'easeInOutQuart' }
            }
        });
    }

    // Temperature Distribution - Enhanced creative pie
    const leadsTempCtx = document.getElementById('leadsTempChart');
    if (leadsTempCtx) {
        charts.leadsTemp = new Chart(leadsTempCtx, {
            type: 'pie',
            data: {
                labels: ['Hot', 'Warm', 'Cold'],
                datasets: [{
                    data: [33, 50, 17],
                    backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6'],
                    borderColor: '#ffffff',
                    borderWidth: 3,
                    hoverOffset: 8,
                    hoverBorderWidth: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#64748b', font: { size: 12, weight: '500' }, padding: 20, usePointStyle: true, pointStyle: 'circle' }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#2563eb',
                        borderWidth: 2,
                        cornerRadius: 12,
                        padding: 16
                    }
                },
                animation: { animateRotate: true, animateScale: true, duration: 2000, easing: 'easeInOutQuart' }
            }
        });
    }
}

function initializeDealsCharts() {
    // Deal Pipeline
    const dealsPipelineCtx = document.getElementById('dealsPipelineChart');
    if (dealsPipelineCtx) {
        charts.dealsPipeline = new Chart(dealsPipelineCtx, {
            type: 'bar',
            data: {
                labels: ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won'],
                datasets: [{
                    label: 'Deal Count',
                    data: [42, 28, 15, 8, 4],
                    backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }

    // Deal Value by Stage
    const dealsValueCtx = document.getElementById('dealsValueChart');
    if (dealsValueCtx) {
        charts.dealsValue = new Chart(dealsValueCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Total Deal Value',
                    data: [180000, 220000, 195000, 280000, 320000, 350000],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b', callback: function(value) { return '$' + (value / 1000) + 'K'; } }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }

    // Win Rate Trend
    const dealsWinRateCtx = document.getElementById('dealsWinRateChart');
    if (dealsWinRateCtx) {
        charts.dealsWinRate = new Chart(dealsWinRateCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Win Rate %',
                    data: [65, 68, 62, 70, 72, 75],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, max: 100, ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }

    // Average Deal Size
    const dealsSizeCtx = document.getElementById('dealsSizeChart');
    if (dealsSizeCtx) {
        charts.dealsSize = new Chart(dealsSizeCtx, {
            type: 'bar',
            data: {
                labels: ['Q1', 'Q2', 'Q3', 'Q4'],
                datasets: [{
                    label: 'Average Deal Size',
                    data: [45000, 52000, 48000, 58000],
                    backgroundColor: '#2563eb'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b', callback: function(value) { return '$' + (value / 1000) + 'K'; } }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }
}

function initializeGCPCharts() {
    // GCP Fund Status
    const gcpFundsCtx = document.getElementById('gcpFundsChart');
    if (gcpFundsCtx) {
        charts.gcpFunds = new Chart(gcpFundsCtx, {
            type: 'bar',
            data: {
                labels: ['DAF', 'PSF', 'MDF'],
                datasets: [{
                    label: 'Approved',
                    data: [8, 6, 5],
                    backgroundColor: '#10b981'
                }, {
                    label: 'Pending',
                    data: [3, 2, 1],
                    backgroundColor: '#f59e0b'
                }, {
                    label: 'Rejected',
                    data: [1, 0, 1],
                    backgroundColor: '#ef4444'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { color: '#64748b' } }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }

    // Approval Success Rate
    const gcpApprovalCtx = document.getElementById('gcpApprovalChart');
    if (gcpApprovalCtx) {
        charts.gcpApproval = new Chart(gcpApprovalCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Success Rate %',
                    data: [75, 78, 82, 80, 85, 88],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, max: 100, ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }

    // GCP Revenue Growth
    const gcpRevenueCtx = document.getElementById('gcpRevenueChart');
    if (gcpRevenueCtx) {
        charts.gcpRevenue = new Chart(gcpRevenueCtx, {
            type: 'bar',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'GCP Revenue',
                    data: [45000, 52000, 48000, 65000, 72000, 85000],
                    backgroundColor: '#2563eb'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b', callback: function(value) { return '$' + (value / 1000) + 'K'; } }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }

    // FSR Performance
    const gcpFSRCtx = document.getElementById('gcpFSRChart');
    if (gcpFSRCtx) {
        charts.gcpFSR = new Chart(gcpFSRCtx, {
            type: 'radar',
            data: {
                labels: ['Technical', 'Communication', 'Closing', 'Support', 'Efficiency'],
                datasets: [{
                    label: 'Alice Johnson',
                    data: [85, 90, 88, 92, 87],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.2)'
                }, {
                    label: 'Bob Smith',
                    data: [78, 85, 82, 80, 83],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.2)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { color: '#64748b' } }
                },
                scales: {
                    r: { beginAtZero: true, max: 100, ticks: { color: '#64748b' }, grid: { color: '#dbeafe' }, pointLabels: { color: '#64748b' } }
                }
            }
        });
    }
}

function initializeFSRCharts() {
    // FSR Performance Metrics
    const fsrPerformanceCtx = document.getElementById('fsrPerformanceChart');
    if (fsrPerformanceCtx) {
        charts.fsrPerformance = new Chart(fsrPerformanceCtx, {
            type: 'bar',
            data: {
                labels: ['Alice', 'Bob', 'Carol', 'David'],
                datasets: [{
                    label: 'Projects Completed',
                    data: [12, 8, 10, 6],
                    backgroundColor: '#2563eb'
                }, {
                    label: 'Client Satisfaction',
                    data: [9.2, 8.5, 8.8, 9.0],
                    backgroundColor: '#10b981'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { color: '#64748b' } }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }

    // Support Level Distribution
    const fsrSupportCtx = document.getElementById('fsrSupportChart');
    if (fsrSupportCtx) {
        charts.fsrSupport = new Chart(fsrSupportCtx, {
            type: 'doughnut',
            data: {
                labels: ['Premium', 'Standard', 'Basic'],
                datasets: [{
                    data: [3, 1, 0],
                    backgroundColor: ['#2563eb', '#10b981', '#f59e0b']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { color: '#64748b' } }
                }
            }
        });
    }

    // Domain Expertise
    const fsrDomainCtx = document.getElementById('fsrDomainChart');
    if (fsrDomainCtx) {
        charts.fsrDomain = new Chart(fsrDomainCtx, {
            type: 'bar',
            data: {
                labels: ['Cloud Computing', 'Enterprise', 'AI/ML', 'Data Analytics'],
                datasets: [{
                    label: 'Number of FSRs',
                    data: [2, 1, 1, 0],
                    backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }

    // FSR Utilization
    const fsrUtilizationCtx = document.getElementById('fsrUtilizationChart');
    if (fsrUtilizationCtx) {
        charts.fsrUtilization = new Chart(fsrUtilizationCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Utilization %',
                    data: [75, 82, 78, 85, 88, 92],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, max: 100, ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }
}

function initializeFarmingCharts() {
    // Client Health Distribution
    const farmingHealthCtx = document.getElementById('farmingHealthChart');
    if (farmingHealthCtx) {
        charts.farmingHealth = new Chart(farmingHealthCtx, {
            type: 'pie',
            data: {
                labels: ['High (8-10)', 'Medium (6-7)', 'Low (1-5)'],
                datasets: [{
                    data: [12, 4, 2],
                    backgroundColor: ['#10b981', '#f59e0b', '#ef4444']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { color: '#64748b' } }
                }
            }
        });
    }

    // Revenue Retention
    const farmingRetentionCtx = document.getElementById('farmingRetentionChart');
    if (farmingRetentionCtx) {
        charts.farmingRetention = new Chart(farmingRetentionCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Retention Rate %',
                    data: [92, 94, 91, 93, 95, 96],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, max: 100, ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }

    // Project Lifecycle
    const farmingLifecycleCtx = document.getElementById('farmingLifecycleChart');
    if (farmingLifecycleCtx) {
        charts.farmingLifecycle = new Chart(farmingLifecycleCtx, {
            type: 'bar',
            data: {
                labels: ['Implementation', 'Optimization', 'Support', 'Completed'],
                datasets: [{
                    label: 'Number of Projects',
                    data: [8, 6, 4, 6],
                    backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }

    // Customer Value Growth
    const farmingValueCtx = document.getElementById('farmingValueChart');
    if (farmingValueCtx) {
        charts.farmingValue = new Chart(farmingValueCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Average Customer Value',
                    data: [85000, 88000, 92000, 95000, 98000, 102000],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, ticks: { color: '#64748b', callback: function(value) { return '$' + (value / 1000) + 'K'; } }, grid: { color: '#dbeafe' } },
                    x: { ticks: { color: '#64748b' }, grid: { color: '#dbeafe' } }
                }
            }
        });
    }
}

// Ask Jays AI Functions
function initializeAskBox() {
    const askBoxBtn = document.getElementById('askBoxBtn');
    const askBoxModal = document.getElementById('askBoxModal');
    const closeBtn = document.querySelector('.ask-box-close');
    const sendBtn = document.getElementById('sendQuery');
    const queryInput = document.getElementById('aiQuery');

    if (askBoxBtn) {
        askBoxBtn.addEventListener('click', function() {
            askBoxModal.classList.add('show');
            queryInput.focus();
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            askBoxModal.classList.remove('show');
        });
    }

    if (sendBtn) {
        sendBtn.addEventListener('click', function() {
            const query = queryInput.value.trim();
            if (query) {
                sendAIQuery(query);
                queryInput.value = '';
            }
        });
    }

    if (queryInput) {
        queryInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const query = this.value.trim();
                if (query) {
                    sendAIQuery(query);
                    this.value = '';
                }
            }
        });
    }

    // Close modal when clicking outside
    askBoxModal.addEventListener('click', function(e) {
        if (e.target === askBoxModal) {
            askBoxModal.classList.remove('show');
        }
    });
}

function sendAIQuery(query) {
    const chatMessages = document.getElementById('chatMessages');
    
    // Add user message
    const userMessage = document.createElement('div');
    userMessage.className = 'user-message';
    userMessage.innerHTML = `
        <i class="fas fa-user"></i>
        <p>${query}</p>
    `;
    chatMessages.appendChild(userMessage);

    // Simulate AI response
    setTimeout(() => {
        const aiMessage = document.createElement('div');
        aiMessage.className = 'ai-message';
        aiMessage.innerHTML = `
            <i class="fas fa-robot"></i>
            <p>I'm analyzing your query about "${query}". Based on the CRM data, here's what I found:</p>
        `;
        chatMessages.appendChild(aiMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);
}

// URL Parameter Handling
function handleURLParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const panel = urlParams.get('panel');
    
    if (panel && panel !== 'executive') {
        switchToPanel(panel);
    }
}

// Note Detail Functions
function openLeadDetail(leadId) {
    showNotification(`Opening lead detail for Lead #${leadId}`, 'info');
    // In a real implementation, this would open a vertical detail view
}

function openDealDetail(dealId) {
    showNotification(`Opening deal detail for Deal #${dealId}`, 'info');
}

function openGCPDetail(gcpId) {
    showNotification(`Opening GCP detail for Partnership #${gcpId}`, 'info');
}

function openFSRDetail(fsrId) {
    showNotification(`Opening FSR detail for FSR #${fsrId}`, 'info');
}

function openFarmingDetail(farmingId) {
    showNotification(`Opening farming detail for Project #${farmingId}`, 'info');
}

function openProposalDetail(proposalId) {
    showNotification(`Opening proposal detail for Proposal #${proposalId}`, 'info');
}

function openWallLabsDetail(projectId) {
    showNotification(`Opening Walt Labs detail for Project #${projectId}`, 'info');
}

function openChartDetail(chartType) {
    showNotification(`Opening detailed view for ${chartType} chart`, 'info');
}

// Utility Functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${getNotificationIcon(type)}"></i>
        <span>${message}</span>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function getNotificationIcon(type) {
    switch(type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

function setupNavigation() {
    // Additional navigation setup if needed
}

function setupPanelContent() {
    // Additional panel content setup if needed
}

// Filter Functions
function initializeFilters() {
    // Leads Filters
    setTimeout(() => {
        const leadsTagFilter = document.getElementById('leadsTagFilter');
        const leadsTempFilter = document.getElementById('leadsTempFilter');
        const leadsSizeFilter = document.getElementById('leadsSizeFilter');
        const leadsSearchFilter = document.getElementById('leadsSearchFilter');

        if (leadsTagFilter) leadsTagFilter.addEventListener('change', filterLeadsTable);
        if (leadsTempFilter) leadsTempFilter.addEventListener('change', filterLeadsTable);
        if (leadsSizeFilter) leadsSizeFilter.addEventListener('change', filterLeadsTable);
        if (leadsSearchFilter) leadsSearchFilter.addEventListener('input', filterLeadsTable);

        // Deals Filters
        const dealsTagFilter = document.getElementById('dealsTagFilter');
        const dealsStageFilter = document.getElementById('dealsStageFilter');
        const dealsGCPFilter = document.getElementById('dealsGCPFilter');
        const dealsSearchFilter = document.getElementById('dealsSearchFilter');

        if (dealsTagFilter) dealsTagFilter.addEventListener('change', filterDealsTable);
        if (dealsStageFilter) dealsStageFilter.addEventListener('change', filterDealsTable);
        if (dealsGCPFilter) dealsGCPFilter.addEventListener('change', filterDealsTable);
        if (dealsSearchFilter) dealsSearchFilter.addEventListener('input', filterDealsTable);

        // GCP Filters
        const gcpDAFFilter = document.getElementById('gcpDAFFilter');
        const gcpPSFFilter = document.getElementById('gcpPSFFilter');
        const gcpMDFFilter = document.getElementById('gcpMDFFilter');
        const gcpSearchFilter = document.getElementById('gcpSearchFilter');

        if (gcpDAFFilter) gcpDAFFilter.addEventListener('change', filterGCPTable);
        if (gcpPSFFilter) gcpPSFFilter.addEventListener('change', filterGCPTable);
        if (gcpMDFFilter) gcpMDFFilter.addEventListener('change', filterGCPTable);
        if (gcpSearchFilter) gcpSearchFilter.addEventListener('input', filterGCPTable);

        // FSR Filters
        const fsrRoleFilter = document.getElementById('fsrRoleFilter');
        const fsrSupportFilter = document.getElementById('fsrSupportFilter');
        const fsrDomainFilter = document.getElementById('fsrDomainFilter');
        const fsrSearchFilter = document.getElementById('fsrSearchFilter');

        if (fsrRoleFilter) fsrRoleFilter.addEventListener('change', filterFSRTable);
        if (fsrSupportFilter) fsrSupportFilter.addEventListener('change', filterFSRTable);
        if (fsrDomainFilter) fsrDomainFilter.addEventListener('change', filterFSRTable);
        if (fsrSearchFilter) fsrSearchFilter.addEventListener('input', filterFSRTable);

        // Farming Filters
        const farmingTypeFilter = document.getElementById('farmingTypeFilter');
        const farmingPhaseFilter = document.getElementById('farmingPhaseFilter');
        const farmingHealthFilter = document.getElementById('farmingHealthFilter');
        const farmingSearchFilter = document.getElementById('farmingSearchFilter');

        if (farmingTypeFilter) farmingTypeFilter.addEventListener('change', filterFarmingTables);
        if (farmingPhaseFilter) farmingPhaseFilter.addEventListener('change', filterFarmingTables);
        if (farmingHealthFilter) farmingHealthFilter.addEventListener('change', filterFarmingTables);
        if (farmingSearchFilter) farmingSearchFilter.addEventListener('input', filterFarmingTables);
    }, 100);
}

function filterLeadsTable() {
    const table = document.getElementById('leadsTableBody');
    if (!table) return;

    const tagFilter = document.getElementById('leadsTagFilter').value;
    const tempFilter = document.getElementById('leadsTempFilter').value;
    const sizeFilter = document.getElementById('leadsSizeFilter').value;
    const searchFilter = document.getElementById('leadsSearchFilter').value.toLowerCase();

    const rows = table.querySelectorAll('tr');
    rows.forEach(row => {
        const tag = row.getAttribute('data-tag');
        const temp = row.getAttribute('data-temp');
        const size = row.getAttribute('data-size');
        const text = row.textContent.toLowerCase();

        const tagMatch = !tagFilter || tag === tagFilter;
        const tempMatch = !tempFilter || temp === tempFilter;
        const sizeMatch = !sizeFilter || size === sizeFilter;
        const searchMatch = !searchFilter || text.includes(searchFilter);

        row.style.display = tagMatch && tempMatch && sizeMatch && searchMatch ? '' : 'none';
    });
}

function filterDealsTable() {
    const table = document.getElementById('dealsTableBody');
    if (!table) return;

    const tagFilter = document.getElementById('dealsTagFilter').value;
    const stageFilter = document.getElementById('dealsStageFilter').value;
    const gcpFilter = document.getElementById('dealsGCPFilter').value;
    const searchFilter = document.getElementById('dealsSearchFilter').value.toLowerCase();

    const rows = table.querySelectorAll('tr');
    rows.forEach(row => {
        const tag = row.getAttribute('data-tag');
        const stage = row.getAttribute('data-stage');
        const gcp = row.getAttribute('data-gcp');
        const text = row.textContent.toLowerCase();

        const tagMatch = !tagFilter || tag === tagFilter;
        const stageMatch = !stageFilter || stage === stageFilter;
        const gcpMatch = !gcpFilter || gcp === gcpFilter;
        const searchMatch = !searchFilter || text.includes(searchFilter);

        row.style.display = tagMatch && stageMatch && gcpMatch && searchMatch ? '' : 'none';
    });
}

function filterGCPTable() {
    const table = document.getElementById('gcpTableBody');
    if (!table) return;

    const dafFilter = document.getElementById('gcpDAFFilter').value;
    const psfFilter = document.getElementById('gcpPSFFilter').value;
    const mdfFilter = document.getElementById('gcpMDFFilter').value;
    const searchFilter = document.getElementById('gcpSearchFilter').value.toLowerCase();

    const rows = table.querySelectorAll('tr');
    rows.forEach(row => {
        const daf = row.getAttribute('data-daf');
        const psf = row.getAttribute('data-psf');
        const mdf = row.getAttribute('data-mdf');
        const text = row.textContent.toLowerCase();

        const dafMatch = !dafFilter || daf === dafFilter;
        const psfMatch = !psfFilter || psf === psfFilter;
        const mdfMatch = !mdfFilter || mdf === mdfFilter;
        const searchMatch = !searchFilter || text.includes(searchFilter);

        row.style.display = dafMatch && psfMatch && mdfMatch && searchMatch ? '' : 'none';
    });
}

function filterFSRTable() {
    const table = document.getElementById('fsrTableBody');
    if (!table) return;

    const roleFilter = document.getElementById('fsrRoleFilter').value;
    const supportFilter = document.getElementById('fsrSupportFilter').value;
    const domainFilter = document.getElementById('fsrDomainFilter').value;
    const searchFilter = document.getElementById('fsrSearchFilter').value.toLowerCase();

    const rows = table.querySelectorAll('tr');
    rows.forEach(row => {
        const role = row.getAttribute('data-role');
        const support = row.getAttribute('data-support');
        const domain = row.getAttribute('data-domain');
        const text = row.textContent.toLowerCase();

        const roleMatch = !roleFilter || role === roleFilter;
        const supportMatch = !supportFilter || support === supportFilter;
        const domainMatch = !domainFilter || domain === domainFilter;
        const searchMatch = !searchFilter || text.includes(searchFilter);

        row.style.display = roleMatch && supportMatch && domainMatch && searchMatch ? '' : 'none';
    });
}

function filterFarmingTables() {
    const liveTable = document.getElementById('farmingLiveTableBody');
    const completedTable = document.getElementById('farmingCompletedTableBody');
    
    const typeFilter = document.getElementById('farmingTypeFilter').value;
    const phaseFilter = document.getElementById('farmingPhaseFilter').value;
    const healthFilter = document.getElementById('farmingHealthFilter').value;
    const searchFilter = document.getElementById('farmingSearchFilter').value.toLowerCase();

    // Filter live projects table
    if (liveTable) {
        const rows = liveTable.querySelectorAll('tr');
        rows.forEach(row => {
            const type = row.getAttribute('data-type');
            const phase = row.getAttribute('data-phase');
            const health = row.getAttribute('data-health');
            const text = row.textContent.toLowerCase();

            const typeMatch = !typeFilter || type === typeFilter;
            const phaseMatch = !phaseFilter || phase === phaseFilter;
            const healthMatch = !healthFilter || health === healthFilter;
            const searchMatch = !searchFilter || text.includes(searchFilter);

            row.style.display = typeMatch && phaseMatch && healthMatch && searchMatch ? '' : 'none';
        });
    }

    // Filter completed projects table
    if (completedTable) {
        const rows = completedTable.querySelectorAll('tr');
        rows.forEach(row => {
            const type = row.getAttribute('data-type');
            const phase = row.getAttribute('data-phase');
            const health = row.getAttribute('data-health');
            const text = row.textContent.toLowerCase();

            const typeMatch = !typeFilter || type === typeFilter;
            const phaseMatch = !phaseFilter || phase === phaseFilter;
            const healthMatch = !healthFilter || health === healthFilter;
            const searchMatch = !searchFilter || text.includes(searchFilter);

            row.style.display = typeMatch && phaseMatch && healthMatch && searchMatch ? '' : 'none';
        });
    }
}

// Clear Filter Functions
function clearLeadsFilters() {
    document.getElementById('leadsTagFilter').value = '';
    document.getElementById('leadsTempFilter').value = '';
    document.getElementById('leadsSizeFilter').value = '';
    document.getElementById('leadsSearchFilter').value = '';
    filterLeadsTable();
}

function clearDealsFilters() {
    document.getElementById('dealsTagFilter').value = '';
    document.getElementById('dealsStageFilter').value = '';
    document.getElementById('dealsGCPFilter').value = '';
    document.getElementById('dealsSearchFilter').value = '';
    filterDealsTable();
}

function clearGCPFilters() {
    document.getElementById('gcpDAFFilter').value = '';
    document.getElementById('gcpPSFFilter').value = '';
    document.getElementById('gcpMDFFilter').value = '';
    document.getElementById('gcpSearchFilter').value = '';
    filterGCPTable();
}

function clearFSRFilters() {
    document.getElementById('fsrRoleFilter').value = '';
    document.getElementById('fsrSupportFilter').value = '';
    document.getElementById('fsrDomainFilter').value = '';
    document.getElementById('fsrSearchFilter').value = '';
    filterFSRTable();
}

function clearFarmingFilters() {
    document.getElementById('farmingTypeFilter').value = '';
    document.getElementById('farmingPhaseFilter').value = '';
    document.getElementById('farmingHealthFilter').value = '';
    document.getElementById('farmingSearchFilter').value = '';
    filterFarmingTables();
}

// Export functions for global access
window.openLeadDetail = openLeadDetail;
window.openDealDetail = openDealDetail;
window.openGCPDetail = openGCPDetail;
window.openFSRDetail = openFSRDetail;
window.openFarmingDetail = openFarmingDetail;
window.openProposalDetail = openProposalDetail;
window.openWallLabsDetail = openWallLabsDetail;
window.openChartDetail = openChartDetail;
window.showNotification = showNotification;
window.closeAskBox = function() {
    document.getElementById('askBoxModal').classList.remove('show');
};
window.clearLeadsFilters = clearLeadsFilters;
window.clearDealsFilters = clearDealsFilters;
window.clearGCPFilters = clearGCPFilters;
window.clearFSRFilters = clearFSRFilters;
window.clearFarmingFilters = clearFarmingFilters;

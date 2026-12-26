(function () {
    const scriptEl = document.currentScript;
    const base = (scriptEl && scriptEl.getAttribute('data-base')) || '';
    const path = (window.location.pathname || '').toLowerCase();

    function isActive(target) {
        if (target === 'index.html') return path === '/' || path.endsWith('/index.html') || path.endsWith('/');
        return path.endsWith('/' + target.toLowerCase());
    }

    // 1. Inject scoped, self-contained unified header styles (matching Home Screen header)
    if (!document.getElementById('ss-unified-header-css')) {
        const style = document.createElement('style');
        style.id = 'ss-unified-header-css';
        style.textContent = `
            :root {
                --ss-gold: #d4af37;
                --ss-gold-light: #f3cd57;
                --ss-gold-glow: rgba(212, 175, 55, 0.16);
                --ss-gold-border: rgba(212, 175, 55, 0.28);
                --ss-bg-header: rgba(6, 16, 30, 0.88);
                --ss-bg-header-scrolled: rgba(4, 11, 22, 0.96);
                --ss-bg-card: rgba(12, 22, 40, 0.96);
                --ss-text-main: #f8fafc;
                --ss-text-slate: #cbd5e1;
                --ss-text-muted: #94a3b8;
                --ss-border: rgba(255, 255, 255, 0.09);
            }

            [data-theme="light"] {
                --ss-bg-header: rgba(255, 255, 255, 0.92);
                --ss-bg-header-scrolled: rgba(255, 255, 255, 0.98);
                --ss-bg-card: rgba(255, 255, 255, 0.98);
                --ss-text-main: #0f172a;
                --ss-text-slate: #334155;
                --ss-text-muted: #64748b;
                --ss-border: rgba(15, 23, 42, 0.1);
            }

            header#main-header.ss-unified-header {
                position: fixed !important;
                top: 0 !important;
                left: 0 !important;
                width: 100% !important;
                box-sizing: border-box !important;
                padding: 10px 5% !important;
                display: flex !important;
                justify-content: space-between !important;
                align-items: center !important;
                background: var(--ss-bg-header) !important;
                backdrop-filter: blur(18px) !important;
                -webkit-backdrop-filter: blur(18px) !important;
                z-index: 2000 !important;
                border-bottom: 1px solid var(--ss-border) !important;
                transition: padding 0.3s ease, background 0.3s ease, box-shadow 0.3s ease !important;
                font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif !important;
            }

            header#main-header.ss-unified-header.scrolled {
                padding: 8px 5% !important;
                background: var(--ss-bg-header-scrolled) !important;
                box-shadow: 0 6px 24px rgba(0, 0, 0, 0.25) !important;
            }

            #main-header.ss-unified-header .logo-group {
                display: flex !important;
                flex-direction: row !important;
                align-items: center !important;
                gap: 10px !important;
                text-decoration: none !important;
                flex-shrink: 0 !important;
            }

            #main-header.ss-unified-header .ss-logo-box {
                width: 36px;
                height: 36px;
                border-radius: 8px;
                overflow: hidden;
                background: #fff;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 2px 8px rgba(212, 175, 55, 0.18);
                border: 1px solid var(--ss-gold-border);
                flex-shrink: 0;
            }

            #main-header.ss-unified-header .ss-logo-box img {
                width: 100%;
                height: 100%;
                object-fit: contain;
                display: block;
            }

            #main-header.ss-unified-header .logo-text {
                font-family: 'Playfair Display', Georgia, serif !important;
                font-weight: 700 !important;
                font-size: 1.15rem !important;
                line-height: 1.1 !important;
                color: var(--ss-gold) !important;
                letter-spacing: 0.5px !important;
                text-transform: uppercase !important;
            }

            #main-header.ss-unified-header .logo-sub {
                font-size: 0.56rem !important;
                letter-spacing: 1.6px !important;
                color: var(--ss-text-muted) !important;
                text-transform: uppercase !important;
                font-weight: 600 !important;
                margin-top: 1px !important;
            }

            #main-header.ss-unified-header nav#main-nav {
                display: flex !important;
                align-items: center !important;
                gap: 20px !important;
            }

            #main-header.ss-unified-header .nav-links {
                display: flex !important;
                align-items: center !important;
                gap: 18px !important;
            }

            #main-header.ss-unified-header .nav-links > a,
            #main-header.ss-unified-header .nav-dropdown-item > a {
                color: var(--ss-text-slate) !important;
                text-decoration: none !important;
                font-weight: 500 !important;
                font-size: 0.86rem !important;
                position: relative !important;
                padding: 4px 0 !important;
                white-space: nowrap !important;
                transition: color 0.25s ease !important;
                display: inline-flex !important;
                align-items: center !important;
                gap: 5px !important;
            }

            #main-header.ss-unified-header .nav-links > a::after,
            #main-header.ss-unified-header .nav-dropdown-item > a::after {
                content: '';
                position: absolute;
                bottom: 0;
                left: 0;
                width: 0;
                height: 1.5px;
                background: var(--ss-gold);
                transition: width 0.25s ease;
            }

            #main-header.ss-unified-header .nav-links > a:hover,
            #main-header.ss-unified-header .nav-links > a.ss-active,
            #main-header.ss-unified-header .nav-dropdown-item:hover > a {
                color: var(--ss-gold) !important;
            }

            #main-header.ss-unified-header .nav-links > a:hover::after,
            #main-header.ss-unified-header .nav-links > a.ss-active::after,
            #main-header.ss-unified-header .nav-dropdown-item:hover > a::after {
                width: 100%;
            }

            #main-header.ss-unified-header .nav-dropdown-item {
                position: relative;
                display: inline-flex;
                align-items: center;
            }

            #main-header.ss-unified-header .chevron-icon {
                font-size: 0.7em;
                transition: transform 0.25s ease;
                color: var(--ss-text-muted);
            }

            #main-header.ss-unified-header .nav-dropdown-item:hover .chevron-icon {
                transform: rotate(180deg);
                color: var(--ss-gold);
            }

            #main-header.ss-unified-header .mega-dropdown-menu {
                position: absolute;
                top: 100%;
                left: 0;
                transform: translateY(12px);
                width: 520px;
                background: var(--ss-bg-card);
                backdrop-filter: blur(20px);
                -webkit-backdrop-filter: blur(20px);
                border: 1px solid var(--ss-gold-border);
                border-radius: 16px;
                padding: 16px;
                box-shadow: 0 20px 44px rgba(0, 0, 0, 0.55);
                opacity: 0;
                visibility: hidden;
                pointer-events: none;
                transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);
                z-index: 2100;
            }

            #main-header.ss-unified-header .nav-dropdown-item:hover .mega-dropdown-menu,
            #main-header.ss-unified-header .nav-dropdown-item:focus-within .mega-dropdown-menu {
                opacity: 1;
                visibility: visible;
                pointer-events: auto;
                transform: translateY(6px);
            }

            #main-header.ss-unified-header .mega-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 10px;
            }

            #main-header.ss-unified-header .mega-link-card {
                display: flex !important;
                align-items: flex-start !important;
                gap: 12px !important;
                padding: 10px 12px !important;
                border-radius: 10px !important;
                text-decoration: none !important;
                border: 1px solid transparent !important;
                transition: all 0.25s ease !important;
            }

            #main-header.ss-unified-header .mega-link-card:hover {
                background: rgba(212, 175, 55, 0.08) !important;
                border-color: var(--ss-gold-border) !important;
                transform: translateY(-2px);
            }

            #main-header.ss-unified-header .mega-icon-wrap {
                width: 34px;
                height: 34px;
                border-radius: 9px;
                background: var(--ss-gold-glow);
                border: 1px solid var(--ss-gold-border);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--ss-gold);
                font-size: 0.95rem;
                flex-shrink: 0;
            }

            #main-header.ss-unified-header .mega-title {
                font-weight: 700;
                font-size: 0.86rem;
                color: var(--ss-text-main);
                display: flex;
                align-items: center;
                gap: 6px;
            }

            #main-header.ss-unified-header .mega-desc {
                font-size: 0.74rem;
                color: var(--ss-text-muted);
                line-height: 1.35;
                margin-top: 2px;
            }

            #main-header.ss-unified-header .mega-badge {
                font-size: 0.58rem;
                padding: 2px 5px;
                border-radius: 4px;
                font-weight: 800;
                text-transform: uppercase;
                background: var(--ss-gold);
                color: #030712;
            }

            #main-header.ss-unified-header #nav-auth-area {
                display: flex !important;
                align-items: center !important;
                gap: 12px !important;
            }

            #main-header.ss-unified-header .btn-login {
                color: var(--ss-text-slate) !important;
                text-decoration: none !important;
                font-weight: 600 !important;
                font-size: 0.84rem !important;
                padding: 7px 12px !important;
                border-radius: 8px !important;
                white-space: nowrap !important;
                transition: all 0.25s ease !important;
                border: 1px solid transparent !important;
            }

            #main-header.ss-unified-header .btn-login:hover {
                color: var(--ss-gold) !important;
                border-color: var(--ss-gold-border) !important;
            }

            #main-header.ss-unified-header .btn-signup {
                background: var(--ss-gold) !important;
                border: none !important;
                color: #030712 !important;
                padding: 8px 16px !important;
                border-radius: 8px !important;
                text-decoration: none !important;
                font-weight: 700 !important;
                font-size: 0.84rem !important;
                white-space: nowrap !important;
                cursor: pointer !important;
                display: inline-flex !important;
                align-items: center !important;
                gap: 6px !important;
                transition: transform 0.2s ease, background 0.2s ease !important;
            }

            #main-header.ss-unified-header .btn-signup:hover {
                background: var(--ss-gold-light) !important;
                transform: translateY(-1px);
            }

            #main-header.ss-unified-header .mobile-actions {
                display: none !important;
                align-items: center;
                gap: 14px;
            }

            #main-header.ss-unified-header .mobile-auth-icon {
                color: var(--ss-gold);
                font-size: 1.45rem;
                text-decoration: none;
            }

            #main-header.ss-unified-header .mobile-menu-btn {
                display: inline-flex;
                background: transparent;
                border: none;
                color: var(--ss-text-main);
                font-size: 1.45rem;
                cursor: pointer;
                padding: 4px;
            }

            .mobile-drawer-overlay.ss-unified-drawer-overlay {
                position: fixed !important;
                inset: 0 !important;
                background: rgba(0, 0, 0, 0.65) !important;
                backdrop-filter: blur(4px) !important;
                z-index: 2050 !important;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.3s ease;
            }

            .mobile-drawer-overlay.ss-unified-drawer-overlay.open {
                opacity: 1;
                pointer-events: auto;
            }

            .mobile-drawer.ss-unified-drawer {
                position: fixed !important;
                top: 0 !important;
                right: 0 !important;
                width: 82% !important;
                max-width: 320px !important;
                height: 100vh !important;
                background: var(--ss-bg-card) !important;
                backdrop-filter: blur(24px) !important;
                z-index: 2060 !important;
                padding: 88px 26px 36px !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: space-between !important;
                gap: 28px !important;
                border-left: 1px solid var(--ss-border) !important;
                transform: translateX(100%);
                transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
                box-sizing: border-box !important;
                overflow-y: auto;
            }

            .mobile-drawer.ss-unified-drawer.open {
                transform: translateX(0);
            }

            .mobile-drawer.ss-unified-drawer .mobile-drawer-links {
                display: flex;
                flex-direction: column;
                gap: 18px;
            }

            .mobile-drawer.ss-unified-drawer .mobile-drawer-links a {
                color: var(--ss-text-slate);
                text-decoration: none;
                font-size: 1rem;
                font-weight: 600;
                display: flex;
                align-items: center;
                gap: 12px;
                transition: color 0.2s ease, transform 0.2s ease;
            }

            .mobile-drawer.ss-unified-drawer .mobile-drawer-links a:hover,
            .mobile-drawer.ss-unified-drawer .mobile-drawer-links a.ss-active {
                color: var(--ss-gold);
                transform: translateX(4px);
            }

            @media (max-width: 1040px) {
                #main-header.ss-unified-header .nav-links,
                #main-header.ss-unified-header #nav-auth-area {
                    display: none !important;
                }
                #main-header.ss-unified-header .mobile-actions {
                    display: flex !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    const corpActive = isActive('corporate-uniforms.html') || isActive('corporate-catalog.html') ? 'ss-active' : '';
    const pricingActive = isActive('pricing.html') ? 'ss-active' : '';
    const aboutActive = isActive('about.html') ? 'ss-active' : '';
    const blogActive = isActive('blog.html') || isActive('blog-post.html') ? 'ss-active' : '';

    const headerHtml = `
    <header id="main-header" class="ss-unified-header">
        <a href="${base}index.html" class="logo-group">
            <div class="ss-logo-box">
                <img src="${base}logo.jpeg" alt="Stitch &amp; Styles Kenya Logo">
            </div>
            <div style="display: flex; flex-direction: column;">
                <span class="logo-text">Stitch &amp; Styles</span>
                <span class="logo-sub">Find Your Perfect Fit</span>
            </div>
        </a>

        <nav id="main-nav">
            <div class="nav-links">
                <div class="nav-dropdown-item">
                    <a href="${base}index.html#categories-section">Services <i class="fas fa-chevron-down chevron-icon"></i></a>
                    <div class="mega-dropdown-menu">
                        <div class="mega-grid">
                            <a href="${base}views/client/marketplace.html?category=suits" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-user-tie"></i></div>
                                <div>
                                    <div class="mega-title">Custom Suits <span class="mega-badge">Hot</span></div>
                                    <div class="mega-desc">2-piece &amp; 3-piece bespoke tailored suits.</div>
                                </div>
                            </a>
                            <a href="${base}views/client/marketplace.html?category=african" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-vest"></i></div>
                                <div>
                                    <div class="mega-title">African Wear</div>
                                    <div class="mega-desc">Kaftans, Kaunda &amp; Senator suits.</div>
                                </div>
                            </a>
                            <a href="${base}views/client/marketplace.html?category=dresses" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-female"></i></div>
                                <div>
                                    <div class="mega-title">Women's Fashion</div>
                                    <div class="mega-desc">Custom gowns, skirt suits &amp; dresses.</div>
                                </div>
                            </a>
                            <a href="${base}views/client/marketplace.html?tab=listings" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-cut"></i></div>
                                <div>
                                    <div class="mega-title">Alterations &amp; Fitting</div>
                                    <div class="mega-desc">Precision resizing &amp; style tweaks.</div>
                                </div>
                            </a>
                        </div>
                    </div>
                </div>

                <div class="nav-dropdown-item">
                    <a href="${base}views/client/marketplace.html">Marketplace <i class="fas fa-chevron-down chevron-icon"></i></a>
                    <div class="mega-dropdown-menu">
                        <div class="mega-grid">
                            <a href="${base}views/client/marketplace.html?tab=listings" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-th-large"></i></div>
                                <div>
                                    <div class="mega-title">Browse Garments</div>
                                    <div class="mega-desc">Explore ready &amp; custom designs.</div>
                                </div>
                            </a>
                            <a href="${base}views/client/marketplace.html?tab=shops" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-store"></i></div>
                                <div>
                                    <div class="mega-title">Verified Tailor Shops</div>
                                    <div class="mega-desc">Top fashion houses in Kenya.</div>
                                </div>
                            </a>
                            <a href="${base}views/client/track.html" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-route"></i></div>
                                <div>
                                    <div class="mega-title">Order Tracker <span class="mega-badge">Live</span></div>
                                    <div class="mega-desc">Real-time status from stitch to delivery.</div>
                                </div>
                            </a>
                            <a href="${base}tailor-onboarding.html" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-chart-line"></i></div>
                                <div>
                                    <div class="mega-title">Tailor SaaS Portal</div>
                                    <div class="mega-desc">Grow your tailor shop business.</div>
                                </div>
                            </a>
                        </div>
                    </div>
                </div>

                <div class="nav-dropdown-item">
                    <a href="${base}about.html" class="${aboutActive || blogActive}">Resources <i class="fas fa-chevron-down chevron-icon"></i></a>
                    <div class="mega-dropdown-menu" style="width: 490px;">
                        <div class="mega-grid">
                            <a href="${base}views/client/blog.html" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-newspaper"></i></div>
                                <div>
                                    <div class="mega-title">Style Blog</div>
                                    <div class="mega-desc">Fashion guides &amp; trend analysis.</div>
                                </div>
                            </a>
                            <a href="${base}pricing.html" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-tags"></i></div>
                                <div>
                                    <div class="mega-title">Pricing &amp; Plans</div>
                                    <div class="mega-desc">Transparent pricing for clients &amp; tailors.</div>
                                </div>
                            </a>
                            <a href="${base}about.html" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-info-circle"></i></div>
                                <div>
                                    <div class="mega-title">About Us</div>
                                    <div class="mega-desc">Our story, mission &amp; fashion tech vision.</div>
                                </div>
                            </a>
                            <a href="${base}support.html" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-headset"></i></div>
                                <div>
                                    <div class="mega-title">Support Center</div>
                                    <div class="mega-desc">24/7 help desk &amp; inquiry assistance.</div>
                                </div>
                            </a>
                        </div>
                    </div>
                </div>

                <div class="nav-dropdown-item">
                    <a href="${base}corporate-catalog.html" class="${corpActive}" style="color: var(--ss-gold) !important; font-weight: 700 !important;">
                        <i class="fas fa-shield-alt" style="margin-right: 3px;"></i> Corporate &amp; PPE <i class="fas fa-chevron-down chevron-icon"></i>
                    </a>
                    <div class="mega-dropdown-menu" style="width: 560px; left: auto; right: -40px;">
                        <div class="mega-grid">
                            <a href="${base}corporate-catalog.html?cat=work_uniforms" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-user-tie"></i></div>
                                <div>
                                    <div class="mega-title">Work Uniforms</div>
                                    <div class="mega-desc">Corporate, hotel, chef, medical, security &amp; school.</div>
                                </div>
                            </a>
                            <a href="${base}corporate-catalog.html?cat=protective_wear" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-hard-hat"></i></div>
                                <div>
                                    <div class="mega-title">Protective Wear</div>
                                    <div class="mega-desc">Overalls, dust coats, reflector vests, rain &amp; rider suits.</div>
                                </div>
                            </a>
                            <a href="${base}corporate-catalog.html?cat=ppe_safety" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-shield-alt"></i></div>
                                <div>
                                    <div class="mega-title">PPE &amp; Safety Gear</div>
                                    <div class="mega-desc">Helmets, FFP2 masks, boots, gloves &amp; caution signs.</div>
                                </div>
                            </a>
                            <a href="${base}corporate-catalog.html?cat=branded_merch" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-tshirt"></i></div>
                                <div>
                                    <div class="mega-title">Branded Merch</div>
                                    <div class="mega-desc">Polos, tees, hoodies, caps, blankets &amp; safari wear.</div>
                                </div>
                            </a>
                            <a href="${base}corporate-catalog.html" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-th-large"></i></div>
                                <div>
                                    <div class="mega-title">Full Price Catalog <span class="mega-badge">New</span></div>
                                    <div class="mega-desc">Compare Ksh unit &amp; bulk prices and build a quote.</div>
                                </div>
                            </a>
                            <a href="${base}corporate-uniforms.html" class="mega-link-card">
                                <div class="mega-icon-wrap"><i class="fas fa-images"></i></div>
                                <div>
                                    <div class="mega-title">Corporate Lookbook</div>
                                    <div class="mega-desc">Multi-angle proof of work from Nairobi hubs.</div>
                                </div>
                            </a>
                        </div>
                    </div>
                </div>
                <a href="${base}pricing.html" class="${pricingActive}">Pricing</a>
                <a href="${base}index.html#hiw-section">How It Works</a>
            </div>

            <div id="nav-auth-area">
                <button class="theme-toggle" onclick="window.__ssToggleTheme()" title="Toggle light/dark mode" style="background:transparent; border:none; color:var(--ss-gold); cursor:pointer; font-size:1.15rem; padding:4px;">
                    <i class="fas fa-moon theme-toggle-icon"></i>
                </button>
                <button id="installAppBtn" style="display: none;" class="btn-signup"><i class="fas fa-download"></i> Install App</button>
                <a href="${base}login.html" class="btn-login"><i class="fas fa-sign-in-alt"></i> Log In</a>
                <a href="${base}login.html?mode=signup" class="btn-signup"><i class="fas fa-user-plus"></i> Sign Up</a>
            </div>

            <div class="mobile-actions">
                <div id="mobile-quick-auth">
                    <a href="${base}login.html" class="mobile-auth-icon" aria-label="Log In"><i class="fas fa-user-circle"></i></a>
                </div>
                <button class="mobile-menu-btn" id="mobile-toggle-btn" aria-label="Toggle Navigation Menu">
                    <i class="fas fa-bars"></i>
                </button>
            </div>
        </nav>
    </header>

    <div class="mobile-drawer-overlay ss-unified-drawer-overlay" id="mobile-overlay"></div>
    <div class="mobile-drawer ss-unified-drawer" id="mobile-drawer">
        <div class="mobile-drawer-links">
            <a href="${base}index.html" onclick="window.closeDrawer()"><i class="fas fa-home"></i> Home</a>
            <a href="${base}corporate-catalog.html" class="${corpActive}" onclick="window.closeDrawer()" style="color: var(--ss-gold); font-weight: 700;"><i class="fas fa-shield-alt"></i> Corporate &amp; PPE Catalog</a>
            <a href="${base}corporate-uniforms.html" onclick="window.closeDrawer()"><i class="fas fa-images"></i> Corporate Lookbook</a>
            <a href="${base}views/client/marketplace.html" onclick="window.closeDrawer()"><i class="fas fa-store"></i> Marketplace</a>
            <a href="${base}views/client/track.html" onclick="window.closeDrawer()"><i class="fas fa-route"></i> Track Order</a>
            <a href="${base}pricing.html" class="${pricingActive}" onclick="window.closeDrawer()"><i class="fas fa-tags"></i> Pricing</a>
            <a href="${base}about.html" class="${aboutActive}" onclick="window.closeDrawer()"><i class="fas fa-info-circle"></i> About Us</a>
            <a href="${base}views/client/blog.html" class="${blogActive}" onclick="window.closeDrawer()"><i class="fas fa-newspaper"></i> Style Blog</a>
            <a href="${base}support.html" onclick="window.closeDrawer()"><i class="fas fa-headset"></i> Support</a>
        </div>
        <div id="mobile-drawer-auth" style="display:flex; flex-direction:column; gap:12px;">
            <a href="${base}login.html" class="btn-login" style="text-align:center; display:block; border:1px solid var(--ss-border) !important;"><i class="fas fa-sign-in-alt"></i> Log In</a>
            <a href="${base}login.html?mode=signup" class="btn-signup" style="justify-content:center;"><i class="fas fa-user-plus"></i> Sign Up</a>
        </div>
    </div>`;

    // Mount directly into placeholder or right after currentScript
    const mount = document.getElementById('site-header-mount');
    if (mount) {
        mount.outerHTML = headerHtml;
    } else if (scriptEl && scriptEl.parentNode) {
        scriptEl.insertAdjacentHTML('beforebegin', headerHtml);
    }

    // Drawer helpers (compatible with existing pages)
    window.closeDrawer = function () {
        const d = document.getElementById('mobile-drawer');
        const o = document.getElementById('mobile-overlay');
        if (d) d.classList.remove('open');
        if (o) o.classList.remove('open');
    };

    window.__ssToggleTheme = function () {
        if (typeof window.toggleTheme === 'function') {
            window.toggleTheme();
            return;
        }
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        const next = isLight ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
        document.querySelectorAll('.theme-toggle-icon').forEach(ic => {
            ic.className = next === 'light' ? 'fas fa-sun theme-toggle-icon' : 'fas fa-moon theme-toggle-icon';
        });
    };

    const toggleBtn = document.getElementById('mobile-toggle-btn');
    const overlay = document.getElementById('mobile-overlay');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
            const d = document.getElementById('mobile-drawer');
            const o = document.getElementById('mobile-overlay');
            if (d) d.classList.toggle('open');
            if (o) o.classList.toggle('open');
        });
    }
    if (overlay) {
        overlay.addEventListener('click', window.closeDrawer);
    }

    // Scroll shadow state
    window.addEventListener('scroll', function () {
        const h = document.getElementById('main-header');
        if (h) h.classList.toggle('scrolled', window.scrollY > 30);
    }, { passive: true });
})();

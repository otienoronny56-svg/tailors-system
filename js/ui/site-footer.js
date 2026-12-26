(function () {
    const scriptEl = document.currentScript;
    const base = (scriptEl && scriptEl.getAttribute('data-base')) || '';

    // Ensure shared public-theme.css is loaded
    if (!document.getElementById('ss-public-theme-css')) {
        const link = document.createElement('link');
        link.id = 'ss-public-theme-css';
        link.rel = 'stylesheet';
        link.href = base + 'css/public-theme.css';
        document.head.appendChild(link);
    }

    const footerHtml = `
    <footer class="ss-unified-footer">
        <div class="ss-footer-grid">
            <div>
                <a href="${base}index.html" class="ss-footer-brand">
                    <div class="ss-footer-logo-box">
                        <img src="${base}logo.jpeg" alt="Stitch &amp; Styles Kenya Logo" loading="lazy">
                    </div>
                    <div>
                        <span class="ss-footer-brand-title">Stitch &amp; Styles</span>
                        <span class="ss-footer-brand-sub">Find Your Perfect Fit</span>
                    </div>
                </a>
                <p class="ss-footer-desc">
                    Kenya's premier bespoke tailoring marketplace and distributed corporate uniform network—connecting clients and enterprises with 250+ verified tailoring hubs across Nairobi and Kenya.
                </p>
                <div class="ss-footer-socials">
                    <a href="https://wa.me/254745806488" target="_blank" rel="noopener" aria-label="WhatsApp"><i class="fab fa-whatsapp"></i></a>
                    <a href="https://www.instagram.com/stitch_and_styles_kenya" target="_blank" rel="noopener" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
                    <a href="https://vt.tiktok.com/ZSC4yAa8p/" target="_blank" rel="noopener" aria-label="TikTok"><i class="fab fa-tiktok"></i></a>
                </div>
            </div>

            <div class="ss-footer-col">
                <h5>Platform</h5>
                <ul>
                    <li><a href="${base}views/client/marketplace.html">Fashion Marketplace</a></li>
                    <li><a href="${base}corporate-uniforms.html" style="color: var(--ss-gold-light); font-weight: 600;">Corporate Uniforms</a></li>
                    <li><a href="${base}views/client/track.html">Live Order Tracker</a></li>
                    <li><a href="${base}pricing.html">SaaS Pricing &amp; Plans</a></li>
                    <li><a href="${base}views/client/blog.html">Style &amp; Sourcing Blog</a></li>
                </ul>
            </div>

            <div class="ss-footer-col">
                <h5>For Tailors &amp; Hubs</h5>
                <ul>
                    <li><a href="${base}tailor-onboarding.html">Join as a Tailor Shop</a></li>
                    <li><a href="${base}enterprise-hub-apply.html">Apply as Manufacturing Hub</a></li>
                    <li><a href="${base}about.html">About Stitch &amp; Styles</a></li>
                    <li><a href="${base}support.html">24/7 Support Center</a></li>
                    <li><a href="${base}login.html">Client &amp; Tailor Sign In</a></li>
                </ul>
            </div>

            <div class="ss-footer-col">
                <h5>Nairobi HQ &amp; Desk</h5>
                <ul>
                    <li><i class="fas fa-phone" style="color: var(--ss-gold); margin-right: 7px;"></i> <a href="tel:+254745806488">+254 745 806 488</a></li>
                    <li><i class="fab fa-whatsapp" style="color: #25d366; margin-right: 7px;"></i> <a href="https://wa.me/254745806488" target="_blank" rel="noopener">WhatsApp Enterprise Desk</a></li>
                    <li><i class="fas fa-envelope" style="color: var(--ss-gold); margin-right: 7px;"></i> <a href="mailto:enterprise@tailors.co.ke">enterprise@tailors.co.ke</a></li>
                    <li><i class="fas fa-map-marker-alt" style="color: var(--ss-gold); margin-right: 7px;"></i> Nairobi, Kenya</li>
                    <li><i class="fas fa-shield-alt" style="color: var(--ss-gold); margin-right: 7px;"></i> KRA PIN &amp; Tax Compliant</li>
                </ul>
            </div>
        </div>

        <div class="ss-footer-bottom">
            <div>&copy; ${new Date().getFullYear()} Stitch &amp; Styles Kenya. All Rights Reserved.</div>
            <div class="ss-footer-bottom-links">
                <a href="${base}privacy.html">Privacy Policy</a>
                <a href="${base}terms.html">Terms of Service</a>
                <a href="${base}support.html">Enterprise Support</a>
            </div>
        </div>
    </footer>`;

    const mount = document.getElementById('site-footer-mount');
    if (mount) {
        mount.outerHTML = footerHtml;
    } else if (scriptEl && scriptEl.parentNode) {
        scriptEl.insertAdjacentHTML('beforebegin', footerHtml);
    }
})();

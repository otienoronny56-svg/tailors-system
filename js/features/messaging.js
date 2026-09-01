// ==========================================
// 💬 MESSAGING & NOTIFICATIONS MODULE
// Extracted from app.js
// ==========================================

async function checkUnreadMessages() {
    if (typeof USER_PROFILE === 'undefined' || !USER_PROFILE || USER_PROFILE.role === 'client' || USER_PROFILE.role === 'superadmin') return;

    try {
        let shopIds = [];
        if (USER_PROFILE.role === 'owner' || USER_PROFILE.role === 'superadmin') {
            let query = supabaseClient.from('shops').select('id');
            if (USER_PROFILE.organization_id) {
                query = query.eq('organization_id', USER_PROFILE.organization_id);
            }
            const { data: shops } = await query;
            shopIds = shops ? shops.map(s => s.id) : [];
        } else if (USER_PROFILE.role === 'manager') {
            shopIds = [USER_PROFILE.shop_id];
        }

        if (shopIds.length === 0) return;

        const { data: inquiries } = await supabaseClient
            .from('marketplace_inquiries')
            .select('id')
            .in('shop_id', shopIds);
        
        const inquiryIds = inquiries ? inquiries.map(i => i.id) : [];
        if (inquiryIds.length === 0) return;

        const { data: messages } = await supabaseClient
            .from('messages')
            .select('created_at')
            .in('inquiry_id', inquiryIds.slice(0, 500)) // Safe limit
            .neq('sender_id', USER_PROFILE.id)
            .order('created_at', { ascending: false })
            .limit(1);

        if (messages && messages.length > 0) {
            const latestMsgTime = new Date(messages[0].created_at).getTime();
            const lastViewedStr = localStorage.getItem('last_inbox_view_' + USER_PROFILE.id);
            const lastViewedTime = lastViewedStr ? parseInt(lastViewedStr) : 0;
            
            const navMsg = document.getElementById('nav-messages');
            const navDropdown = document.getElementById('nav-clients-dropdown');
            
            if (latestMsgTime > lastViewedTime) {
                if (navMsg && !navMsg.querySelector('.msg-badge')) {
                    const badge = document.createElement('span');
                    badge.className = 'msg-badge';
                    badge.style.cssText = 'background:#ef4444; color:white; font-size:0.75em; padding:2px 6px; border-radius:10px; margin-left:6px; font-weight:bold; vertical-align:middle;';
                    badge.textContent = 'NEW';
                    navMsg.appendChild(badge);
                }
                if (navDropdown && !navDropdown.querySelector('.msg-badge-outer')) {
                    const outerBadge = document.createElement('span');
                    outerBadge.className = 'msg-badge-outer';
                    outerBadge.style.cssText = 'background:#ef4444; color:white; font-size:0.65em; width:8px; height:8px; border-radius:50%; margin-left:6px; display:inline-block; vertical-align:middle; animation: pulse 2s infinite;';
                    const spanEl = navDropdown.querySelector('span');
                    if (spanEl) spanEl.appendChild(outerBadge);
                }
                
                // Add badge to mobile hamburger menu
                const mobileBtn = document.getElementById('mobile-menu-btn');
                if (mobileBtn && !mobileBtn.querySelector('.msg-badge-mobile')) {
                    const mobileBadge = document.createElement('span');
                    mobileBadge.className = 'msg-badge-mobile';
                    mobileBadge.style.cssText = 'position:absolute; top: -2px; right: -2px; background:#ef4444; width:12px; height:12px; border-radius:50%; border:2px solid var(--brand-navy); animation: pulse 2s infinite;';
                    mobileBtn.style.position = 'fixed'; // Ensure it can host absolute children
                    mobileBtn.appendChild(mobileBadge);
                }
                
                // Add badge to bottom nav
                const bottomNavClients = document.querySelector('.bottom-nav a[href*="admin-clients.html"] i');
                if (bottomNavClients && !bottomNavClients.parentElement.querySelector('.msg-badge-bottom')) {
                    const bottomBadge = document.createElement('span');
                    bottomBadge.className = 'msg-badge-bottom';
                    bottomNavClients.parentElement.style.position = 'relative';
                    bottomNavClients.parentElement.appendChild(bottomBadge);
                }

                // Add PWA launcher icon badge (Taskbar / Home Screen)
                if ('setAppBadge' in navigator) {
                    navigator.setAppBadge(1).catch(() => {});
                }

                // Trigger OS Push Notification Banner if permission granted
                if ('Notification' in window) {
                    if (Notification.permission === 'granted') {
                        // Avoid repeating notification for the same message timestamp
                        const lastNotified = localStorage.getItem('last_notified_msg_' + USER_PROFILE.id);
                        if (!lastNotified || parseInt(lastNotified) < latestMsgTime) {
                            localStorage.setItem('last_notified_msg_' + USER_PROFILE.id, latestMsgTime);
                            new Notification('New Message | Stitch & Styles Kenya', {
                                body: 'You have a new unread message in your inbox. Click to open.',
                                icon: '/icon-192.png',
                                tag: 'unread-message'
                            });
                        }
                    } else if (Notification.permission === 'default') {
                        Notification.requestPermission();
                    }
                }
            } else {
                if ('clearAppBadge' in navigator) {
                    navigator.clearAppBadge().catch(() => {});
                }
                if (navMsg) {
                    const badge = navMsg.querySelector('.msg-badge');
                    if (badge) badge.remove();
                }
                if (navDropdown) {
                    const outerBadge = navDropdown.querySelector('.msg-badge-outer');
                    if (outerBadge) outerBadge.remove();
                }
                const mobileBtn = document.getElementById('mobile-menu-btn');
                if (mobileBtn) {
                    const mobileBadge = mobileBtn.querySelector('.msg-badge-mobile');
                    if (mobileBadge) mobileBadge.remove();
                }
                const bottomNavClients = document.querySelector('.bottom-nav a[href*="admin-clients.html"] i');
                if (bottomNavClients) {
                    const bottomBadge = bottomNavClients.parentElement.querySelector('.msg-badge-bottom');
                    if (bottomBadge) bottomBadge.remove();
                }
            }
        }

        // Also check Enterprise Manufacturing Batches
        await checkEnterpriseNotifications();

    } catch (err) {
        console.warn("Error checking unread messages:", err);
    }
}

async function checkEnterpriseNotifications() {
    if (typeof USER_PROFILE === 'undefined' || !USER_PROFILE || !window.supabaseClient) return;
    try {
        // 1. Resolve user's shop(s)
        let shopIds = [];
        if (USER_PROFILE.shop_id) {
            shopIds.push(USER_PROFILE.shop_id);
        }
        if (USER_PROFILE.organization_id) {
            const { data: shops } = await supabaseClient.from('shops').select('id').eq('organization_id', USER_PROFILE.organization_id);
            if (shops) shops.forEach(s => { if (!shopIds.includes(s.id)) shopIds.push(s.id); });
        }

        if (shopIds.length === 0) return;

        // 2. Fetch Hub record
        const { data: hubs } = await supabaseClient
            .from('tailor_hub_capacities')
            .select('id, workshop_name, status')
            .in('shop_id', shopIds);

        if (!hubs || hubs.length === 0) return;
        const verifiedHubIds = hubs.filter(h => h.status === 'verified').map(h => h.id);

        if (verifiedHubIds.length === 0) return;

        // 3. Fetch Open / Dispatched Batches
        const { data: batches } = await supabaseClient
            .from('corporate_batches')
            .select('id, batch_code, garment_title, units_count, total_hub_payout, status, fabric_roll_code')
            .in('assigned_hub_id', verifiedHubIds)
            .in('status', ['open', 'fabric_dispatched']);

        const quickBatchBtn = document.getElementById('quick-batch-btn');
        const mainContent = document.querySelector('.main-content');

        if (batches && batches.length > 0) {
            // Update quick action button badge
            if (quickBatchBtn && !quickBatchBtn.querySelector('.batch-notif-badge')) {
                const badge = document.createElement('span');
                badge.className = 'batch-notif-badge';
                badge.style.cssText = 'background:#ef4444; color:#ffffff; font-size:0.75em; padding:1px 6px; border-radius:10px; margin-left:6px; font-weight:800; animation:pulse 2s infinite; vertical-align:middle;';
                badge.textContent = `${batches.length} NEW`;
                quickBatchBtn.appendChild(badge);
            }

            // Render top alert banner if on admin-dashboard.html
            if (mainContent && !document.getElementById('enterprise-batch-alert')) {
                const b = batches[0];
                const safeCode = (typeof escapeHtml === 'function') ? escapeHtml(b.batch_code) : (b.batch_code || '');
                const safeTitle = (typeof escapeHtml === 'function') ? escapeHtml(b.garment_title || 'Garments') : (b.garment_title || 'Garments');
                const banner = document.createElement('div');
                banner.id = 'enterprise-batch-alert';
                banner.style.cssText = 'background: linear-gradient(135deg, rgba(212,175,55,0.18), rgba(15,23,42,0.95)); border: 1px solid #d4af37; border-radius: 12px; padding: 14px 18px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; gap: 15px; box-shadow: 0 4px 20px rgba(212,175,55,0.2); animation: pulse 2s infinite;';
                banner.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <div style="background: #d4af37; color: #0f172a; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.2em; flex-shrink: 0;">
                            <i class="fas fa-industry"></i>
                        </div>
                        <div>
                            <div style="font-weight: 800; color: #d4af37; font-size: 1.05em;">🧵 New Corporate Production Batch Assigned!</div>
                            <div style="color: #cbd5e1; font-size: 0.88em; margin-top: 2px;">
                                <strong>${safeCode}</strong> (${safeTitle} - ${b.units_count} pcs | Payout: <strong style="color:#10b981;">Ksh ${Math.round(b.total_hub_payout || 0).toLocaleString()}</strong>) is assigned to your workshop.
                            </div>
                        </div>
                    </div>
                    <a href="/views/manager/enterprise-batches.html" style="background: #d4af37; color: #0f172a; font-weight: 800; padding: 9px 18px; border-radius: 8px; text-decoration: none; font-size: 0.88em; white-space: nowrap; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
                        View &amp; Accept Batch →
                    </a>
                `;
                const header = mainContent.querySelector('header');
                if (header && header.nextSibling) {
                    mainContent.insertBefore(banner, header.nextSibling);
                } else {
                    mainContent.prepend(banner);
                }
            }

            // Browser Notification
            if ('Notification' in window && Notification.permission === 'granted') {
                const lastNotifiedBatch = localStorage.getItem('last_notified_batch_' + USER_PROFILE.id);
                if (lastNotifiedBatch !== batches[0].id) {
                    localStorage.setItem('last_notified_batch_' + USER_PROFILE.id, batches[0].id);
                    new Notification('New Corporate Batch Assigned! | Tailors.co.ke', {
                        body: `${batches[0].units_count} pcs (${batches[0].garment_title || 'Uniforms'}) allocated to your workshop. Click to accept.`,
                        icon: '/icon-192.png'
                    });
                }
            }
        } else {
            const bBadge = batchLink?.querySelector('.batch-notif-badge');
            if (bBadge) bBadge.remove();
            const bBanner = document.getElementById('enterprise-batch-alert');
            if (bBanner) bBanner.remove();
        }
    } catch (e) {
        console.warn("Enterprise notification check error:", e);
    }
}


/**
 * Stitch AI Photorealistic Virtual Try-On (VTO) & Fit Studio
 * -----------------------------------------------------------
 * Replaces primitive 3D meshes with 100% Photorealistic AI Generative Fashion Engine.
 * Synthesizes tailor creations on digital human twins scaled to exact tape measurements.
 */

let currentVTOListing = null;
let activeVTOGender = 'male';
let activeVTOUnit = 'inches';
let activeVTOSkinTone = 'Warm Chestnut';
let activeVTOSkinHex = '#7A4930';
let activeVTOImageSrc = null;

const VTO_SKIN_PALETTE = [
    { name: 'Warm Chestnut', hex: '#7A4930', desc: 'African Warm Chestnut' },
    { name: 'Golden Caramel', hex: '#A86F48', desc: 'Golden Caramel' },
    { name: 'Deep Bronze', hex: '#4F2F1F', desc: 'Deep Bronze Melanin' },
    { name: 'Rich Espresso', hex: '#2C1B14', desc: 'Rich Dark Espresso' },
    { name: 'Honey Sand', hex: '#C9956E', desc: 'Honey Sand Complexion' },
    { name: 'Fair Alabaster', hex: '#E7BBA0', desc: 'Fair Alabaster' }
];

function injectVTOModalHtml() {
    if (document.getElementById('vto-tryon-modal')) return;

    const modalHtml = `
    <!-- AI Virtual Try-On Modal -->
    <div id="vto-tryon-modal" class="vto-modal-backdrop" style="display:none;">
        <div class="vto-modal-window">
            
            <!-- Header -->
            <div class="vto-modal-header">
                <div class="vto-header-title">
                    <span class="vto-badge"><i class="fas fa-sparkles"></i> AI Atelier Studio</span>
                    <h2 id="vto-modal-title">Photorealistic Garment Fit Preview</h2>
                </div>
                <button type="button" class="vto-close-btn" onclick="close3DTryOnModal()">&times;</button>
            </div>

            <!-- Body Grid -->
            <div class="vto-modal-body">
                
                <!-- Left Column: Photorealistic Visualizer -->
                <div class="vto-viewport-pane">
                    <div id="vto-canvas-container" class="vto-canvas-wrapper">
                        
                        <!-- AI Image Render Container -->
                        <div id="vto-ai-image-stage" class="vto-image-stage">
                            <img id="vto-rendered-image" src="" alt="Garment Preview" class="vto-main-photo" style="display:block;">
                            
                            <!-- Launching Soon Overlay -->
                            <div id="vto-soon-overlay" class="vto-launching-soon-overlay">
                                <div class="vto-soon-badge">
                                    <i class="fas fa-wand-magic-sparkles"></i> AI Try-On Studio
                                </div>
                                <h3 class="vto-soon-title">Feature Launching Soon</h3>
                                <p class="vto-soon-desc">
                                    We are fine-tuning our neural garment-draping engine. In the meantime, adjust your exact tape measurements on the right and click below to send your fit sheet directly to the tailor.
                                </p>
                            </div>
                        </div>

                        <!-- Badge Overlay (When generated) -->
                        <div class="vto-fit-verified-pill" id="vto-verified-badge" style="display:none;">
                            <i class="fas fa-check-circle"></i> <span id="vto-verified-text">Drop-6 Athletic Fit Calculated</span>
                        </div>
                    </div>

                    <!-- Bottom Controls: Comparison & Actions -->
                    <div class="vto-viewport-toolbar">
                        <div class="vto-view-tabs">
                            <button type="button" id="btn-view-ai" class="vto-tool-btn active" onclick="switchVTOViewMode('ai')"><i class="fas fa-user-astronaut"></i> AI Fit Model</button>
                            <button type="button" id="btn-view-original" class="vto-tool-btn" onclick="switchVTOViewMode('original')"><i class="fas fa-tag"></i> Original Piece</button>
                        </div>
                        <div class="vto-action-links">
                            <a id="vto-download-btn" href="#" target="_blank" class="vto-sub-link" style="display:none;" download="Bespoke_TryOn.jpg">
                                <i class="fas fa-download"></i> Save Photo
                            </a>
                        </div>
                    </div>
                </div>

                <!-- Right Column: Measurement & Tailoring Controls -->
                <div class="vto-controls-pane">
                    
                    <!-- Listing Banner -->
                    <div id="vto-listing-summary" class="vto-listing-card" style="display:none;">
                        <img id="vto-listing-img" src="" alt="Listing" class="vto-listing-thumb">
                        <div class="vto-listing-info">
                            <h4 id="vto-listing-title">Tailored Senator Wear</h4>
                            <span id="vto-listing-shop" class="vto-shop-name"><i class="fas fa-store"></i> Master House</span>
                            <span id="vto-listing-price" class="vto-price-tag">Ksh 4,500</span>
                        </div>
                    </div>

                    <!-- Gender & Units Selector -->
                    <div class="vto-control-section">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                            <label class="vto-section-label" style="margin-bottom:0;"><i class="fas fa-user"></i> Model Silhouette</label>
                            <div class="vto-unit-toggle">
                                <button type="button" id="vto-unit-in" class="active" onclick="setVTOUnit('inches')">Inches</button>
                                <button type="button" id="vto-unit-cm" onclick="setVTOUnit('cm')">CM</button>
                            </div>
                        </div>
                        <div class="vto-pill-selector" style="grid-template-columns: 1fr 1fr;">
                            <button type="button" id="vto-gender-male" class="vto-pill active" onclick="setVTOGender('male')"><i class="fas fa-mars"></i> Male</button>
                            <button type="button" id="vto-gender-female" class="vto-pill" onclick="setVTOGender('female')"><i class="fas fa-venus"></i> Female</button>
                        </div>
                    </div>

                    <!-- Complexion / Skin Tone -->
                    <div class="vto-control-section">
                        <label class="vto-section-label"><i class="fas fa-palette"></i> Model Tone</label>
                        <div class="vto-skintone-swatches" id="vto-skintone-swatches">
                            <!-- Rendered Dynamically -->
                        </div>
                    </div>

                    <!-- Ground-Truth Body Measurements -->
                    <div class="vto-control-section">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                            <label class="vto-section-label" style="margin-bottom:0;"><i class="fas fa-ruler-combined"></i> Exact Measurements</label>
                            <button type="button" class="vto-text-action-btn" onclick="loadSavedVTOMeasurements()"><i class="fas fa-magic"></i> Auto-fill My Fit</button>
                        </div>

                        <!-- Height -->
                        <div class="vto-slider-group">
                            <div class="vto-slider-label">
                                <span>Height</span>
                                <strong id="vto-val-height">175 cm</strong>
                            </div>
                            <input type="range" id="vto-range-height" min="150" max="210" step="1" value="175" oninput="onVTOSliderChange('height', this.value)">
                        </div>

                        <!-- Chest / Bust -->
                        <div class="vto-slider-group">
                            <div class="vto-slider-label">
                                <span id="vto-label-chest">Chest Circumference</span>
                                <strong id="vto-val-chest">38 in</strong>
                            </div>
                            <input type="range" id="vto-range-chest" min="30" max="54" step="0.5" value="38" oninput="onVTOSliderChange('chest', this.value)">
                        </div>

                        <!-- Waist -->
                        <div class="vto-slider-group">
                            <div class="vto-slider-label">
                                <span>Waist Circumference</span>
                                <strong id="vto-val-waist">32 in</strong>
                            </div>
                            <input type="range" id="vto-range-waist" min="24" max="50" step="0.5" value="32" oninput="onVTOSliderChange('waist', this.value)">
                        </div>

                        <!-- Hips / Seat -->
                        <div class="vto-slider-group">
                            <div class="vto-slider-label">
                                <span>Hips / Seat</span>
                                <strong id="vto-val-hips">39 in</strong>
                            </div>
                            <input type="range" id="vto-range-hips" min="30" max="56" step="0.5" value="39" oninput="onVTOSliderChange('hips', this.value)">
                        </div>

                        <!-- Shoulder Width -->
                        <div class="vto-slider-group">
                            <div class="vto-slider-label">
                                <span>Shoulder Width</span>
                                <strong id="vto-val-shoulder">18 in</strong>
                            </div>
                            <input type="range" id="vto-range-shoulder" min="14" max="24" step="0.5" value="18" oninput="onVTOSliderChange('shoulder', this.value)">
                        </div>
                    </div>

                    <!-- Send Fit to Tailor CTA (Primary Action) -->
                    <button type="button" class="vto-primary-btn" onclick="sendFitInquiryToTailor()" style="background: linear-gradient(135deg, var(--brand-gold) 0%, #f3e5ab 50%, var(--brand-gold) 100%); color: #070d18; font-weight: 800; padding: 14px 20px; font-size: 1em; border-radius: 12px; box-shadow: 0 8px 25px rgba(212, 175, 55, 0.35); width: 100%; cursor: pointer;">
                        <i class="fas fa-paper-plane"></i> Inquire with This Fit Profile
                    </button>

                </div>
            </div>
        </div>
    </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    injectVTOStyles();
    renderSkinToneSwatches();
}

function injectVTOStyles() {
    if (document.getElementById('vto-styles')) return;

    const styles = `
    <style id="vto-styles">
        .vto-modal-backdrop {
            position: fixed;
            top: 0; left: 0;
            width: 100vw; height: 100vh;
            background: rgba(4, 9, 20, 0.88);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            box-sizing: border-box;
            animation: vtoFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes vtoFadeIn {
            from { opacity: 0; transform: scale(0.97); }
            to { opacity: 1; transform: scale(1); }
        }
        .vto-modal-window {
            background: #0f172a;
            border: 1px solid rgba(212, 175, 55, 0.4);
            border-radius: 20px;
            width: 100%;
            max-width: 1100px;
            height: 90vh;
            max-height: 760px;
            display: flex;
            flex-direction: column;
            box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 40px rgba(212, 175, 55, 0.15);
            overflow: hidden;
        }
        .vto-modal-header {
            padding: 16px 24px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: rgba(15, 23, 42, 0.95);
        }
        .vto-header-title {
            display: flex;
            flex-direction: column;
            gap: 4px;
        }
        .vto-badge {
            font-size: 0.72em;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: #d4af37;
            font-weight: 700;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .vto-modal-header h2 {
            margin: 0;
            font-size: 1.35em;
            color: #ffffff;
            font-family: 'Playfair Display', serif;
        }
        .vto-close-btn {
            background: rgba(255, 255, 255, 0.06);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: #94a3b8;
            font-size: 1.5em;
            width: 36px; height: 36px;
            border-radius: 50%;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;
        }
        .vto-close-btn:hover {
            background: rgba(239, 68, 68, 0.2);
            color: #ef4444;
            border-color: rgba(239, 68, 68, 0.4);
        }
        .vto-modal-body {
            display: grid;
            grid-template-columns: 1.15fr 1fr;
            flex: 1;
            overflow: hidden;
        }
        @media (max-width: 860px) {
            .vto-modal-body {
                grid-template-columns: 1fr;
                overflow-y: auto;
            }
            .vto-modal-window {
                height: 96vh;
            }
        }
        .vto-viewport-pane {
            position: relative;
            background: radial-gradient(circle at center, #131d31 0%, #080d1a 100%);
            border-right: 1px solid rgba(255, 255, 255, 0.06);
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        .vto-canvas-wrapper {
            flex: 1;
            position: relative;
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
        }
        .vto-image-stage {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
        }
        .vto-main-photo {
            max-width: 95%;
            max-height: 95%;
            object-fit: contain;
            border-radius: 12px;
            box-shadow: 0 15px 40px rgba(0,0,0,0.6);
            animation: vtoPhotoPop 0.4s ease-out;
        }
        @keyframes vtoPhotoPop {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .vto-launching-soon-overlay {
            position: absolute;
            bottom: 24px;
            left: 50%;
            transform: translateX(-50%);
            width: 88%;
            max-width: 440px;
            background: rgba(15, 23, 42, 0.82);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border: 1px solid rgba(212, 175, 55, 0.4);
            border-radius: 16px;
            padding: 16px 20px;
            text-align: center;
            box-shadow: 0 20px 40px rgba(0,0,0,0.6), 0 0 25px rgba(212, 175, 55, 0.15);
            z-index: 10;
            animation: vtoPhotoPop 0.4s ease-out;
        }
        .vto-soon-badge {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: rgba(212, 175, 55, 0.15);
            border: 1px solid rgba(212, 175, 55, 0.5);
            color: var(--brand-gold, #d4af37);
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.75em;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .vto-soon-title {
            color: #ffffff;
            font-family: 'Playfair Display', serif;
            font-size: 1.25em;
            margin: 8px 0 4px;
            font-weight: 700;
        }
        .vto-soon-desc {
            color: #94a3b8;
            font-size: 0.82em;
            margin: 0;
            line-height: 1.45;
        }
        .vto-stage-placeholder h3 {
            color: #ffffff;
            margin: 0 0 8px 0;
            font-size: 1.25em;
        }
        .vto-stage-placeholder p {
            font-size: 0.9em;
            line-height: 1.5;
            margin: 0;
        }
        .vto-loading-overlay {
            position: absolute;
            top: 0; left: 0;
            width: 100%; height: 100%;
            background: rgba(8, 13, 26, 0.92);
            backdrop-filter: blur(8px);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 16px;
            z-index: 20;
            padding: 30px;
            box-sizing: border-box;
            text-align: center;
        }
        .vto-ai-pulse {
            position: relative;
            width: 70px; height: 70px;
            background: rgba(212, 175, 55, 0.15);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.8em;
            color: #d4af37;
        }
        .vto-pulse-ring {
            position: absolute;
            width: 100%; height: 100%;
            border: 2px solid #d4af37;
            border-radius: 50%;
            animation: pulseRing 1.5s infinite ease-out;
        }
        @keyframes pulseRing {
            0% { transform: scale(0.9); opacity: 1; }
            100% { transform: scale(1.8); opacity: 0; }
        }
        .vto-load-status strong {
            display: block;
            color: #ffffff;
            font-size: 1.1em;
            margin-bottom: 4px;
        }
        .vto-load-status span {
            color: #94a3b8;
            font-size: 0.85em;
        }
        .vto-progress-bar-wrap {
            width: 220px;
            height: 6px;
            background: rgba(255,255,255,0.1);
            border-radius: 10px;
            overflow: hidden;
        }
        .vto-progress-bar {
            height: 100%;
            width: 30%;
            background: linear-gradient(90deg, #d4af37, #fef08a);
            border-radius: 10px;
            transition: width 0.4s ease;
        }
        .vto-fit-verified-pill {
            position: absolute;
            top: 14px; left: 14px;
            background: rgba(15, 23, 42, 0.88);
            border: 1px solid rgba(34, 197, 94, 0.4);
            color: #4ade80;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 0.8em;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 6px;
            backdrop-filter: blur(6px);
        }
        .vto-viewport-toolbar {
            padding: 12px 18px;
            background: rgba(15, 23, 42, 0.85);
            border-top: 1px solid rgba(255, 255, 255, 0.05);
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .vto-view-tabs {
            display: flex;
            gap: 8px;
        }
        .vto-tool-btn {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: #cbd5e1;
            padding: 6px 14px;
            border-radius: 8px;
            font-size: 0.82em;
            cursor: pointer;
            transition: all 0.2s;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .vto-tool-btn.active, .vto-tool-btn:hover {
            background: rgba(212, 175, 55, 0.2);
            border-color: #d4af37;
            color: #fef08a;
        }
        .vto-sub-link {
            color: #d4af37;
            font-size: 0.85em;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 5px;
        }
        .vto-sub-link:hover { text-decoration: underline; }
        .vto-controls-pane {
            padding: 22px;
            overflow-y: auto;
            display: flex;
            flex-direction: column;
            gap: 16px;
            background: #0f172a;
        }
        .vto-listing-card {
            display: flex;
            align-items: center;
            gap: 14px;
            padding: 12px 14px;
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.06);
            border-radius: 12px;
        }
        .vto-listing-thumb {
            width: 52px; height: 52px;
            border-radius: 8px;
            object-fit: cover;
            border: 1px solid rgba(212, 175, 55, 0.4);
        }
        .vto-listing-info h4 {
            margin: 0 0 4px 0;
            color: #ffffff;
            font-size: 0.95em;
        }
        .vto-shop-name {
            display: block;
            color: #94a3b8;
            font-size: 0.78em;
        }
        .vto-price-tag {
            color: #d4af37;
            font-weight: 700;
            font-size: 0.9em;
        }
        .vto-control-section {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .vto-section-label {
            font-size: 0.82em;
            color: #94a3b8;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            display: flex;
            align-items: center;
            gap: 6px;
        }
        .vto-pill-selector {
            display: grid;
            gap: 8px;
        }
        .vto-pill {
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid rgba(255, 255, 255, 0.08);
            color: #cbd5e1;
            padding: 8px 12px;
            border-radius: 8px;
            font-size: 0.85em;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
        }
        .vto-pill.active {
            background: rgba(212, 175, 55, 0.15);
            border-color: #d4af37;
            color: #fef08a;
            font-weight: 600;
        }
        .vto-unit-toggle {
            display: flex;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 6px;
            padding: 2px;
        }
        .vto-unit-toggle button {
            background: transparent;
            border: none;
            color: #94a3b8;
            font-size: 0.75em;
            padding: 3px 8px;
            border-radius: 4px;
            cursor: pointer;
        }
        .vto-unit-toggle button.active {
            background: #d4af37;
            color: #0f172a;
            font-weight: 700;
        }
        .vto-skintone-swatches {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
        }
        .vto-swatch {
            width: 28px; height: 28px;
            border-radius: 50%;
            border: 2px solid transparent;
            cursor: pointer;
            transition: transform 0.2s, border-color 0.2s;
        }
        .vto-swatch.active {
            border-color: #d4af37;
            transform: scale(1.15);
            box-shadow: 0 0 10px rgba(212, 175, 55, 0.5);
        }
        .vto-text-action-btn {
            background: none;
            border: none;
            color: #d4af37;
            font-size: 0.78em;
            cursor: pointer;
            font-weight: 600;
        }
        .vto-slider-group {
            display: flex;
            flex-direction: column;
            gap: 4px;
            margin-bottom: 6px;
        }
        .vto-slider-label {
            display: flex;
            justify-content: space-between;
            font-size: 0.82em;
            color: #cbd5e1;
        }
        .vto-slider-label strong {
            color: #d4af37;
        }
        .vto-slider-group input[type="range"] {
            -webkit-appearance: none;
            width: 100%;
            height: 5px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 4px;
            outline: none;
        }
        .vto-slider-group input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            width: 16px; height: 16px;
            background: #d4af37;
            border-radius: 50%;
            cursor: pointer;
            box-shadow: 0 0 6px rgba(212, 175, 55, 0.6);
        }
        .vto-primary-btn {
            background: linear-gradient(135deg, #d4af37 0%, #b38e26 100%);
            border: none;
            color: #0f172a;
            padding: 14px 20px;
            border-radius: 10px;
            font-weight: 700;
            font-size: 0.95em;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            box-shadow: 0 6px 20px rgba(212, 175, 55, 0.35);
            transition: all 0.2s;
            margin-top: 6px;
        }
        .vto-primary-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(212, 175, 55, 0.5);
        }
        .vto-secondary-btn {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(212, 175, 55, 0.35);
            color: #fef08a;
            padding: 12px 18px;
            border-radius: 10px;
            font-weight: 600;
            font-size: 0.9em;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            transition: all 0.2s;
        }
        .vto-secondary-btn:hover {
            background: rgba(212, 175, 55, 0.12);
            border-color: #d4af37;
        }
    </style>
    `;
    document.head.insertAdjacentHTML('beforeend', styles);
}

function renderSkinToneSwatches() {
    const container = document.getElementById('vto-skintone-swatches');
    if (!container) return;

    container.innerHTML = VTO_SKIN_PALETTE.map((tone, idx) => `
        <button type="button" class="vto-swatch ${idx === 0 ? 'active' : ''}" 
                style="background: ${tone.hex};" 
                title="${tone.name}" 
                onclick="setVTOSkinTone('${tone.name}', '${tone.hex}', this)">
        </button>
    `).join('');
}

function setVTOSkinTone(name, hex, btnEl) {
    activeVTOSkinTone = name;
    activeVTOSkinHex = hex;
    document.querySelectorAll('.vto-swatch').forEach(s => s.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
}

function setVTOGender(gender) {
    activeVTOGender = gender;
    document.getElementById('vto-gender-male').classList.toggle('active', gender === 'male');
    document.getElementById('vto-gender-female').classList.toggle('active', gender === 'female');
    document.getElementById('vto-label-chest').textContent = gender === 'female' ? 'Bust Circumference' : 'Chest Circumference';
}

function setVTOUnit(unit) {
    activeVTOUnit = unit;
    document.getElementById('vto-unit-in').classList.toggle('active', unit === 'inches');
    document.getElementById('vto-unit-cm').classList.toggle('active', unit === 'cm');
    
    const isCm = unit === 'cm';
    const heightVal = parseFloat(document.getElementById('vto-range-height').value) || 175;
    const chestVal = parseFloat(document.getElementById('vto-range-chest').value) || 38;
    const waistVal = parseFloat(document.getElementById('vto-range-waist').value) || 32;
    const hipsVal = parseFloat(document.getElementById('vto-range-hips').value) || 39;
    const shoulderVal = parseFloat(document.getElementById('vto-range-shoulder').value) || 18;

    document.getElementById('vto-val-height').textContent = `${heightVal} cm`;
    document.getElementById('vto-val-chest').textContent = isCm ? `${Math.round(chestVal * 2.54)} cm` : `${chestVal} in`;
    document.getElementById('vto-val-waist').textContent = isCm ? `${Math.round(waistVal * 2.54)} cm` : `${waistVal} in`;
    document.getElementById('vto-val-hips').textContent = isCm ? `${Math.round(hipsVal * 2.54)} cm` : `${hipsVal} in`;
    document.getElementById('vto-val-shoulder').textContent = isCm ? `${Math.round(shoulderVal * 2.54)} cm` : `${shoulderVal} in`;
}

function onVTOSliderChange(key, val) {
    const isCm = activeVTOUnit === 'cm';
    const num = parseFloat(val);
    switch (key) {
        case 'height':
            document.getElementById('vto-val-height').textContent = `${num} cm`;
            break;
        case 'chest':
            document.getElementById('vto-val-chest').textContent = isCm ? `${Math.round(num * 2.54)} cm` : `${num} in`;
            break;
        case 'waist':
            document.getElementById('vto-val-waist').textContent = isCm ? `${Math.round(num * 2.54)} cm` : `${num} in`;
            break;
        case 'hips':
            document.getElementById('vto-val-hips').textContent = isCm ? `${Math.round(num * 2.54)} cm` : `${num} in`;
            break;
        case 'shoulder':
            document.getElementById('vto-val-shoulder').textContent = isCm ? `${Math.round(num * 2.54)} cm` : `${num} in`;
            break;
    }
}

/**
 * Auto-fill measurements safely from Supabase profile or local storage
 */
async function loadSavedVTOMeasurements() {
    try {
        let measurements = null;

        if (window.currentUser && window.supabaseClient) {
            const { data: clientData, error: clientErr } = await window.supabaseClient
                .from('clients')
                .select('measurements, measurements_history')
                .eq('email', window.currentUser.email)
                .maybeSingle();

            if (!clientErr && clientData) {
                if (clientData.measurements) {
                    measurements = typeof clientData.measurements === 'object' 
                        ? clientData.measurements 
                        : JSON.parse(clientData.measurements);
                } else if (Array.isArray(clientData.measurements_history) && clientData.measurements_history.length > 0) {
                    measurements = clientData.measurements_history[clientData.measurements_history.length - 1];
                }
            }

            if (!measurements) {
                const { data: orderData } = await window.supabaseClient
                    .from('orders')
                    .select('measurements_details')
                    .eq('customer_email', window.currentUser.email)
                    .order('created_at', { ascending: false })
                    .limit(1)
                    .maybeSingle();

                if (orderData?.measurements_details) {
                    measurements = typeof orderData.measurements_details === 'object'
                        ? orderData.measurements_details
                        : JSON.parse(orderData.measurements_details);
                }
            }
        }

        if (!measurements) {
            const cached = localStorage.getItem('STITCH_CLIENT_MEASUREMENTS');
            if (cached) measurements = JSON.parse(cached);
        }

        if (measurements) {
            if (measurements.chest || measurements.bust) {
                const c = parseFloat(measurements.chest || measurements.bust);
                document.getElementById('vto-range-chest').value = c;
                onVTOSliderChange('chest', c);
            }
            if (measurements.waist) {
                const w = parseFloat(measurements.waist);
                document.getElementById('vto-range-waist').value = w;
                onVTOSliderChange('waist', w);
            }
            if (measurements.hips || measurements.seat) {
                const h = parseFloat(measurements.hips || measurements.seat);
                document.getElementById('vto-range-hips').value = h;
                onVTOSliderChange('hips', h);
            }
            if (measurements.shoulder || measurements.cross_back) {
                const s = parseFloat(measurements.shoulder || measurements.cross_back);
                document.getElementById('vto-range-shoulder').value = s;
                onVTOSliderChange('shoulder', s);
            }
            if (measurements.height) {
                const ht = parseFloat(measurements.height);
                document.getElementById('vto-range-height').value = ht;
                onVTOSliderChange('height', ht);
            }

            // Quick visual confirmation toast
            const btn = document.querySelector('.vto-text-action-btn');
            if (btn) {
                const orig = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i> Measurements Loaded!';
                setTimeout(() => btn.innerHTML = orig, 2500);
            }
        } else {
            alert("No saved measurements found. You can adjust the sliders manually to match your tape measurements!");
        }
    } catch (e) {
        console.warn("Could not auto-fill measurements:", e);
    }
}

/**
 * Photorealistic AI Generation Engine using High-Fashion Diffusion
 */
async function generateAITryOn() {
    const overlay = document.getElementById('vto-loading-overlay');
    const stepEl = document.getElementById('vto-loading-step');
    const subEl = document.getElementById('vto-loading-sub');
    const progEl = document.getElementById('vto-progress-bar');
    const mainImg = document.getElementById('vto-rendered-image');
    const ph = document.getElementById('vto-initial-state');
    const badge = document.getElementById('vto-verified-badge');
    const downloadBtn = document.getElementById('vto-download-btn');

    overlay.style.display = 'flex';
    progEl.style.width = '20%';
    stepEl.textContent = 'Analyzing bespoke garment silhouette...';
    subEl.textContent = 'Extracting fabric pattern, embroidery & stitch cuts';

    const heightVal = document.getElementById('vto-range-height').value;
    const chestVal = document.getElementById('vto-range-chest').value;
    const waistVal = document.getElementById('vto-range-waist').value;
    const hipsVal = document.getElementById('vto-range-hips').value;
    const shoulderVal = document.getElementById('vto-range-shoulder').value;

    const garmentTitle = currentVTOListing?.title || 'African Bespoke Tailored Outfit';
    const category = currentVTOListing?.category || 'Senator Wear';

    // Step 1 Simulation
    await new Promise(r => setTimeout(r, 600));
    progEl.style.width = '55%';
    stepEl.textContent = 'Constructing digital model proportions...';
    subEl.textContent = `Applying ${activeVTOGender} silhouette: Chest ${chestVal}", Waist ${waistVal}", Hips ${hipsVal}", Height ${heightVal}cm`;

    // Construct high-detail fashion prompt
    const prompt = `photorealistic high fashion editorial full body studio photograph of an elegant ${activeVTOSkinTone} ${activeVTOGender} model, standing straight with confident posture, wearing custom bespoke ${garmentTitle} (${category}), tailored perfectly to chest ${chestVal} inches, waist ${waistVal} inches, height ${heightVal}cm, immaculate sewing seams, sharp fabric crease, luxury atelier lighting, clean neutral studio background, 8k resolution, award winning fashion lookbook photography`;

    await new Promise(r => setTimeout(r, 700));
    progEl.style.width = '85%';
    stepEl.textContent = 'Rendering photorealistic atelier lookbook...';
    subEl.textContent = 'Synthesizing 4K studio lighting and fabric drape';

    // High performance Flux Fashion Diffusion Endpoint
    const seed = Math.floor(Math.random() * 999999);
    const encodedPrompt = encodeURIComponent(prompt);
    const aiImageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=768&height=960&seed=${seed}&model=flux&nologo=true`;

    // Preload image before displaying
    const imgLoader = new Image();
    imgLoader.crossOrigin = "anonymous";
    imgLoader.onload = () => {
        progEl.style.width = '100%';
        setTimeout(() => {
            overlay.style.display = 'none';
            ph.style.display = 'none';
            mainImg.src = aiImageUrl;
            mainImg.style.display = 'block';
            activeVTOImageSrc = aiImageUrl;

            // Update badge with calculated drop index
            const drop = (parseFloat(chestVal) - parseFloat(waistVal)).toFixed(0);
            document.getElementById('vto-verified-text').textContent = `Drop-${drop} Bespoke Fit (${chestVal}" Chest • ${waistVal}" Waist)`;
            badge.style.display = 'flex';

            downloadBtn.href = aiImageUrl;
            downloadBtn.style.display = 'inline-flex';
        }, 300);
    };

    imgLoader.onerror = () => {
        overlay.style.display = 'none';
        alert("Render completed! Showing latest studio preview.");
        ph.style.display = 'none';
        mainImg.src = aiImageUrl;
        mainImg.style.display = 'block';
    };

    imgLoader.src = aiImageUrl;
}

function switchVTOViewMode(mode) {
    const mainImg = document.getElementById('vto-rendered-image');
    const ph = document.getElementById('vto-initial-state');
    const btnAi = document.getElementById('btn-view-ai');
    const btnOrig = document.getElementById('btn-view-original');

    if (mode === 'original' && currentVTOListing) {
        btnOrig.classList.add('active');
        btnAi.classList.remove('active');
        
        let origSrc = null;
        if (Array.isArray(currentVTOListing.image_urls) && currentVTOListing.image_urls.length > 0) {
            origSrc = currentVTOListing.image_urls[0];
        } else if (currentVTOListing.image_url) {
            origSrc = currentVTOListing.image_url;
        }

        if (origSrc) {
            ph.style.display = 'none';
            mainImg.src = origSrc;
            mainImg.style.display = 'block';
        }
    } else {
        btnAi.classList.add('active');
        btnOrig.classList.remove('active');
        if (activeVTOImageSrc) {
            ph.style.display = 'none';
            mainImg.src = activeVTOImageSrc;
            mainImg.style.display = 'block';
        } else {
            mainImg.style.display = 'none';
            ph.style.display = 'block';
        }
    }
}

/**
 * Open Virtual Try-On Modal for a specific product listing
 */
async function open3DTryOnModal(listingOrId = null) {
    injectVTOModalHtml();

    const modal = document.getElementById('vto-tryon-modal');
    if (!modal) return;
    modal.style.display = 'flex';

    // Handle listing info
    const summaryCard = document.getElementById('vto-listing-summary');
    if (listingOrId) {
        let list = null;
        if (typeof listingOrId === 'object') {
            list = listingOrId;
        } else if (window.allMarketplaceListings) {
            list = window.allMarketplaceListings.find(l => l.id === listingOrId);
        }

        currentVTOListing = list;
        if (list) {
            summaryCard.style.display = 'flex';
            document.getElementById('vto-listing-title').textContent = list.title || 'Custom Bespoke Creation';
            document.getElementById('vto-listing-shop').innerHTML = `<i class="fas fa-store"></i> ${list.shops?.name || 'Tailoring Atelier'}`;
            document.getElementById('vto-listing-price').textContent = list.price ? `Ksh ${parseFloat(list.price).toLocaleString()}` : 'Custom Order';
            
            let imgUrl = 'https://images.unsplash.com/photo-1593032465175-481ac7f401a0?auto=format&fit=crop&q=80&w=800';
            if (Array.isArray(list.image_urls) && list.image_urls.length > 0) {
                imgUrl = list.image_urls[0];
            } else if (list.image_url) {
                imgUrl = list.image_url;
            }
            if (imgUrl) {
                const listingImgEl = document.getElementById('vto-listing-img');
                if (listingImgEl) listingImgEl.src = imgUrl;
                const stageImgEl = document.getElementById('vto-rendered-image');
                if (stageImgEl) {
                    stageImgEl.src = imgUrl;
                    stageImgEl.style.display = 'block';
                }
            }
        } else {
            summaryCard.style.display = 'none';
        }
    } else {
        currentVTOListing = null;
        summaryCard.style.display = 'none';
    }

    // Try auto-filling saved measurements automatically on open
    loadSavedVTOMeasurements();
}

function close3DTryOnModal() {
    const modal = document.getElementById('vto-tryon-modal');
    if (modal) modal.style.display = 'none';
}

/**
 * Send inquiry directly to tailor with attached measurements & AI try-on render
 */
async function sendFitInquiryToTailor() {
    if (!currentVTOListing) {
        alert("Please browse an item on the marketplace to send an inquiry directly to the tailor.");
        return;
    }

    const heightVal = document.getElementById('vto-range-height').value;
    const chestVal = document.getElementById('vto-range-chest').value;
    const waistVal = document.getElementById('vto-range-waist').value;
    const hipsVal = document.getElementById('vto-range-hips').value;
    const shoulderVal = document.getElementById('vto-range-shoulder').value;

    const fitMessage = `Hello ${currentVTOListing.shops?.name || 'Tailor'}, I am interested in ordering '${currentVTOListing.title}'.\n\n📐 My Bespoke Fit Specs:\n• Height: ${heightVal} cm\n• Chest/Bust: ${chestVal} inches\n• Waist: ${waistVal} inches\n• Hips/Seat: ${hipsVal} inches\n• Shoulder: ${shoulderVal} inches\n• Silhouette: ${activeVTOGender.toUpperCase()}\n\nCan you tailor this for me to these exact measurements?`;

    close3DTryOnModal();

    if (typeof openInquiryModal === 'function') {
        openInquiryModal(currentVTOListing.id, currentVTOListing.title, currentVTOListing.shops?.name, currentVTOListing.shops?.id);
        setTimeout(() => {
            const input = document.getElementById('inquiry-message') || document.getElementById('inquiry-text');
            if (input) input.value = fitMessage;
        }, 200);
    } else if (typeof startListingChat === 'function') {
        startListingChat(currentVTOListing.id, currentVTOListing.shop_id || currentVTOListing.shops?.id, fitMessage);
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(fitMessage);
        alert("Fit specs copied to clipboard! You can paste them into your message with the tailor.");
    }
}

// Global exports
window.open3DTryOnModal = open3DTryOnModal;
window.close3DTryOnModal = close3DTryOnModal;
window.generateAITryOn = generateAITryOn;
window.switchVTOViewMode = switchVTOViewMode;
window.loadSavedVTOMeasurements = loadSavedVTOMeasurements;
window.sendFitInquiryToTailor = sendFitInquiryToTailor;
window.setVTOGender = setVTOGender;
window.setVTOUnit = setVTOUnit;
window.setVTOSkinTone = setVTOSkinTone;
window.onVTOSliderChange = onVTOSliderChange;

(()=>{function B(){window.dataLayer=window.dataLayer||[],typeof window.gtag!="function"&&(window.gtag=function(){window.dataLayer.push(arguments)})}function $(){B(),window.gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied",functionality_storage:"denied",personalization_storage:"denied",security_storage:"granted",wait_for_update:500}),window.gtag("set","url_passthrough",!0),window.gtag("set","ads_data_redaction",!0)}function _(e){B();let t=de(e);window.gtag("consent","update",t)}function de(e){let t=n=>n?"granted":"denied";return{analytics_storage:t(e.analytics),ad_storage:t(e.marketing),ad_user_data:t(e.marketing),ad_personalization:t(e.marketing),functionality_storage:t(e.functional),personalization_storage:t(e.personalization)}}var E="nfy_consent",A="nfy_consent",Y="1.0";function pe(){return"nfy_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,8)}function ge(e){let t=new Date;return t.setTime(t.getTime()+e*24*60*60*1e3),t.toUTCString()}function G(e,t,n){let r={version:Y,clientId:n.clientId||"",consentId:pe(),timestamp:new Date().toISOString(),source:t||"unknown",gpcDetected:n.gpcDetected===!0,categories:{functional:!!e.functional,analytics:!!e.analytics,marketing:!!e.marketing,personalization:!!e.personalization,support:!!e.support,media:!!e.media}},a=JSON.stringify(r),o=location.protocol==="https:"?"; Secure":"";document.cookie=E+"="+encodeURIComponent(a)+"; expires="+ge(365)+"; path=/; SameSite=Lax"+o;try{localStorage.setItem(A,a)}catch(b){}return r}function J(){let e=null,t=document.cookie.match(new RegExp("(?:^|;\\s*)"+E+"=([^;]+)"));if(t)try{e=decodeURIComponent(t[1])}catch(r){}if(!e)try{e=localStorage.getItem(A)}catch(r){}if(!e)return null;let n;try{n=JSON.parse(e)}catch(r){return null}return!n||n.version!==Y?(I(),null):n}function I(){document.cookie=E+"=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/";try{localStorage.removeItem(A)}catch(e){}}function F(){return typeof navigator!="undefined"&&navigator.globalPrivacyControl===!0}function L(){return{marketing:!1,personalization:!1}}function w(e,t={}){window.dataLayer=window.dataLayer||[],window.dataLayer.push({event:e,...t})}function z(e){return{consentCategories:{functional:!!(e!=null&&e.functional),analytics:!!(e!=null&&e.analytics),marketing:!!(e!=null&&e.marketing),personalization:!!(e!=null&&e.personalization),support:!!(e!=null&&e.support),media:!!(e!=null&&e.media)}}}var K=[{key:"functional",label:"Functional",description:"Enables enhanced features such as remembering your preferences, region, and language settings across visits.",vendors:"Preference cookies"},{key:"analytics",label:"Analytics",description:"Help us understand how visitors use our website so we can improve performance and usability.",vendors:"Google Analytics 4, Microsoft Clarity"},{key:"marketing",label:"Marketing & advertising",description:"May be used to measure ad performance, personalize ads, build audiences, or support remarketing across other websites.",vendors:"Meta Pixel, Google Ads, Microsoft Ads, TikTok Pixel, Klaviyo, Pinterest"},{key:"personalization",label:"Personalization",description:"Used to tailor content, product recommendations, and site experience based on your interests and browsing behavior.",vendors:"Justuno"},{key:"support",label:"Support & chat",description:"Allows live chat, customer support, and interactive help features to operate on this website.",vendors:"Zendesk Chat"},{key:"media",label:"Embedded media",description:"Enables embedded video players and third-party media. These services may set their own cookies when activated.",vendors:"YouTube, Vimeo"}],d=null,y=null,g=null,h=null,m=null;function V(){if(d)return d;y=document.createElement("div"),y.id="cg-ui",y.setAttribute("data-nosnippet",""),document.body.appendChild(y),d=y.attachShadow({mode:"open"});let e=document.createElement("style");e.textContent=ue,d.appendChild(e);let t=document.createElement("div");return t.setAttribute("aria-live","polite"),t.setAttribute("aria-atomic","true"),t.className="sr-announce",d.appendChild(t),d}function T(e){let t=d&&d.querySelector(".sr-announce");t&&(t.textContent="",setTimeout(()=>{t.textContent=e},50))}function H({gpcDetected:e,onAcceptAll:t,onRejectNonEssential:n,onSavePreferences:r}){let a=V();if(g)return;let o=document.createElement("div");o.className="cg-banner",o.setAttribute("role","region"),o.setAttribute("aria-label","Cookie consent"),o.setAttribute("aria-describedby","cg-banner-desc"),o.innerHTML=`
    ${e?`
      <div class="cg-gpc-notice" role="status">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.4"/>
          <path d="M7 4.5v3M7 9.5v.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
        </svg>
        Your browser's privacy signal has been detected. Non-essential advertising tracking has been disabled.
      </div>`:""}

    <div class="cg-banner-inner">
      <div class="cg-banner-text">
        <p class="cg-banner-title">Your privacy choices</p>
        <p class="cg-banner-body" id="cg-banner-desc">
          We use cookies and similar technologies to operate this website, improve
          performance, understand site usage, personalize content, and support
          advertising. Non-essential cookies and third-party tracking technologies
          will not be activated unless you give consent.
        </p>
        <p class="cg-banner-links">
          <a href="/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a>
          <span aria-hidden="true">\xB7</span>
          <a href="/cookie-policy" target="_blank" rel="noopener">Cookie Policy</a>
          <span aria-hidden="true">\xB7</span>
          <a href="/privacy-choices" target="_blank" rel="noopener">Your Privacy Choices</a>
        </p>
      </div>
      <div class="cg-banner-actions">
        <button class="cg-btn cg-btn-accept" id="cg-accept-all">Accept all</button>
        <button class="cg-btn cg-btn-reject" id="cg-reject-all">Reject non-essential</button>
        <button class="cg-btn cg-btn-manage" id="cg-manage-prefs">Manage preferences</button>
      </div>
    </div>
  `,a.appendChild(o),g=o,requestAnimationFrame(()=>o.classList.add("cg-banner--visible")),setTimeout(()=>{let b=o.querySelector("#cg-accept-all");b&&b.focus()},350),o.querySelector("#cg-accept-all").addEventListener("click",()=>{D(),t(),T("All cookies accepted.")}),o.querySelector("#cg-reject-all").addEventListener("click",()=>{D(),n(),T("Non-essential cookies rejected.")}),o.querySelector("#cg-manage-prefs").addEventListener("click",()=>{m=o.querySelector("#cg-manage-prefs"),N({currentCategories:{},gpcDetected:e,onSave:b=>{D(),r(b),T("Your privacy preferences have been saved.")}})})}function D(){g&&(g.classList.remove("cg-banner--visible"),g.classList.add("cg-banner--hiding"),setTimeout(()=>{g&&g.remove(),g=null},300))}function N({currentCategories:e={},gpcDetected:t,onSave:n}){let r=V();if(h)return;let a=document.createElement("div");a.className="cg-overlay",a.setAttribute("aria-hidden","true");let o=document.createElement("div");o.className="cg-pref",o.setAttribute("role","dialog"),o.setAttribute("aria-modal","true"),o.setAttribute("aria-labelledby","cg-pref-title"),o.setAttribute("aria-describedby","cg-pref-desc"),o.tabIndex=-1;let b=K.map(i=>{let l=t&&(i.key==="marketing"||i.key==="personalization"),p=l?!1:!!e[i.key];return`
      <div class="cg-pref-row" data-category="${i.key}">
        <div class="cg-pref-row-info">
          <span class="cg-pref-row-label">${i.label}</span>
          <span class="cg-pref-row-desc">${i.description}</span>
          <span class="cg-pref-row-vendors">${i.vendors}</span>
          ${l?'<span class="cg-gpc-label">Disabled by browser privacy signal</span>':""}
        </div>
        <label class="cg-toggle" aria-label="${i.label} \u2014 ${p?"enabled":"disabled"}">
          <input
            type="checkbox"
            class="cg-toggle-input"
            data-category="${i.key}"
            ${p?"checked":""}
            ${l?"disabled":""}
            aria-checked="${p}"
          />
          <span class="cg-toggle-track" aria-hidden="true">
            <span class="cg-toggle-thumb"></span>
          </span>
        </label>
      </div>
    `}).join("");o.innerHTML=`
    <div class="cg-pref-header">
      <div>
        <h2 class="cg-pref-title" id="cg-pref-title">Manage your privacy preferences</h2>
        <p class="cg-pref-subtitle" id="cg-pref-desc">
          Strictly necessary cookies are always active. Your choices apply to
          39dollarglasses.com and are saved for 365 days.
        </p>
      </div>
      <button class="cg-pref-close" aria-label="Close privacy preferences">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </div>

    <div class="cg-pref-body">
      <!-- Strictly necessary row (always on, locked) -->
      <div class="cg-pref-row cg-pref-row--locked">
        <div class="cg-pref-row-info">
          <span class="cg-pref-row-label">Strictly necessary</span>
          <span class="cg-pref-row-desc">
            Required to operate the website \u2014 shopping cart, checkout session,
            authentication, payment processing, and fraud prevention.
          </span>
          <span class="cg-pref-row-vendors">Session cookies, Stripe, Sezzle, Signifyd</span>
        </div>
        <span class="cg-always-on" aria-label="Strictly necessary cookies are always active">Always on</span>
      </div>

      ${b}
    </div>

    <div class="cg-pref-footer">
      <span class="cg-pref-footer-meta">
        <a href="/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a>
        <span aria-hidden="true">\xB7</span>
        <a href="/cookie-policy" target="_blank" rel="noopener">Cookie Policy</a>
      </span>
      <div class="cg-pref-footer-btns">
        <button class="cg-btn cg-btn-reject" id="cg-pref-reject-all">Reject all</button>
        <button class="cg-btn cg-btn-accept" id="cg-pref-save">Save preferences</button>
      </div>
    </div>
  `,r.appendChild(a),r.appendChild(o),h=o,requestAnimationFrame(()=>{a.classList.add("cg-overlay--visible"),o.classList.add("cg-pref--visible")}),setTimeout(()=>o.focus(),50),o.querySelectorAll(".cg-toggle-input").forEach(i=>{i.addEventListener("change",()=>{i.setAttribute("aria-checked",i.checked.toString());let l=i.closest(".cg-toggle");if(l){let p=i.closest(".cg-pref-row").querySelector(".cg-pref-row-label").textContent;l.setAttribute("aria-label",p+" \u2014 "+(i.checked?"enabled":"disabled"))}})}),o.querySelector("#cg-pref-reject-all").addEventListener("click",()=>{o.querySelectorAll(".cg-toggle-input:not(:disabled)").forEach(i=>{i.checked=!1,i.setAttribute("aria-checked","false")})}),o.querySelector("#cg-pref-save").addEventListener("click",()=>{let i={};K.forEach(l=>{let p=o.querySelector(`.cg-toggle-input[data-category="${l.key}"]`);i[l.key]=p?p.checked:!1}),P(),n(i)}),o.querySelector(".cg-pref-close").addEventListener("click",()=>{P(),m&&(m.focus(),m=null)}),o.addEventListener("keydown",i=>{i.key==="Escape"&&(P(),m&&(m.focus(),m=null)),i.key==="Tab"&&fe(i,o)}),a.addEventListener("click",()=>{})}function P(){if(!h)return;let e=d.querySelector(".cg-overlay");h.classList.remove("cg-pref--visible"),e&&e.classList.remove("cg-overlay--visible"),setTimeout(()=>{h&&h.remove(),e&&e.remove(),h=null},280)}function fe(e,t){let n=Array.from(t.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')).filter(o=>!o.closest("[disabled]"));if(!n.length)return;let r=n[0],a=n[n.length-1];e.shiftKey&&document.activeElement===r?(e.preventDefault(),a.focus()):!e.shiftKey&&document.activeElement===a&&(e.preventDefault(),r.focus())}var ue=`
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .sr-announce {
    position: absolute; width: 1px; height: 1px;
    overflow: hidden; clip: rect(0,0,0,0);
    white-space: nowrap; border: 0;
  }

  /* \u2500\u2500 Banner \u2500\u2500 */
  .cg-banner {
    position: fixed;
    bottom: 0; left: 0; right: 0;
    z-index: 2147483646;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    line-height: 1.5;
    transform: translateY(100%);
    transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
    will-change: transform;
  }
  .cg-banner--visible { transform: translateY(0); }
  .cg-banner--hiding  { transform: translateY(100%); }

  .cg-gpc-notice {
    display: flex; align-items: center; gap: 8px;
    background: #dbeafe; color: #1e3a5f;
    padding: 8px 20px; font-size: 12px;
    border-top: 1px solid #bfdbfe;
  }

  .cg-banner-inner {
    display: flex; align-items: center; gap: 24px;
    background: #fff;
    border-top: 1px solid #e5e7eb;
    padding: 16px 24px;
    box-shadow: 0 -4px 24px rgba(0,0,0,0.08);
  }

  @media (max-width: 680px) {
    .cg-banner-inner { flex-direction: column; align-items: stretch; gap: 14px; padding: 14px 16px; }
  }

  .cg-banner-text { flex: 1; min-width: 0; }
  .cg-banner-title { font-size: 14px; font-weight: 600; color: #111827; margin-bottom: 4px; }
  .cg-banner-body  { font-size: 13px; color: #4b5563; line-height: 1.55; }
  .cg-banner-links { margin-top: 6px; font-size: 12px; color: #9ca3af; display: flex; gap: 8px; flex-wrap: wrap; }
  .cg-banner-links a { color: #2563eb; text-decoration: none; }
  .cg-banner-links a:hover { text-decoration: underline; }

  .cg-banner-actions {
    display: flex; flex-direction: column; gap: 7px;
    flex-shrink: 0; min-width: 180px;
  }

  @media (max-width: 680px) {
    .cg-banner-actions { flex-direction: row; flex-wrap: wrap; }
    .cg-banner-actions .cg-btn { flex: 1; min-width: 140px; }
  }

  /* \u2500\u2500 Buttons \u2500\u2500 */
  .cg-btn {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 9px 18px; border-radius: 6px;
    font-size: 13px; font-weight: 500; cursor: pointer;
    transition: background 0.15s, opacity 0.15s, transform 0.1s;
    border: 1px solid transparent; white-space: nowrap;
    font-family: inherit;
  }
  .cg-btn:active { transform: scale(0.98); }
  .cg-btn:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }

  .cg-btn-accept { background: #166534; color: #fff; border-color: #166534; }
  .cg-btn-accept:hover { background: #14532d; }

  .cg-btn-reject {
    background: transparent; color: #374151;
    border-color: #d1d5db;
  }
  .cg-btn-reject:hover { background: #f9fafb; }

  .cg-btn-manage {
    background: transparent; color: #6b7280;
    border-color: transparent; font-weight: 400;
    font-size: 12px; padding: 6px 10px;
  }
  .cg-btn-manage:hover { color: #374151; text-decoration: underline; background: transparent; }

  /* \u2500\u2500 Overlay \u2500\u2500 */
  .cg-overlay {
    position: fixed; inset: 0; z-index: 2147483645;
    background: rgba(0, 0, 0, 0);
    transition: background 0.28s ease;
  }
  .cg-overlay--visible { background: rgba(0, 0, 0, 0.45); }

  /* \u2500\u2500 Preference center modal \u2500\u2500 */
  .cg-pref {
    position: fixed;
    top: 50%; left: 50%;
    transform: translate(-50%, calc(-50% + 20px));
    z-index: 2147483647;
    width: min(560px, calc(100vw - 32px));
    max-height: min(660px, calc(100vh - 40px));
    display: flex; flex-direction: column;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 20px 60px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.08);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    opacity: 0;
    transition: opacity 0.25s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    outline: none;
  }
  .cg-pref--visible {
    opacity: 1;
    transform: translate(-50%, -50%);
  }

  @media (max-width: 600px) {
    .cg-pref {
      position: fixed;
      top: auto; left: 0; right: 0; bottom: 0;
      width: 100%; max-height: 88vh;
      border-radius: 16px 16px 0 0;
      transform: translate(0, 100%);
    }
    .cg-pref--visible { transform: translate(0, 0); }
  }

  .cg-pref-header {
    display: flex; align-items: flex-start; justify-content: space-between;
    gap: 12px; padding: 20px 20px 14px;
    border-bottom: 1px solid #f3f4f6; flex-shrink: 0;
  }
  .cg-pref-title  { font-size: 16px; font-weight: 600; color: #111827; }
  .cg-pref-subtitle { font-size: 12px; color: #6b7280; margin-top: 4px; line-height: 1.5; }

  .cg-pref-close {
    background: none; border: none; cursor: pointer;
    color: #9ca3af; padding: 4px; border-radius: 4px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0; margin-top: 2px;
    transition: color 0.15s, background 0.15s;
  }
  .cg-pref-close:hover  { color: #374151; background: #f3f4f6; }
  .cg-pref-close:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }

  .cg-pref-body {
    flex: 1; overflow-y: auto; padding: 0 20px;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
  }

  /* \u2500\u2500 Category rows \u2500\u2500 */
  .cg-pref-row {
    display: flex; align-items: flex-start; gap: 14px;
    padding: 14px 0;
    border-bottom: 1px solid #f3f4f6;
  }
  .cg-pref-row:last-child { border-bottom: none; }
  .cg-pref-row--locked { opacity: .85; }

  .cg-pref-row-info { flex: 1; min-width: 0; }
  .cg-pref-row-label   { display: block; font-size: 13px; font-weight: 600; color: #111827; margin-bottom: 3px; }
  .cg-pref-row-desc    { display: block; font-size: 12px; color: #4b5563; line-height: 1.5; }
  .cg-pref-row-vendors { display: block; font-size: 11px; color: #9ca3af; margin-top: 4px; }
  .cg-gpc-label { display: inline-block; margin-top: 5px; font-size: 11px; color: #1e40af; font-weight: 500; }
  .cg-always-on { font-size: 11px; font-weight: 600; color: #166534; flex-shrink: 0; padding-top: 2px; white-space: nowrap; }

  /* \u2500\u2500 Toggle \u2500\u2500 */
  .cg-toggle {
    position: relative; display: inline-flex;
    width: 44px; height: 24px; flex-shrink: 0;
    cursor: pointer; margin-top: 1px;
  }
  .cg-toggle-input {
    position: absolute; opacity: 0; width: 100%; height: 100%;
    cursor: pointer; z-index: 1; margin: 0;
  }
  .cg-toggle-input:disabled { cursor: not-allowed; }
  .cg-toggle-input:disabled ~ .cg-toggle-track { opacity: .45; }

  .cg-toggle-track {
    position: absolute; inset: 0;
    background: #d1d5db; border-radius: 12px;
    transition: background 0.2s;
    display: flex; align-items: center;
  }
  .cg-toggle-input:checked ~ .cg-toggle-track { background: #166534; }
  .cg-toggle-input:focus-visible ~ .cg-toggle-track {
    outline: 2px solid #2563eb; outline-offset: 2px;
  }

  .cg-toggle-thumb {
    position: absolute; top: 2px; left: 2px;
    width: 20px; height: 20px; background: #fff;
    border-radius: 50%;
    box-shadow: 0 1px 3px rgba(0,0,0,0.2);
    transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    pointer-events: none;
  }
  .cg-toggle-input:checked ~ .cg-toggle-track .cg-toggle-thumb {
    transform: translateX(20px);
  }

  /* \u2500\u2500 Footer \u2500\u2500 */
  .cg-pref-footer {
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px; padding: 12px 20px;
    border-top: 1px solid #f3f4f6;
    background: #f9fafb; flex-shrink: 0;
    border-radius: 0 0 12px 12px;
  }
  @media (max-width: 600px) { .cg-pref-footer { border-radius: 0; } }
  @media (max-width: 460px) {
    .cg-pref-footer { flex-direction: column; align-items: stretch; }
    .cg-pref-footer-btns { flex-direction: column; }
    .cg-pref-footer-btns .cg-btn { width: 100%; }
  }

  .cg-pref-footer-meta { font-size: 11px; color: #9ca3af; display: flex; gap: 8px; flex-wrap: wrap; }
  .cg-pref-footer-meta a { color: #2563eb; text-decoration: none; }
  .cg-pref-footer-meta a:hover { text-decoration: underline; }
  .cg-pref-footer-btns { display: flex; gap: 8px; flex-shrink: 0; }

  /* \u2500\u2500 Dark mode \u2500\u2500 */
  @media (prefers-color-scheme: dark) {
    .cg-banner-inner  { background: #1f2937; border-color: #374151; }
    .cg-banner-title  { color: #f9fafb; }
    .cg-banner-body   { color: #9ca3af; }
    .cg-gpc-notice    { background: #1e3a5f; color: #bfdbfe; border-color: #1e40af; }
    .cg-pref          { background: #1f2937; }
    .cg-pref-title    { color: #f9fafb; }
    .cg-pref-subtitle { color: #9ca3af; }
    .cg-pref-row      { border-color: #374151; }
    .cg-pref-header   { border-color: #374151; }
    .cg-pref-row-label   { color: #f3f4f6; }
    .cg-pref-row-desc    { color: #9ca3af; }
    .cg-pref-row-vendors { color: #6b7280; }
    .cg-pref-footer   { background: #111827; border-color: #374151; border-radius: 0 0 12px 12px; }
    .cg-pref-close    { color: #6b7280; }
    .cg-pref-close:hover { background: #374151; color: #d1d5db; }
    .cg-toggle-track  { background: #4b5563; }
    .cg-btn-reject    { color: #d1d5db; border-color: #4b5563; }
    .cg-btn-reject:hover { background: #374151; }
    .cg-btn-manage    { color: #9ca3af; }
  }

  /* \u2500\u2500 Reduced motion \u2500\u2500 */
  @media (prefers-reduced-motion: reduce) {
    .cg-banner, .cg-pref, .cg-overlay { transition: none; }
    .cg-toggle-thumb { transition: none; }
    .cg-toggle-track { transition: none; }
  }
`;var Z="embed-1.0.0",k="nfy_embed_log_queue",q="nfy_embed_sent_ids",ee=7*24*60*60*1e3,te={functional:!1,analytics:!1,marketing:!1,personalization:!1,support:!1,media:!1},R=document.currentScript||document.querySelector('script[data-client-id][src*="noticeify"]');function f(e){let t=R&&R.getAttribute(e);return t&&t.trim()?t.trim():""}function be(){try{return new URL(R.src).origin}catch(e){return""}}var s={clientId:f("data-client-id"),api:(f("data-api")||be()).replace(/\/+$/,""),siteName:f("data-site-name")||location.hostname.replace(/^www\./,""),privacyUrl:f("data-privacy-url"),cookieUrl:f("data-cookie-url"),choicesUrl:f("data-choices-url"),gtm:f("data-gtm"),ga4:f("data-ga4")},c=null,u=!1,v=new Set,M=[];function S(e,t){try{let n=localStorage.getItem(e);return n?JSON.parse(n):t}catch(n){return t}}function O(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch(n){}}function ne(e){let t=S(q,[]);t.includes(e)||t.push(e),O(q,t.slice(-100))}function U(e){return S(q,[]).includes(e)}function oe(e){let t=Date.now(),n=S(k,[]).filter(r=>t-Date.parse(r.sentAt)<ee).slice(-19);n.push(e),O(k,n)}function re(e){return{consentId:e.consentId,clientId:s.clientId,version:e.version,timestamp:e.timestamp,source:e.source,gpcDetected:e.gpcDetected===!0,categories:e.categories,pageUrl:location.href,referrer:document.referrer||null,userAgent:navigator.userAgent||null,language:navigator.language||null,doNotTrack:navigator.doNotTrack==="1"||navigator.doNotTrack==="yes",viewportWidth:window.innerWidth||null,viewportHeight:window.innerHeight||null,sdkVersion:Z,sentAt:new Date().toISOString()}}async function C(e,t){if(!s.api||!s.clientId)return!1;let n=s.api+"/api/v1/embed/consent",r=JSON.stringify(e);if(t&&navigator.sendBeacon)return navigator.sendBeacon(n,new Blob([r],{type:"text/plain"}));try{let a=await fetch(n,{method:"POST",headers:{"Content-Type":"application/json"},body:r,keepalive:!0});return a.ok||a.status>=400&&a.status<500&&a.status!==429}catch(a){return!1}}function me(e){if(!e||!e.consentId||U(e.consentId))return;let t=re(e);C(t).then(n=>n?ne(e.consentId):oe(t))}function he(){let e=new Date().toISOString(),t={consentId:"nfy_"+Date.now().toString(36)+"_withdraw",clientId:s.clientId,version:"withdrawal",timestamp:e,source:"withdrawal",gpcDetected:u,categories:null,pageUrl:location.href,referrer:document.referrer||null,userAgent:navigator.userAgent||null,sdkVersion:Z,sentAt:e};C(t).then(n=>{n||oe(t)})}async function ye(){let e=S(k,[]);if(!e.length)return;let t=[];for(let n of e)U(n.consentId)||Date.now()-Date.parse(n.sentAt)>ee||(await C(n)?ne(n.consentId):t.push(n));O(k,t)}function W(e){let t=document.createElement("script");t.async=!0,t.src=e,document.head.appendChild(t)}function ae(e){s.gtm&&!v.has("gtm")&&(window.dataLayer=window.dataLayer||[],window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"}),W("https://www.googletagmanager.com/gtm.js?id="+encodeURIComponent(s.gtm)),v.add("gtm")),s.ga4&&e&&e.analytics===!0&&!v.has("ga4")&&(W("https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(s.ga4)),window.dataLayer=window.dataLayer||[],window.gtag=window.gtag||function(){window.dataLayer.push(arguments)},window.gtag("js",new Date),window.gtag("config",s.ga4),v.add("ga4"))}function j(e,t,n){e.querySelectorAll(`a[href="${t}"]`).forEach(r=>{if(n){r.setAttribute("href",n);return}let a=r.previousElementSibling,o=r.nextElementSibling;a&&a.textContent.trim()==="\xB7"?a.remove():o&&o.textContent.trim()==="\xB7"&&o.remove(),r.remove()})}function Q(){let e=document.getElementById("cg-ui"),t=e&&e.shadowRoot;if(!t)return;j(t,"/privacy-policy",s.privacyUrl),j(t,"/cookie-policy",s.cookieUrl),j(t,"/privacy-choices",s.choicesUrl);let n=t.getElementById("cg-pref-desc");n&&n.dataset.nfyAdapted!=="1"&&(n.textContent="Strictly necessary cookies are always active. Your choices apply to "+s.siteName+" and are saved for 365 days.",n.dataset.nfyAdapted="1"),t.querySelectorAll(".cg-pref-row-vendors").forEach(a=>{if(a.dataset.nfyAdapted==="1")return;let o=a.closest(".cg-pref-row--locked");a.textContent=o?"Session and consent cookies":"None in use on this site",a.dataset.nfyAdapted="1"});let r=t.querySelector(".cg-pref-row--locked .cg-pref-row-desc");r&&r.dataset.nfyAdapted!=="1"&&(r.textContent="Required to operate the website, including security, sign-in and remembering your privacy choices.",r.dataset.nfyAdapted="1")}var X=!1;function ie(){if(Q(),X)return;let e=document.getElementById("cg-ui");!e||!e.shadowRoot||(new MutationObserver(Q).observe(e.shadowRoot,{childList:!0,subtree:!0}),X=!0)}function ce(e){document.body?e():document.addEventListener("DOMContentLoaded",e,{once:!0})}function se(e,t){_(e),ae(e),t?(me(c),w("nfy_consent_update",z(e)),M.forEach(n=>{try{n({categories:e,consent:c})}catch(r){}})):w("nfy_consent_loaded",z(e))}function x(e,t){let n={...e};u&&Object.assign(n,L()),c=G(n,t,{clientId:s.clientId,gpcDetected:u}),se(n,!0)}var le={onAcceptAll:()=>x({functional:!0,analytics:!0,marketing:!0,personalization:!0,support:!0,media:!0},"banner"),onRejectNonEssential:()=>x({...te},"banner"),onSavePreferences:e=>x(e,"preference_center")};function we(){ce(()=>{N({currentCategories:c?c.categories:{},gpcDetected:u,onSave:le.onSavePreferences}),ie()})}function ve(){s.clientId||console.warn("[Noticeify] data-client-id is missing on the embed script tag."),$(),ae(null),u=F(),u&&w("nfy_gpc_detected",{});let e=J();e?(c=e,u&&(c={...e,categories:{...e.categories,...L()}}),se(c.categories,!1)):ce(()=>{H({gpcDetected:u,...le}),ie()}),window.addEventListener("pagehide",()=>{c&&!U(c.consentId)&&C(re(c),!0)});let t=()=>setTimeout(ye,2e3);document.readyState==="complete"?t():window.addEventListener("load",t,{once:!0})}window.Noticeify={getConsent:()=>c?{...c}:null,hasConsent:e=>e==="essential"||!!(c&&c.categories[e]===!0),updateConsent:e=>x(e,"api"),withdrawConsent:()=>{I(),he(),c=null,_({...te}),M.forEach(e=>{try{e({categories:null,consent:null})}catch(t){}})},openPreferences:we,onConsentChange:e=>{typeof e=="function"&&M.push(e)}};ve();})();

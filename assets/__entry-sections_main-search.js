import{l as g}from"./__chunk-lodash.js";import{b as w}from"./__chunk-build-component.js";import{k as y}from"./__chunk-search-nav.utils.js";import"./__chunk-product-card.module.js";import"./__chunk-product-form.js";const d={input:"[data-main-search-input]",clearBtn:"[data-main-search-clear]",resultsCount:"[data-main-search-results-count]",results:"[data-main-search-results]",form:"form"},b={debounceDelay:300,maxProductResults:3};function _(t){const e=t.querySelector(d.results);e&&(e.innerHTML="")}function C(t){const e=t.custom_title||t.title,o=t.image||t.featured_image&&t.featured_image.url||"",n=t.price,r=t.compare_at_price_max;return`
    <li class="main-search-result-item tw-flex tw-items-center tw-gap-4">
      <div class="main-search-result-item__image tw-relative tw-max-w-16">
        <a href="${t.url}" class="tw-block tw-relative tw-overflow-hidden tw-bg-secondary-product-gradient">
          <img src="${o}" 
            class="tw-w-full tw-h-auto tw-object-cover" 
            alt="${e}"
            loading="lazy">
        </a>
      </div>
      <div class="main-search-result-item__content">
        <h4 class="main-search-result-item__title text-title3 tw-text-primary-velvet-black tw-uppercase">
          <a href="${t.url}">${e}</a>
        </h4>
        <div class="main-search-result-item__meta tw-flex tw-items-center tw-gap-2 tw-mt-1">
          <div class="main-search-result-item__price tw-flex tw-items-center tw-gap-2 tw-mt-2">
            <span class="text-title3">${n}</span>
            ${r&&parseFloat(r)>parseFloat(n)?`<span class="text-title3 tw-line-through tw-text-neutral-6">${r}</span>`:""}
          </div>
          ${t.product_type?`<span class="text-caption tw-text-neutral-6 tw-capitalize tw-text-title3">${t.product_type}</span>`:""}
        </div>
      </div>
    </li>
  `}function E(t,e){if(t)if(e.length>0){const n=e.slice(0,b.maxProductResults).map(C).join("");t.innerHTML=`
      <ul class="main-search-results-list" role="listbox">
        ${n}
      </ul>
    `}else t.innerHTML=""}function x(t){t&&(t.innerHTML=`
    <div class="main-search-loading__spinner tw-w-6 tw-h-6 tw-border-2 tw-border-neutral-10 tw-border-t-primary-velvet-black tw-rounded-full tw-animate-spin tw-mx-auto tw-mb-2"></div>
  `)}function L(t){t&&(t.innerHTML=`
    <div class="main-search-error tw-p-4 tw-text-center">
      <p class="main-search-error__text tw-text-neutral-6 tw-text-title2">Unable to search right now</p>
    </div>
  `)}function A(t){const e=t.querySelector(d.input),o=t.querySelector(d.clearBtn),n=t.querySelector(d.resultsCount),r=t.querySelector(d.results),a=t.querySelector(d.form);let s=null;function l(){_(t),r&&(r.innerHTML="")}function u(){e&&(e.value="",e.focus()),l(),s&&(s.abort(),s=null)}async function c(){const i=e?.value.trim()||"";if(l(),!!i){s&&s.abort(),s=new AbortController,n&&(n.textContent="Searching..."),r&&x(r);try{const m=(await y(i,"main-search-bar")).resources?.results?.products||[];r&&E(r,m)}catch{n&&(n.textContent="Search error"),r&&L(r)}finally{s=null}}}e&&(e.addEventListener("keyup",g.debounce(c,b.debounceDelay)),e.addEventListener("focus",()=>{e.value.trim()&&c()}),e.addEventListener("keydown",i=>{i.key==="Escape"&&(l(),e.blur())})),o&&o.addEventListener("click",u),a&&a.addEventListener("submit",i=>{i.preventDefault(),e?.value.trim()&&(window.location.href=`/search?q=${encodeURIComponent(e.value.trim())}`)})}w({name:"main-search-bar",onConnected(t){A(t)}});const p={tab:"[data-main-search-tab]",tabButton:"[data-main-search-tab-button]",tabContent:"[data-tab-content]"},h={activeTab:"main-search__tab--active",activeContent:"main-search__tab-content--active"},v={products:{btnSelector:"[data-load-more-products]",containerSelector:'[data-tab-content="products"] [data-search-results-grid]',view:"products-json",typeQuery:"product"},recipes:{btnSelector:"[data-load-more-recipes]",containerSelector:'[data-tab-content="recipes"] [data-search-results-grid]',view:"recipes-json",typeQuery:"article"},media:{btnSelector:"[data-load-more-media]",containerSelector:'[data-tab-content="media"] [data-search-results-grid]',view:"media-json",typeQuery:"article"},other:{btnSelector:"[data-load-more-other]",containerSelector:'[data-tab-content="other"] [data-search-results-grid]',view:"other-json",typeQuery:"page"}};function M(t){const e=t.querySelectorAll(p.tabButton),o=t.querySelectorAll(p.tab),n=t.querySelectorAll(p.tabContent);e.forEach(r=>{r.addEventListener("click",a=>{a.preventDefault();const s=r.dataset.mainSearchTabButton??"";if(s==="")return;o.forEach(c=>c.classList.remove(h.activeTab)),n.forEach(c=>c.classList.remove(h.activeContent));const l=t.querySelector(`[data-main-search-tab="${s}"]`),u=t.querySelector(`[data-tab-content="${s}"]`);l&&l.classList.add(h.activeTab),u&&u.classList.add(h.activeContent)})})}function q(){const e=new URLSearchParams(window.location.search).get("q")??"";return encodeURIComponent(e)}function S(t){const e=t.getAttribute("data-page");return e?Number(e):1}function P(t){const e=t.getAttribute("data-total-items");return e?Number(e):0}function R(t,e=12){const o=S(t),n=P(t);return o*e<n}function T(t,e){t.setAttribute("data-page",String(e))}async function $(t){const{btnSelector:e,containerSelector:o,view:n,typeQuery:r}=v[t],a=document.querySelector(e);if(!a)return;a.disabled=!0,a.textContent="Loading...";const l=S(a)+1,u=`/search?view=${n}&q=${q()}&page=${l}&type=${r}`;try{const c=await fetch(u,{credentials:"same-origin"});if(!c.ok)throw new Error(`Network response was not ok: ${c.status}`);const i=await c.text();if(!i||i.trim().length===0){a.textContent="No more items",a.disabled=!0;return}const f=document.querySelector(o);if(!f)return;const m=document.createElement("div");for(m.innerHTML=i.trim();m.firstElementChild;)f.appendChild(m.firstElementChild);T(a,l),a.disabled=!1,a.textContent="Load More",R(a)||(a.textContent="No more items",a.disabled=!0)}catch(c){console.error("Load more error for",t,c),a.textContent="Error. Retry?",a.disabled=!1}}function k(){["products","recipes","media","other"].forEach(t=>{const{btnSelector:e}=v[t],o=document.querySelector(e);o&&o.addEventListener("click",()=>$(t))})}function I(t){M(t),k()}w({name:"main-search-page",onConnected(t){I(t)}});

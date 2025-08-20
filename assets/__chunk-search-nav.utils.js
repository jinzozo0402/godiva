const g={OPEN:"search-nav:open",CLOSE:"search-nav:close"},p={debounceDelay:300},y={input:"[data-search-nav-input]",closeBtn:"[data-search-nav-close]",form:"[data-search-nav-form]",suggestions:"[data-search-nav-suggestions]",products:"[data-search-nav-products]",loading:"[data-search-nav-loading]",empty:"[data-search-nav-empty]",allResults:"[data-search-nav-all-results]",recentlyViewed:"[data-search-nav-recently-viewed]",recentlyViewedTitle:"[data-search-nav-recently-viewed-title]",recentlyViewedItems:"[data-search-nav-recently-viewed-items]",resetButton:"[data-search-nav-reset]"},u={isOpen:"is-open",isClosed:"is-closed",keyboardFocus:"keyboard-focus",expanded:"search-nav--expanded"};function f(e,t="search-nav"){let a;return t==="main-search-bar"?(a=new URLSearchParams({q:e,"resources[type]":"product,article,page","resources[options][unavailable_products]":"hide","resources[options][fields]":"title,body"}),`${window.Shopify?.routes?.root||""}search/suggest.json?${a.toString()}`):(a=new URLSearchParams({q:e,"resources[type]":"product,query","resources[options][unavailable_products]":"hide","resources[options][fields]":"title,product_type,variants.title","resources[limit_scope]":"each"}),`${window.Shopify?.routes?.root||""}search/suggest.json?${a.toString()}`)}async function _(e,t="search-nav"){try{const a=f(e,t),s=new AbortController,i=setTimeout(()=>s.abort(),5e3),r=await fetch(a,{signal:s.signal});if(clearTimeout(i),!r.ok)throw new Error(`Search request failed: ${r.status}`);return await r.json()}catch{return{resources:{results:{}}}}}function h(){try{const e=localStorage.getItem("recently-viewed-products");return e?JSON.parse(e):[]}catch{return[]}}function b(e){try{const t=h(),a={id:e.id,title:e.custom_title||e.title,url:e.url,image:e.image||e.featured_image?.url||"",price:e.price,compare_at_price_max:e.compare_at_price_max},s=t.filter(r=>r.id!==e.id),i=[a,...s].slice(0,8);localStorage.setItem("recently-viewed-products",JSON.stringify(i))}catch{}}function x(){try{localStorage.removeItem("recently-viewed-products")}catch{}}function S(e,t){e&&(e.innerHTML=t.length?t.map(a=>`
        <li role="listitem" class="search-nav__suggestion-item">
          <a href="${a.url}" 
             class="search-nav__suggestion-link text-subtitle2 tw-text-neutral-4"
             aria-label="Search for ${a.text}">
            ${a.styled_text||a.text}
          </a>
        </li>
      `).join(""):'<li class="search-nav__suggestion-empty text-subtitle2 tw-text-neutral-4 tw-p-3" role="listitem">No suggestions available</li>')}function d(e,t){const{enableHover:a=!1,containerClass:s="search-nav__product-item tw-flex tw-items-center tw-gap-4"}=t||{},i="custom_title"in e&&e.custom_title||e.title,r=e.url,l=e.price,c=("compare_at_price_max"in e,e.compare_at_price_max);let o,n=null;"featured_image"in e?(o=e.image||e.featured_image&&e.featured_image.url||"",n=a&&e.images&&e.images[1]?e.images[1]:null):o=e.image??"";const w=`
    <div class="${a?"tw-group tw-relative":"tw-relative"} tw-max-w-16">
      <a href="${r}" class="tw-block tw-relative tw-overflow-hidden tw-bg-secondary-product-gradient${a?" tw-rounded-md":""}">
        <img src="${o}" 
             class="tw-w-full tw-h-auto tw-object-cover${a&&n?" tw-transition-opacity tw-duration-300 group-hover:tw-opacity-0":""}" 
             width="60" height="60" 
             alt="${i}"
             loading="lazy">
        ${n?`
          <img src="${n}" 
               class="tw-w-full tw-h-auto tw-absolute tw-top-0 tw-left-0 tw-opacity-0 group-hover:tw-opacity-100 tw-transition-opacity tw-duration-300" 
               width="60" height="60" 
               alt="${i}"
               loading="lazy">
        `:""}
      </a>
    </div>
  `,m=`
    <div class="tw-flex tw-items-center tw-gap-2">
      <span class="text-title3">${l}</span>
      ${c&&c>l?`<span class="text-title3 tw-line-through tw-text-neutral-6">${c}</span>`:""}
    </div>
  `;return`
    <li class="${s}" role="listitem">
      ${w}
      <div class="tw-flex tw-flex-col tw-justify-center">
        <div class="relative">
          <h3 class="text-title3 tw-text-primary-velvet-black tw-uppercase">
            <a href="${r}">${i}</a>
          </h3>
        </div>
        <div class="relative tw-mt-2 tw-flex tw-flex-col">
          <div class="tw-w-full tw-flex tw-justify-between tw-items-end tw-gap-3">
            ${m}
          </div>
        </div>
      </div>
    </li>
  `}function $(e,t){if(e)if(t.length>0){const a=t.map(s=>d(s,{enableHover:!1,containerClass:"search-nav__product-item tw-flex tw-items-center tw-gap-4"})).join("");e.innerHTML=`<ul class="search-nav__recently-viewed-list tw-space-y-2">${a}</ul>`}else e.innerHTML='<div class="search-nav__recently-viewed-empty text-subtitle2 tw-text-neutral-6 tw-p-3">No recently viewed products</div>'}function L(e,t){if(e)if(t.length>0){const a=t.map(s=>d(s,{enableHover:!0,containerClass:"search-nav__product-item tw-flex tw-items-center tw-gap-4"})).join("");e.innerHTML=`<ul class="search-nav__products-list tw-space-y-2">${a}</ul>`}else e.innerHTML='<div class="search-nav__product-empty text-title3 tw-text-primary-velvet-black tw-p-3" role="listitem">No products found</div>'}function E(e,t,a){e&&e.classList.toggle("tw-hidden",!a),t&&t.classList.toggle("tw-hidden",a)}function H(e,t){e&&e.classList.toggle("tw-hidden",!t)}function T(e,t){e&&e.classList.toggle("tw-hidden",!t)}function A(e,t){e&&e.classList.toggle("tw-hidden",!t)}function V(e,t){const a=s=>{e.contains(s.target)||t()};return document.addEventListener("mousedown",a),()=>{document.removeEventListener("mousedown",a)}}function v(e){return Array.from(e.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), .search-nav__product-item, .search-nav__suggestion-item')).filter(t=>t instanceof HTMLElement)}function k(e,t){const a=v(e);if(a.length===0)return;const s=a[0],i=a[a.length-1];t.shiftKey?document.activeElement===s&&i&&(t.preventDefault(),i.focus()):document.activeElement===i&&s&&(t.preventDefault(),s.focus())}function C(e){e.classList.add(u.keyboardFocus)}function N(e){e.querySelectorAll(`.${u.keyboardFocus}`).forEach(t=>{t.classList.remove(u.keyboardFocus)})}export{y as S,p as a,u as b,N as c,g as d,E as e,H as f,T as g,V as h,v as i,C as j,_ as k,L as l,b as m,x as n,h as o,$ as p,S as r,A as s,k as t};

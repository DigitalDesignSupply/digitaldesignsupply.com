'use strict';

const hub={
 path:'/resources', heading:'Design Resources',
 title:'Scenic Design Resources | Digital Design Supply',
 description:'Learn to choose SketchUp furniture, draw a stage ground plan and check sightlines with worked examples for scenic designers and theatre students.'
};
const articles=[
 {
  path:'/resources/sketchup-furniture-for-scenic-design',
  heading:'Best SketchUp Furniture Models for Scenic Designers',
  description:'Compare a sofa, a bookcase and a dining chair in SketchUp. Check dimensions, sightlines and file formats before you commit to a stage layout.',
  topic:'SketchUp', image:'/promo/reading-room-render.webp',
  alt:'A tufted armchair in a rendered reading room with a bookcase and lamp',
  summary:'Find out which dimensions matter when a sofa, a bookcase or a dining chair shares the stage with an actor.',
  intro:'A SketchUp furniture model is a full-size digital stand-in for the piece you plan to put onstage. The best choice depends on what the actor has to do with it. Start with a line from the script and turn it into a test you can run in the model.',
  caption:'A rendering can settle questions about color and texture. Switch to an audience view to see what the furniture hides.',
  body:`
<h2>For a seated scene, start with the arms of the sofa</h2>
<p>Imagine a scene where two people sit as far apart as possible and a third squeezes between them. The <a href="/products/chestnut-chesterfield-sofa">Chestnut Chesterfield Sofa</a> measures 84½ inches across. Divide that by three and you get a generous 28⅙ inches per actor. There’s a catch. That measurement includes both rolled arms.</p>
<p>Open the model and measure between the inside faces of the arms at cushion height. Make three simple seated figures, place them on the cushions and look from both ends of the audience. If the scene depends on a handoff, check whether the downstage arm obscures it. Ask props for the usable seat width of the actual rental before locking the design.</p>
<h2>For a surprise entrance, choose a tall piece first</h2>
<p>The <a href="/products/staggered-grid-bookcase">Staggered Grid Bookcase</a> is only 11.8 inches deep, but it stands 69.7 inches high. It takes up little space in plan and can still obscure a doorway. Its open shelves might also reveal someone waiting behind it.</p>
<p>Save a view from an extreme seat on each side of the house using the venue’s seating section for eye heights. Put a figure at the entrance. Compare the empty shelves with a second version filled with simple blocks representing books. If you want the audience to see a face through one opening, check the opposite side of the house before moving on.</p>
<h2>For a dinner scene, model the chair twice</h2>
<p>Use a component such as the <a href="/products/diamond-back-eucalyptus-outdoor-armchair">Diamond-Back Eucalyptus Outdoor Armchair</a> for a terrace scene. Make one copy tucked in and another pulled back to the position an actor needs to stand. Put the two instances on separate tags. Save one scene for each position, including tag visibility.</p>
<p>Now look at the actor crossing behind dinner. Can they carry a tray past the pulled-out chair? If the arms collide with the table apron, measure the height underneath the table before assuming the tucked position is possible.</p>
<h2>Check the file before adding it to the set</h2>
<ol><li>Look for SKP in the listing if you need a native SketchUp file. Check the listed version against the one you use.</li>
<li>Open a separate working file. Measure a known overall dimension with Tape Measure. A 12-fold mismatch suggests a feet and inches mix-up. Check the units before rescaling anything.</li>
<li>Keep the original component intact. For repeated pieces, use a simple working copy while blocking and restore the detailed version for close views.</li>
<li>Check the same outside dimension in the plan drawing. If you also need a physical model, confirm that the pack includes a print format before buying.</li></ol>
<p>For a quick studio exercise, give two designers the same room and different entrances. Compare which piece each designer moves first, then mark the new positions on the ground plan.</p>`
 },
 {
  path:'/resources/how-to-draw-a-scenic-design-ground-plan',
  heading:'How to Draw a Scenic Design Ground Plan',
  description:'Draw a stage ground plan from a venue drawing, place furniture from two reference lines and test a quarter-inch print with a worked sofa example.',
  topic:'Drafting', image:'/promo/reading-room-cad.webp',
  alt:'Dimensioned CAD sheet showing a Chesterfield armchair in plan and elevation',
  summary:'Place a sofa from two reference lines, check an actor’s cross and verify the scale of a printed plan.',
  intro:'A scenic design ground plan is a scaled overhead drawing of the stage, scenery and furniture. It gives the director and crew a shared answer to a practical question. Where does each piece go, and what happens when someone moves it?',
  caption:'Use the plan view for the footprint. The front elevation on the same sheet helps you check the height.',
  body:`
<h2>1. Establish the stage before drawing the set</h2>
<p>Ask the venue for its current ground plan and section. Confirm the drawing date, units, centerline and the reference line the crew uses for depth. In this example the plaster line runs across the stage at the proscenium. On a thrust or in a studio, agree on a fixed baseline with the technical director.</p>
<p>Keep the venue on a locked layer. Check a known dimension such as the proscenium opening, then label the audience side of the sheet. With the audience at the bottom of a conventional plan, stage right sits on the left of the page.</p>
<h2>2. Place a piece from two fixed lines</h2>
<p>Draw full size in CAD. For hand drafting at ¼ inch to the foot, a 24-foot opening takes up 6 inches on paper. Keep the venue, scenery and furniture at the same scale.</p>
<p>Take an <a href="/products/chestnut-chesterfield-sofa">84½-inch-wide sofa</a> that is 32 inches deep. Center it on the stage centerline, with its front edge 6 feet upstage of the plaster line. The two ends land 42¼ inches either side of center. Its back edge lands 8 feet 8 inches upstage.</p>
<figure class="dr-plan"><svg viewBox="0 0 360 244" role="img" aria-label="Sofa centered on the dashed centerline. Front edge six feet upstage of the plaster line. Back edge eight feet eight inches upstage.">
<g fill="#153b35" font-size="12" text-anchor="middle"><text x="180" y="17">Upstage</text>
<rect x="116.625" y="44" width="126.75" height="48" rx="5" fill="#d8ed79" stroke="#153b35"/>
<path d="M127 92V54H233V92 M180 54V92" fill="none" stroke="#153b35"/>
<path d="M180 24V198" stroke="#153b35" stroke-dasharray="5 4"/>
<path d="M16 200H344 M109 44H48V200M41 200H55 M250 92H310V200M303 200H317" stroke="#153b35" fill="none"/>
<text x="180" y="38">84½″</text><text x="77" y="129">8′ 8″</text><text x="289" y="151">6′ 0″</text><text x="198" y="133">CL</text><text x="109" y="192">Plaster line</text><text x="180" y="228">Audience</text></g></svg><figcaption>Use the same reference edge for every revision. CL marks the stage centerline.</figcaption></figure>
<h2>3. Draw the action on a separate layer</h2>
<p>Mark the door swing, the path of the actor entering and the position of the sofa after the scene change. A dashed outline makes a second position easy to distinguish. If both positions are hard to read together, issue separate scene plans with the same reference lines.</p>
<p>Suppose a wall sits 11 feet upstage of the plaster line. The space behind the sofa is now 2 feet 4 inches. Tape that gap on the rehearsal floor and try the cross with the actual costume or prop. Moving the sofa downstage by 12 inches gives you 3 feet 4 inches behind it, but also takes a foot away from the playing area in front.</p>
<h2>4. Check what the plan leaves out</h2>
<p>A plan shows the space between pieces. Use the section or a 3D audience view to check whether spectators can see a seated actor over a table. Review traffic paths and required clearances with the venue before issuing the drawing.</p>
<h2>5. Give the crew a print they can verify</h2>
<p>Include the production, venue, scene, drawing number, revision date, scale and a graphic scale bar. At ¼ inch to the foot, an 8-foot bar should measure exactly 2 inches. Export a PDF at the intended sheet size and print at actual size. If the bar comes out short, check the print settings before changing the drawing.</p>
<p>For a final check, hand the plan to someone else and ask them to tape out the sofa without instructions. If they ask which edge to measure to, add that dimension while the drawing is still open.</p>`
 }
];
for(const article of articles)article.title=article.heading;
const css=`
.dr-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin:22px 0}
.dr-grid a{display:block;overflow:hidden;border:1px solid var(--line);border-radius:14px;background:white;color:#153b35;text-decoration:none}
.dr-grid a:is(:hover,:focus-visible) strong{text-decoration:underline}
.dr-grid img{width:100%;aspect-ratio:16/9;object-fit:contain;background:#f3f4ee;display:block}
.dr-grid span{display:block;padding:20px;font-size:15px;line-height:1.5}
.dr-grid small,.dr-guide small{font:700 12px system-ui;letter-spacing:.1em;text-transform:uppercase}
.dr-grid strong{display:block;font-size:clamp(20px,2vw,25px);letter-spacing:-.03em;line-height:1.16;margin:8px 0}
.dr-home{padding-block:32px}
.dr-home h2 a{color:inherit;text-underline-offset:5px}
.dr-guide{max-width:680px;margin:auto;font-size:17px;line-height:1.7}
.dr-guide h2{line-height:1.2;margin-top:1.6em}
.dr-guide figure{margin:1.5em 0}
.dr-guide img,.dr-plan svg{display:block;width:100%;max-height:420px;object-fit:contain;border-radius:12px;background:white}
.dr-guide figcaption{font-size:14px;margin-top:8px}
.dr-guide li{margin-bottom:.7em}
.dr-next{border-top:1px solid var(--line);padding-block:24px}
@media(max-width:620px){.dr-grid{grid-template-columns:1fr}.dr-guide{font-size:16px}}
`;
const cards=items=>'<div class="dr-grid">'+items.map(a=>`<a href="${a.path}"><img loading="lazy" src="${a.image}" alt="${a.alt}"><span><small>${a.topic}</small><strong>${a.heading}</strong>${a.summary}</span></a>`).join('')+'</div>';
function home(){
 return `<section class="shell dr-home" aria-labelledby="dr-title"><h2 id="dr-title"><a href="/resources">Design Resources</a></h2>${cards(articles.slice(0,2))}</section>`;
}
const productCss=`
html{scrollbar-gutter:stable}
html:has(.dr-product[open]){overflow:hidden}
.dr-product{width:min(610px,86vw);max-width:none;max-height:min(62vh,460px);max-height:min(62dvh,460px);padding:0;border:0;border-radius:14px;color:var(--ink);background:white;box-shadow:0 12px 48px #0b211e36;overflow:hidden}
.dr-product[open]{display:flex;flex-direction:column}
.dr-product::backdrop{background:rgb(9 28 25 / 34%)}
.dr-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 14px;border-bottom:1px solid var(--line)}
.dr-bar h2{margin:0;line-height:1.15;font-size:20px;overflow-wrap:anywhere}
.dr-bar button{display:flex;align-items:center;gap:6px;min-height:44px;padding:0 12px;border:0;border-radius:9px;background:#e9ede5;color:var(--teal);cursor:pointer;font:650 14px system-ui}
.dr-bar button:hover{background:var(--teal);color:white}
.dr-bar button span{font:23px/1 system-ui}
.dr-body{overflow:auto;overscroll-behavior:contain;padding:14px}
.dr-body .seo-detail:focus-visible{outline:2px solid #739b37;outline-offset:5px}
.dr-body .seo-detail{gap:16px}
.dr-body .file-specs>p:first-child{margin:0 0 10px}
.dr-body .file-specs{min-width:0;display:flex;flex-direction:column}
.dr-body .file-specs dl>div{grid-template-columns:5.2em minmax(0,1fr)}
.dr-body .file-specs .spec-facts{order:-1;margin-bottom:10px;padding:6px 9px}
.dr-body .dr-buy img{display:block;border:1px solid var(--line);background:white}
.dr-buy svg{width:1em;height:1em;vertical-align:-.12em}
.dr-body .dr-buy .price{display:flex;align-items:center;gap:10px;margin:4px 0;font-size:20px}
.dr-buy small{font:500 13px system-ui;color:var(--muted)}
.dr-body .dr-buy .btn{display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:8px;font-size:14px;line-height:1.25}
.dr-buy .dds-full-set{margin-top:7px}
.dr-buy .dr-full{display:block;text-align:center;margin-top:8px;font-size:13px;text-underline-offset:3px}
@media(min-width:640px){
 .dr-body .seo-detail{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)}
}
@media(min-width:640px) and (min-height:680px){
 .dr-buy{position:sticky;top:0}
 .dr-body .dr-buy img{max-height:min(202px,calc(62dvh - 258px))}
}
@media(max-width:639px){
 .dr-product{width:min(86vw,390px)}
 .dr-bar{padding:7px 11px}
 .dr-bar h2{font-size:17px}
 .dr-bar button{padding:0 8px;gap:4px}
 .dr-body{padding:12px}
 .dr-body .dr-buy img{max-height:min(26dvh,200px)}
}
`;

// Sent with the article. Keep the original href for new tabs and browsers without dialogs.
function enableProductPreviews(){
 const dialog=document.querySelector('.dr-product');
 if(!dialog?.showModal)return;
 const title=dialog.querySelector('h2'),content=dialog.querySelector('.dr-body');
 let opener;
 for(const link of document.querySelectorAll('.dr-guide a[href]')){
  if(link.origin!==location.origin||!link.pathname.startsWith('/products/'))continue;
  const template=document.getElementById('dr-'+link.pathname.slice('/products/'.length));
  if(!template)continue;
  link.setAttribute('aria-haspopup','dialog');
  link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   opener=link;
   title.textContent=template.dataset.name;
   content.replaceChildren(template.content.cloneNode(true));
   // Following through to the store, licence or reference keeps the guide open.
   for(const action of content.querySelectorAll('a[href]')){
    action.target='_blank';
    action.relList.add('noopener');
   }
   dialog.showModal();
   content.scrollTop=0;
   event.preventDefault();
  });
 }
 dialog.querySelector('button').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{
  content.replaceChildren();
  opener?.focus({preventScroll:true});
  opener=null;
 });
}

function productPreviews(article,domain,getProduct){
 // Templates keep product images inert until opened and allow repeated references.
 const ids=new Set();
 for(const [,href] of article.matchAll(/<a\b[^>]*\shref=["']([^"']+)["']/gi)){
  if(!URL.canParse(href,domain))continue;
  const url=new URL(href,domain);
  const product=/^\/products\/([a-z0-9-]+)$/.exec(url.pathname);
  if(url.origin===domain&&product)ids.add(product[1]);
 }
 const externalIcon='<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 13 13 3 M4 3h9v9"/></svg>';
 const templates=[];
 for(const id of ids){
  const p=getProduct(id);
  if(!p)continue;
  templates.push(`<template id="dr-${id}" data-name="${p.name}">
   <div class="seo-detail" tabindex="0" role="region" aria-label="Product details">
    <div class="dr-buy">
     ${p.image?`<img src="${p.image}" alt="${p.alt}">`:''}
     <div class="price">${p.price} <small>Digital download</small></div>
     <a class="btn" href="${p.listing}">View listing &amp; add to bag ${externalIcon}</a>${p.sets}
     <a class="dr-full" href="/products/${id}">Open full product page ${externalIcon}</a>
    </div>
    ${p.specs}
   </div>
  </template>`);
 }
 if(!templates.length)return '';
 return `${templates.join('')}
 <dialog class="dr-product" closedby="any" aria-labelledby="dr-product-title">
  <div class="dr-bar"><h2 id="dr-product-title"></h2><button type="button" autofocus>Close <span aria-hidden="true">×</span></button></div>
  <div class="dr-body"></div>
 </dialog>
 <script>(${enableProductPreviews.toString()})();</script>`;
}
function render(page,domain,seoPage,getProduct){
 const url=domain+page.path;
 if(page===hub)return seoPage(page.title,page.description,page.path,
  `<h1>Design Resources</h1><p>Design Resources is a collection of practical guides for scenic designers and theatre students. Follow a piece of furniture from the first stage layout to a drawing the crew can use.</p>${cards(articles)}`,
  {'@context':'https://schema.org','@type':'CollectionPage',url,name:page.heading,hasPart:articles.map(a=>({'@type':'Article',url:domain+a.path,headline:a.heading}))},articles[0].image,css);
 const next=articles[(articles.indexOf(page)+1)%articles.length];
 const previews=productPreviews(page.body,domain,getProduct);
 const body=`<article class="dr-guide"><small><a href="/resources">Design Resources</a> / ${page.topic}</small>
 <h1>${page.heading}</h1><p>${page.intro}</p>
 <figure><img src="${page.image}" alt="${page.alt}"><figcaption>${page.caption}</figcaption></figure>
 ${page.body}<div class="dr-next"><small>Read next</small><br><a href="${next.path}">${next.heading}</a></div></article>`+previews;
 return seoPage(page.title,page.description,page.path,body,{'@context':'https://schema.org','@type':'Article',headline:page.heading,description:page.description,mainEntityOfPage:url,image:domain+page.image,author:{'@type':'Organization',name:'Digital Design Supply',url:domain}},page.image,previews?css+productCss:css);
}
module.exports={pages:[hub,...articles],home,render,css};

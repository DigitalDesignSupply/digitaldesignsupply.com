'use strict';

// This repo is public. Add only verified buyers' words and credits after
// permission to publish. Keep correspondence and order details private.
// Fields: quote, name, role, project, url (public portfolio or profile).
const approvedStories = [];

const invitation = 'Once you’ve used the files, would you send us one sentence about what you made and how it went? Email requests@digitaldesignsupply.com with your name, role, project and a link to your site or profile. Please say whether we can share your words, credit and link on the Digital Design Supply homepage.';

function renderStories(escape, stories = approvedStories) {
  const names = new Set();
  const cards = [];
  for (const story of stories) {
    if (!['quote','name','role','project','url'].every(key =>
      typeof story?.[key] === 'string' && story[key].trim())) continue;
    let url;
    try { url = new URL(story.url); } catch { continue; }
    if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password) continue;
    const key = story.name.trim().toLowerCase();
    if (names.has(key)) continue;
    names.add(key);
    cards.push(`<figure>
      <blockquote>“${escape(story.quote)}”</blockquote>
      <figcaption><a href="${escape(url.href)}">${escape(story.name)}</a>, ${escape(story.role)}<br>${escape(story.project)}</figcaption>
    </figure>`);
    if (cards.length === 3) break;
  }
  if (cards.length < 3) return '';
  return `<section class="section" id="customer-stories" aria-labelledby="stories-title">
    <div class="shell"><div class="section-head"><h2 id="stories-title">Customer projects</h2></div>
    <div class="story-row">${cards.join('')}</div></div>
  </section>`;
}

const css = `.story-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
.story-row figure{margin:0;border-top:1px solid var(--line);padding-top:20px;overflow-wrap:anywhere}
.story-row blockquote{margin:0 0 16px;font-size:1.2rem;line-height:1.45}
.story-row figcaption{font-size:.95rem;line-height:1.55}
.story-row a{color:inherit;text-decoration:underline;text-underline-offset:3px}
@media(max-width:760px){.story-row{grid-template-columns:1fr}}`;

module.exports = { invitation, renderStories, css };

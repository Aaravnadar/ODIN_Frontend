---
layout: projects/odin/site
permalink: /details/
---

<!-- markdownlint-capture -->
<!-- markdownlint-disable -->
<header class="ocs__stack odin__page-head">
  <h1 data-odin-text="page.title"></h1>
  <p class="ocs__lead" data-odin-text="page.description"></p>
  <p><a href="#odin-notice" data-odin-text="site.notice_short"></a></p>
</header>
<div class="ocs__stack odin__prose" data-odin-each="sections.guide.items">
  <template>
    <section class="odin__section">
      <h2 data-odin-text="item.title"></h2>
      <div class="ocs__stack" data-odin-paragraphs="item.text"></div>
    </section>
  </template>
</div>
<nav class="odin__section ocs__grid ocs__grid--standard cols-2" aria-label="{{ site.data.projects.odin.ui.menu | escape }}">
  <div class="ocs__grid-cell" data-odin-if="pages.product">
    <a data-odin-route="pages.product.name" data-odin-text="pages.product.menu"></a>
  </div>
  <div class="ocs__grid-cell" data-odin-if="pages.marketing">
    <a data-odin-route="pages.marketing.name" data-odin-text="pages.marketing.menu"></a>
  </div>
</nav>
<aside class="ocs__callout odin__notice" id="odin-notice">
  <h2 data-odin-if="site.notice_title" data-odin-text="site.notice_title"></h2>
  <p data-odin-text="site.notice"></p>
</aside>
<!-- markdownlint-restore -->

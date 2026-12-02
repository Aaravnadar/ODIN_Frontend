---
layout: projects/odin/site
permalink: /
---

<!-- markdownlint-capture -->
<!-- markdownlint-disable -->
<div class="ocs__stack odin__hub-head">
  <h1 data-odin-text="sections.start.title"></h1>
  <p class="ocs__lead" data-odin-text="sections.start.text"></p>
</div>
<nav aria-labelledby="odin-hubs-title">
  <h2 class="odin__visually-hidden" id="odin-hubs-title" data-odin-text="sections.start.title"></h2>
  <ul class="ocs__hub-grid" data-odin-each="hubs">
    <template>
      <li>
        <a class="ocs__hub-card" data-odin-route="item.name">
          <span class="ocs__hub-card-title" data-odin-text="item.menu"></span>
          <span class="ocs__text" data-odin-if="item.description" data-odin-text="item.description"></span>
        </a>
      </li>
    </template>
  </ul>
</nav>
<section class="ocs__card odin__feature" aria-labelledby="odin-featured" data-odin-if="pages.eye_test">
  <div class="ocs__stack">
    <p class="ocs__badge" data-odin-if="sections.featured.kicker" data-odin-text="sections.featured.kicker"></p>
    <h2 id="odin-featured" data-odin-text="sections.featured.title"></h2>
    <p data-odin-text="sections.featured.text"></p>
    <p><a href="#odin-notice" data-odin-text="site.notice_short"></a></p>
  </div>
  <p><a class="ocs__btn large accent fill" data-odin-if="sections.featured.action" data-odin-route="pages.eye_test.name" data-odin-text="sections.featured.action"></a></p>
</section>
<!-- markdownlint-restore -->

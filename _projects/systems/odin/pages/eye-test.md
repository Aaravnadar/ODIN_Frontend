---
layout: projects/odin/site
permalink: /eye-test/
odin_app: eye-test
---

<!-- markdownlint-capture -->
<!-- markdownlint-disable -->
<div class="ocs__stack odin__page-head">
  <h1 data-odin-text="page.title"></h1>
  <p class="ocs__lead" data-odin-text="sections.intro.text"></p>
</div>
<div class="ocs__callout odin__warning" role="note" data-odin-if="sections.warning">
  <h2 data-odin-text="sections.warning.title"></h2>
  <p data-odin-text="sections.warning.text"></p>
</div>
<div class="odin__app" data-odin-app></div>
<section class="odin__section" aria-labelledby="odin-tasks" data-odin-if="sections.tasks">
  <h2 id="odin-tasks" data-odin-text="sections.tasks.title"></h2>
  <ol class="odin__steps" data-odin-each="sections.tasks.items">
    <template>
      <li>
        <h3 data-odin-text="item.title"></h3>
        <p data-odin-text="item.text"></p>
      </li>
    </template>
  </ol>
  <p class="ocs__links" data-odin-if="pages.how_it_works.menu"><a class="ocs__btn" data-odin-route="pages.how_it_works.name" data-odin-text="pages.how_it_works.menu"></a></p>
</section>
<!-- markdownlint-restore -->

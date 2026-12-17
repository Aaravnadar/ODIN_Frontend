---
layout: projects/odin/site
permalink: /demo/
odin_app: eye-test
---

<!-- markdownlint-capture -->
<!-- markdownlint-disable -->
<section class="odin__section odin__demo" id="odin-demo" aria-labelledby="odin-demo-title">
  <div class="ocs__split odin__workbench">
    <div class="ocs__stack">
      <h1 id="odin-demo-title" data-odin-text="page.title"></h1>
      <p class="ocs__lead" data-odin-text="sections.intro.text"></p>
      <p><a href="#odin-notice" data-odin-text="site.notice_short"></a></p>
      <div class="ocs__callout odin__warning" role="note">
        <h2 data-odin-text="sections.warning.title"></h2>
        <p data-odin-text="sections.warning.text"></p>
      </div>
      <h2 data-odin-text="sections.tasks.title"></h2>
      <ol class="odin__steps" data-odin-each="sections.tasks.items">
        <template>
          <li>
            <h3 data-odin-text="item.title"></h3>
            <p data-odin-text="item.text"></p>
          </li>
        </template>
      </ol>
    </div>
    <div class="odin__app" data-odin-app></div>
  </div>
</section>
<aside class="ocs__callout odin__notice" id="odin-notice">
  <h2 data-odin-if="site.notice_title" data-odin-text="site.notice_title"></h2>
  <p data-odin-text="site.notice"></p>
</aside>
<!-- markdownlint-restore -->

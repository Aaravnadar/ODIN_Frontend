---
layout: projects/odin/site
permalink: /about/
---

<!-- markdownlint-capture -->
<!-- markdownlint-disable -->
<div class="ocs__stack odin__page-head">
  <h1 data-odin-text="page.title"></h1>
  <p class="ocs__lead" data-odin-if="page.description" data-odin-text="page.description"></p>
</div>
<figure>
  <img class="ocs__image-frame odin__band" data-odin-src="sections.mission.image" data-odin-alt="sections.mission.image_alt">
</figure>
<div class="ocs__stack odin__prose" data-odin-paragraphs="sections.mission.text"></div>
<section class="odin__section" aria-labelledby="odin-project" data-odin-if="sections.project">
  <h2 id="odin-project" data-odin-text="sections.project.title"></h2>
  <div class="ocs__stack odin__prose" data-odin-paragraphs="sections.project.text"></div>
</section>
<section class="odin__section" aria-labelledby="odin-data" data-odin-if="sections.data">
  <h2 id="odin-data" data-odin-text="sections.data.title"></h2>
  <dl class="ocs__facts" data-odin-each="sections.data.items">
    <template>
      <div>
        <dt data-odin-text="item.title"></dt>
        <dd data-odin-text="item.text"></dd>
      </div>
    </template>
  </dl>
</section>
<!-- markdownlint-restore -->

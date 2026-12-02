---
layout: projects/odin/site
permalink: /how-it-works/
---

<!-- markdownlint-capture -->
<!-- markdownlint-disable -->
<div class="ocs__stack odin__page-head">
  <h1 data-odin-text="page.title"></h1>
</div>
<div class="ocs__split">
  <div class="ocs__stack">
    <p class="ocs__lead" data-odin-text="sections.how_it_works.text"></p>
    <p><a href="#odin-notice" data-odin-text="site.notice_short"></a></p>
  </div>
  <figure>
    <img class="ocs__image-frame" data-odin-src="sections.how_it_works.image" data-odin-alt="sections.how_it_works.image_alt">
  </figure>
</div>
<section class="odin__section" aria-labelledby="odin-figures" data-odin-if="sections.statistics">
  <h2 id="odin-figures" data-odin-text="sections.statistics.title"></h2>
  <dl class="ocs__facts odin__figures" data-odin-each="sections.statistics.items">
    <template>
      <div>
        <dt data-odin-text="item.title"></dt>
        <dd data-odin-text="item.text"></dd>
      </div>
    </template>
  </dl>
  <p class="odin__aside" data-odin-if="sections.statistics.text" data-odin-text="sections.statistics.text"></p>
</section>
<section class="odin__section" aria-labelledby="odin-measures" data-odin-if="sections.measures">
  <h2 id="odin-measures" data-odin-text="sections.measures.title"></h2>
  <p class="odin__prose" data-odin-if="sections.measures.text" data-odin-text="sections.measures.text"></p>
  <ul class="ocs__entity-list" data-odin-each="sections.measures.items">
    <template>
      <li>
        <h3 data-odin-text="item.title"></h3>
        <p data-odin-text="item.text"></p>
      </li>
    </template>
  </ul>
</section>
<section class="odin__section" aria-labelledby="odin-steps" data-odin-if="sections.steps">
  <h2 id="odin-steps" data-odin-text="sections.steps.title"></h2>
  <ol class="odin__steps" data-odin-each="sections.steps.items">
    <template>
      <li>
        <h3 data-odin-text="item.title"></h3>
        <p data-odin-text="item.text"></p>
      </li>
    </template>
  </ol>
</section>
<div class="odin__section">
  <div class="ocs__split">
    <figure>
      <img class="ocs__image-frame" data-odin-src="sections.features.image" data-odin-alt="sections.features.image_alt">
    </figure>
    <dl class="ocs__facts" data-odin-each="sections.features.items">
      <template>
        <div>
          <dt data-odin-text="item.title"></dt>
          <dd data-odin-text="item.text"></dd>
        </div>
      </template>
    </dl>
  </div>
</div>
<section class="odin__section" aria-labelledby="odin-closing" data-odin-if="sections.pitch">
  <h2 id="odin-closing" data-odin-text="sections.pitch.title"></h2>
  <div class="ocs__stack odin__prose" data-odin-paragraphs="sections.pitch.text"></div>
  <p class="ocs__links" data-odin-if="pages.eye_test.menu"><a class="ocs__btn" data-odin-route="pages.eye_test.name" data-odin-text="pages.eye_test.menu"></a></p>
</section>
<!-- markdownlint-restore -->

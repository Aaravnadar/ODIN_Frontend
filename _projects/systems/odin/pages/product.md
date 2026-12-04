---
layout: projects/odin/site
permalink: /product/
odin_app: eye-test
---

<!-- markdownlint-capture -->
<!-- markdownlint-disable -->
<div class="odin__cover odin__cover--product">
  <img class="odin__cover-photo" data-odin-src="sections.goal.image" data-odin-alt="sections.goal.image_alt">
<div class="ocs__split odin__opening-split odin__cover-words">
  <div class="ocs__stack">
    <p class="ocs__badge" data-odin-if="sections.opening.kicker" data-odin-text="sections.opening.kicker"></p>
    <h1 data-odin-text="sections.opening.title"></h1>
    <p class="ocs__lead" data-odin-text="sections.opening.text"></p>
    <p><a href="#odin-notice" data-odin-text="site.notice_short"></a></p>
    <p class="ocs__links"><a class="ocs__btn large accent fill" href="#odin-demo" data-odin-text="sections.demo.title"></a></p>
  </div>
  <figure>
    <img class="ocs__image-frame odin__eyes odin__loop-moving" data-odin-src="sections.opening.image" data-odin-alt="sections.opening.image_alt">
    <img class="ocs__image-frame odin__eyes odin__loop-still" data-odin-src="sections.still.image" data-odin-alt="sections.still.image_alt">
  </figure>
</div>
</div>
<section class="odin__section odin__statement" aria-labelledby="odin-goal">
  <h2 class="ocs__badge" id="odin-goal" data-odin-text="sections.goal.title"></h2>
  <div class="ocs__stack" data-odin-paragraphs="sections.goal.text"></div>
</section>
<section class="odin__section odin__band-section" aria-labelledby="odin-steps">
  <h2 id="odin-steps" data-odin-text="sections.steps.title"></h2>
  <ol class="odin__steps odin__steps--row" data-odin-each="sections.steps.items">
    <template>
      <li>
        <h3 data-odin-text="item.title"></h3>
        <p data-odin-text="item.text"></p>
      </li>
    </template>
  </ol>
</section>
<section class="odin__section odin__demo" id="odin-demo" aria-labelledby="odin-demo-title">
  <div class="ocs__split odin__demo-head">
  <div class="ocs__stack">
    <p class="ocs__badge" data-odin-if="sections.demo.kicker" data-odin-text="sections.demo.kicker"></p>
    <h2 id="odin-demo-title" data-odin-text="sections.demo.title"></h2>
    <p data-odin-text="sections.demo.text"></p>
  </div>
  <div class="ocs__callout odin__warning" role="note">
    <h3 data-odin-text="sections.warning.title"></h3>
    <p data-odin-text="sections.warning.text"></p>
  </div>
  </div>
  <div class="odin__app" data-odin-app></div>
  <h3 data-odin-text="sections.tasks.title"></h3>
  <ol class="odin__steps odin__steps--row" data-odin-each="sections.tasks.items">
    <template>
      <li>
        <h3 data-odin-text="item.title"></h3>
        <p data-odin-text="item.text"></p>
      </li>
    </template>
  </ol>
</section>
<section class="odin__section odin__band-section" aria-labelledby="odin-measures">
  <div class="ocs__split odin__split-lead odin__explorer" data-odin-explorer>
    <div class="ocs__stack ocs__stack--wide">
      <h2 id="odin-measures" data-odin-text="sections.measures.title"></h2>
      <p data-odin-text="sections.measures.text"></p>
      <div class="odin__eye-stage" aria-hidden="true"><span class="odin__eye odin__eye--big"><span class="odin__pupil" data-odin-pupil></span></span></div>
    </div>
    <ul class="odin__moves" data-odin-each="sections.measures.items">
      <template>
        <li>
          <button type="button" aria-pressed="false">
            <span class="odin__move-name" data-odin-text="item.title"></span>
            <span data-odin-text="item.text"></span>
          </button>
        </li>
      </template>
    </ul>
  </div>
</section>
<section class="odin__section" aria-labelledby="odin-features">
  <div class="ocs__split odin__split-center">
    <figure>
      <img class="ocs__image-frame" data-odin-src="sections.goal.image" data-odin-alt="sections.goal.image_alt">
    </figure>
    <div class="ocs__stack ocs__stack--wide">
      <h2 id="odin-features" data-odin-text="sections.features.title"></h2>
      <ul class="ocs__entity-list odin__pairs" data-odin-each="sections.features.items">
        <template>
          <li>
            <h3 data-odin-text="item.title"></h3>
            <p data-odin-text="item.text"></p>
          </li>
        </template>
      </ul>
    </div>
  </div>
</section>
<section class="odin__section odin__band-section odin__bold" aria-labelledby="odin-figures">
  <h2 id="odin-figures" data-odin-text="sections.statistics.title"></h2>
  <dl class="ocs__facts odin__figures" data-odin-each="sections.statistics.items">
    <template>
      <div>
        <dt data-odin-text="item.title"></dt>
        <dd data-odin-text="item.text"></dd>
      </div>
    </template>
  </dl>
  <p class="odin__aside" data-odin-text="sections.statistics.text"></p>
</section>
<section class="odin__section" aria-labelledby="odin-audience">
  <div class="ocs__split odin__split-lead">
    <h2 id="odin-audience" data-odin-text="sections.audience.title"></h2>
    <dl class="ocs__facts" data-odin-each="sections.audience.items">
      <template>
        <div>
          <dt data-odin-text="item.title"></dt>
          <dd data-odin-text="item.text"></dd>
        </div>
      </template>
    </dl>
  </div>
</section>
<section class="odin__section" aria-labelledby="odin-closing">
  <div class="ocs__split odin__split-lead">
    <h2 id="odin-closing" data-odin-text="sections.pitch.title"></h2>
    <div class="ocs__stack">
      <div class="ocs__stack" data-odin-paragraphs="sections.pitch.text"></div>
      <div class="ocs__links" data-odin-if="more">
        <div class="ocs__links" data-odin-each="more">
          <template>
            <a class="ocs__btn medium accent" data-odin-route="item.name" data-odin-text="item.title"></a>
          </template>
        </div>
      </div>
    </div>
  </div>
</section>
<aside class="ocs__callout odin__notice" id="odin-notice">
  <h2 data-odin-if="site.notice_title" data-odin-text="site.notice_title"></h2>
  <p data-odin-text="site.notice"></p>
</aside>
<!-- markdownlint-restore -->

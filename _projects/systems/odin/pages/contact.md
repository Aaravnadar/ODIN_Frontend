---
layout: projects/odin/site
permalink: /contact/
odin_app: contact
---

<!-- markdownlint-capture -->
<!-- markdownlint-disable -->
<div class="ocs__stack odin__page-head">
  <h1 data-odin-text="page.title"></h1>
  <p class="ocs__lead" data-odin-text="sections.intro.text"></p>
</div>
<div class="ocs__split odin__contact">
<div class="ocs__stack ocs__stack--wide">
<dl class="ocs__facts">
  <div>
    <dt data-odin-text="sections.phone.title"></dt>
    <dd><a data-odin-tel="site.phone" data-odin-text="site.phone"></a></dd>
  </div>
  <div>
    <dt data-odin-text="sections.email.title"></dt>
    <dd><a data-odin-mail="site.email" data-odin-text="site.email"></a></dd>
  </div>
  <div>
    <dt data-odin-text="sections.address.title"></dt>
    <dd data-odin-text="site.address"></dd>
  </div>
</dl>
<p class="ocs__links">
  <a class="ocs__btn small accent" data-odin-if="site.instagram" data-odin-href="site.instagram">{{ site.data.projects.odin.ui.instagram | escape }}</a>
  <a class="ocs__btn small accent" data-odin-if="site.linkedin" data-odin-href="site.linkedin">{{ site.data.projects.odin.ui.linkedin | escape }}</a>
</p>
<p class="odin__partner" data-odin-if="sections.evonexus.image_link">
  <a data-odin-href="sections.evonexus.image_link">
    <img class="odin__partner-logo" data-odin-src="sections.evonexus.image" data-odin-alt="sections.evonexus.image_alt">
  </a>
</p>
</div>
<div class="odin__app" data-odin-app></div>
</div>
<!-- markdownlint-restore -->

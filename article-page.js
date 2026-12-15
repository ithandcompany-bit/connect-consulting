/* Renders the selected article from articles.js into article.html. */
(() => {
  const list = window.CONNECT_ARTICLES || [];
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const article = list.find(item => item.slug === slug);
  const root = document.getElementById("article-root");


  const baseUrl = "https://ithandcompany-bit.github.io/connect-consulting/";
  const setMeta = (selector, content) => {
    const node = document.querySelector(selector);
    if (node) node.setAttribute("content", content);
  };
  const setCanonical = href => {
    let node = document.querySelector('link[rel="canonical"]');
    if (!node) {
      node = document.createElement("link");
      node.setAttribute("rel", "canonical");
      document.head.appendChild(node);
    }
    node.setAttribute("href", href);
  };
  const setArticleMetadata = article => {
    const articleUrl = baseUrl + "article.html?slug=" + encodeURIComponent(article.slug);
    const imageUrl = new URL(article.image, baseUrl).href;
    setMeta('meta[name="description"]', article.excerpt);
    setMeta('meta[name="robots"]', "index,follow,max-image-preview:large");
    setMeta('meta[property="og:type"]', "article");
    setMeta('meta[property="og:title"]', article.title);
    setMeta('meta[property="og:description"]', article.excerpt);
    setMeta('meta[property="og:url"]', articleUrl);
    setMeta('meta[property="og:image"]', imageUrl);
    setMeta('meta[property="og:image:alt"]', article.alt || article.title);
    setMeta('meta[name="twitter:title"]', article.title);
    setMeta('meta[name="twitter:description"]', article.excerpt);
    setMeta('meta[name="twitter:image"]', imageUrl);
    setMeta('meta[name="twitter:image:alt"]', article.alt || article.title);
    setCanonical(articleUrl);

    const dateMatch = String(article.date || "").match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
    const months = ["january","february","march","april","may","june","july","august","september","october","november","december"];
    let datePublished;
    if (dateMatch) {
      const month = months.indexOf(dateMatch[2].toLowerCase());
      if (month >= 0) datePublished = new Date(Date.UTC(Number(dateMatch[3]),month,Number(dateMatch[1]))).toISOString();
    }
    const articleBody = (article.sections || []).map(section =>
      [section.heading,...(section.paragraphs || []),...(section.bullets || [])].join("\n")
    ).join("\n\n");
    const graph = [
      {
        "@type":"Article",
        "mainEntityOfPage":{"@type":"WebPage","@id":articleUrl},
        "headline":article.title,
        "description":article.excerpt,
        "image":[imageUrl],
        "author":{"@type":"Organization","name":"CONNECT CONSULTING Company Ltd"},
        "publisher":{"@type":"Organization","name":"CONNECT CONSULTING Company Ltd","url":baseUrl},
        "articleSection":article.category,
        "inLanguage":"en",
        "articleBody":articleBody,
        ...(datePublished ? {"datePublished":datePublished} : {})
      },
      {
        "@type":"BreadcrumbList",
        "itemListElement":[
          {"@type":"ListItem","position":1,"name":"Home","item":baseUrl},
          {"@type":"ListItem","position":2,"name":"Articles","item":baseUrl+"insights.html"},
          {"@type":"ListItem","position":3,"name":article.title,"item":articleUrl}
        ]
      }
    ];
    let node = document.getElementById("article-structured-data");
    if (!node) {
      node = document.createElement("script");
      node.id = "article-structured-data";
      node.type = "application/ld+json";
      document.head.appendChild(node);
    }
    node.textContent = JSON.stringify({"@context":"https://schema.org","@graph":graph});
  };

  const esc = value => String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[char]));
  const link = item => "article.html?slug=" + encodeURIComponent(item.slug);

  if (!article) {
    document.title = "Article not found | CONNECT CONSULTING Company Ltd";
    setMeta('meta[name="robots"]', "noindex,follow");
    root.innerHTML = '<div class="wrap" style="padding:80px 0 95px"><div class="eyebrow">Articles from CONNECT CONSULTING</div><h1 style="margin:15px 0">We couldn’t find that article.</h1><p style="color:var(--muted);max-width:560px">The article may have moved or the link may be incomplete. Return to Articles to explore the available articles.</p><a class="button button-primary" href="insights.html" style="margin-top:15px">Back to Articles <span class="arrow">→</span></a></div>';
    return;
  }

  document.title = article.title + " | CONNECT CONSULTING Company Ltd";
  setArticleMetadata(article);
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute("content", article.excerpt);
  const categoryLink = "insights.html#" + article.key;
  const articleSections = article.sections.map(section => {
    const paragraphs = (section.paragraphs || []).map(text => "<p>" + esc(text) + "</p>").join("");
    const bullets = section.bullets && section.bullets.length
      ? "<ul>" + section.bullets.map(item => "<li>" + esc(item) + "</li>").join("") + "</ul>" : "";
    return "<section><h2>" + esc(section.heading) + "</h2>" + paragraphs + bullets + "</section>";
  }).join("");

  const sources = article.sources && article.sources.length
    ? '<details class="article-sources"><summary class="article-sources-toggle">Sources</summary><ul>' +
      article.sources.map(source => '<li><a href="' + esc(source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(source.label) + '</a>' +
        (source.note ? " — " + esc(source.note) : "") + "</li>").join("") +
      "</ul></details>"
    : "";

  const related = list.filter(item => item.slug !== article.slug && item.key === article.key).slice(0, 3);
  const relatedCards = related.map(item =>
    '<article class="related-card"><a href="' + link(item) + '">' +
      '<img src="' + item.image + '" alt="' + esc(item.alt) + '" loading="lazy">' +
      '<div class="related-card-copy"><small>' + esc(item.category) + " · " + esc(item.readTime) + "</small>" +
      "<h3>" + esc(item.title) + '</h3><span>Read article <span class="arrow" aria-hidden="true">→</span></span></div></a></article>'
  ).join("");

  root.innerHTML =
    '<div class="article-breadcrumbs"><div class="wrap"><a href="index.html">Home</a><span>/</span><a href="insights.html">Articles</a><span>/</span><a href="' + categoryLink + '">' + esc(article.category) + "</a></div></div>" +
    '<section class="article-hero"><div class="wrap article-hero-inner">' +
      '<span class="article-category">' + esc(article.category) + "</span>" +
      '<div class="article-meta"><span>' + esc(article.date) + '</span><i class="dot"></i><span>' + esc(article.readTime) + "</span></div>" +
      "<h1>" + esc(article.title) + "</h1><p class=\"article-deck\">" + esc(article.excerpt) + "</p>" +
      '<img class="article-cover" src="' + article.image + '" alt="' + esc(article.alt) + '">' +
    "</div></section>" +
    '<div class="wrap article-reading-layout"><article class="article-body">' + articleSections + sources + "</article>" +
      '<aside class="article-side"><small>CONNECT CONSULTING perspective</small><strong>Practical insight. Purposeful progress.</strong><p>Use these ideas as a starting point for discussion. Every organisation’s context, customers and constraints are different.</p></aside>' +
    "</div>" +
    '<p class="wrap article-disclaimer">This article is for general information and discussion. It is not a substitute for professional accounting, tax, legal, investment or other regulated advice. Confirm requirements and decisions with appropriately qualified advisers in the relevant jurisdiction.</p>' +
    (related.length ? '<section class="related-section"><div class="wrap"><div class="related-heading"><div><div class="eyebrow">Continue reading</div><h2>Related articles</h2></div><a href="insights.html">Browse all articles <span class="arrow" aria-hidden="true">→</span></a></div><div class="related-grid">' + relatedCards + "</div></div></section>" : "") +
    '<section class="insights-subscribe"><div class="wrap"><div class="insights-subscribe-panel"><div><div class="eyebrow">Stay informed</div><h2>Subscribe to our newsletter</h2><p>Get practical ideas and occasional updates to support your business. No spam.</p></div><div><form class="newsletter-form"><label class="visually-hidden" for="article-newsletter-email">Email address</label><div class="newsletter-fields"><input id="article-newsletter-email" name="email" type="email" autocomplete="email" placeholder="Your email address" required><button type="submit" aria-label="Subscribe to newsletter">Join <span class="arrow" aria-hidden="true">→</span></button></div></form><p class="subscribe-note">Occasional updates from CONNECT CONSULTING.</p></div></div></div></section>';
})();
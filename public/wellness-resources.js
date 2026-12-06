import { freeResources, resources } from "./wellness-resources-data.js";

const pillars = [
  ["physical", "Physical", "Physical Wellness", "Build healthier habits through movement, nutrition, sleep, and everyday self-care.", "M2 12h5l3-7 4 14 3-7h5"],
  ["mental", "Mental", "Mental Wellness", "Explore tools for coping with stress, understanding mental health, and finding support.", "M9 20v-4H6a2 2 0 0 1-2-2v-2H2l2-4a8 8 0 1 1 13 7v5M9 9h.01M13 7h.01"],
  ["emotional", "Emotional", "Emotional Wellness", "Learn to recognize, express, and respond to your emotions with care.", "M12 21l-8-8a5 5 0 0 1 8-6 5 5 0 0 1 8 6z"],
  ["spiritual", "Spiritual", "Spiritual Wellness", "Make space for reflection, faith, and the practices that help you find connection.", "M12 2v20M5 9h14M8 18h8"],
  ["intellectual", "Intellectual", "Intellectual Wellness", "Stay curious and find approaches to learning, creativity, and focused work.", "M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14"],
  ["environmental", "Environmental", "Environmental Wellness", "Create supportive spaces and explore ways to connect with and care for your surroundings.", "M20 4C12 4 5 6 5 13a6 6 0 0 0 6 6c7 0 9-7 9-15ZM4 21l9-9"],
  ["financial", "Financial", "Financial Wellness", "Build confidence with practical resources on spending, saving, debt, and planning.", "M3 6h18v12H3zM8 12h.01m8 0h.01M12 10v4"],
  ["relationships", "Relationships", "Relationship Wellness", "Explore communication, boundaries, and ways to strengthen the relationships that matter.", "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20v-2a6 6 0 0 1 12 0v2m8 0v-2a6 6 0 0 0-6-6"],
  ["purpose", "Purpose", "Purpose & Meaning", "Reflect on what matters to you and find resources for living with intention.", "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4 6-2 6-6 2 2-6z"],
].map(([id, label, title, description, path]) => ({
  id, label, title, description, path,
  fragment: id === "relationships" ? "relationship-resources" : id + "-resources",
}));

const types = [
  { id: "download", label: "Free Downloads" },
  { id: "book", label: "Books", action: "Explore Book", path: pillars[4].path },
  { id: "website", label: "Websites & Articles", action: "Visit Website", path: "M3 5h18v14H3zM3 9h18m-14 4h5m-5 3h9" },
  { id: "channel", label: "YouTube Channels", action: "Visit Channel", path: "M3 5h18v14H3zM10 9l6 3-6 3z" },
  { id: "podcast", label: "Podcasts", action: "Listen", path: "M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6" },
].filter(type => type.id === "download" ? freeResources.length : resources.some(resource => resource.type === type.id));

const results = document.querySelector(".library-results");
const status = document.querySelector(".library-status");
const controls = document.querySelector(".library-controls");
const buttons = document.querySelector(".library-pillar-buttons");
const query = document.querySelector("#library-query");
const typeFilter = document.querySelector("#library-type");
const freeSection = document.querySelector(".free-resources");
const freeList = document.querySelector(".free-resource-list");

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function icon(path) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const line = document.createElementNS(ns, "path");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  line.setAttribute("d", path);
  svg.append(line);
  return svg;
}

function resourceLink(url, label, title, affiliate) {
  const link = element("a", "library-link");
  link.href = url;
  link.target = "_blank";
  link.rel = affiliate ? "noopener noreferrer sponsored" : "noopener noreferrer";
  link.setAttribute("aria-label", label + ": " + title + " (opens in a new tab)");
  link.append(label, icon("M13 4h7v7m0-7-9 9m6-1v7H5V7h7"));
  return link;
}

function card(resource, type) {
  const article = element("article", "library-card");
  article.id = "resource-" + resource.id;
  const media = element("div", "library-media");
  media.append(icon(type.path));
  if (resource.image) {
    const image = new Image();
    image.alt = resource.title + (type.id === "book" ? " book cover" : " artwork");
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => image.remove(), { once: true });
    image.src = resource.image;
    media.append(image);
  }
  const body = element("div", "library-card-copy");
  body.append(element("h4", "", resource.title));
  if (resource.creator && resource.creator !== resource.title) {
    body.append(element("p", "library-creator", resource.creator));
  }
  body.append(element("p", "library-description", resource.description));
  const links = element("div", "library-card-links");
  for (const { url, label } of resource.links || [{ url: resource.url, label: type.action }]) {
    links.append(resourceLink(url, label, resource.title, resource.affiliate));
  }
  body.append(links);
  article.append(media, body);
  return article;
}

function normalize(text) {
  return text.normalize("NFD").replace(/\p{Mark}/gu, "").toLowerCase();
}

function downloadCard(resource) {
  const article = element("article", "free-resource-card" + (resource.featured ? " free-resource-featured" : ""));
  article.id = "resource-" + resource.id;
  const cover = new Image();
  cover.src = resource.coverImage;
  cover.alt = resource.title + " cover";
  cover.decoding = "async";
  const media = element("div", "free-resource-cover");
  media.append(cover);

  const body = element("div", "free-resource-copy");
  body.append(
    element("span", "free-resource-label", "Free Download"),
    element("h3", "", resource.title),
    element("p", "free-resource-meta", resource.category + " · " + resource.resourceType),
    element("p", "", resource.description),
  );
  const details = element("ul", "free-resource-details");
  for (const feature of [resource.pageCount + "-page " + resource.format, ...resource.features]) {
    details.append(element("li", "", feature));
  }
  const actions = element("div", "free-resource-actions");
  const download = element("a", "library-link", "Download Free Guide");
  download.href = resource.pdfPath;
  download.download = "";
  const preview = resourceLink(resource.pdfPath, "Preview Guide", resource.title);
  preview.className = "free-resource-preview";
  actions.append(download, preview);
  body.append(details, actions);
  article.append(media, body);
  return article;
}

const downloadSearch = new Map(freeResources.map(resource => [resource.id, normalize([
  resource.title, resource.description, resource.category, resource.resourceType, resource.format,
  "Free Downloads", ...pillars.filter(pillar => resource.pillars.includes(pillar.id)).map(pillar => pillar.title),
  ...resource.features, ...resource.tags,
].join(" "))]));

const searchable = new Map(resources.map(resource => {
  const pillar = pillars.find(item => item.id === resource.pillar);
  const type = types.find(item => item.id === resource.type);
  return [resource.id, normalize([
    resource.title, resource.creator, resource.description, pillar?.title, type?.label, ...(resource.tags || []),
  ].join(" "))];
}));

function selectedPillar() {
  const fragment = location.hash.slice(1);
  if (fragment === "all-resources") return "all";
  const match = pillars.find(pillar => [pillar.fragment, pillar.id + "-resources", pillar.id].includes(fragment));
  return match?.id || "physical";
}

function render() {
  const selected = selectedPillar();
  const terms = normalize(query.value).trim().split(/\s+/).filter(Boolean);
  const matches = resources.filter(resource =>
    (selected === "all" || resource.pillar === selected) &&
    (typeFilter.value === "all" || resource.type === typeFilter.value) &&
    terms.every(term => searchable.get(resource.id).includes(term)));
  const downloads = (typeFilter.value === "all" || typeFilter.value === "download")
    ? freeResources.filter(resource =>
      (selected === "all" || resource.pillars.includes(selected)) &&
      terms.every(term => downloadSearch.get(resource.id).includes(term)))
    : [];
  downloads.sort((a, b) => Number(b.featured) - Number(a.featured) ||
    (b.publicationDate || "").localeCompare(a.publicationDate || ""));
  freeSection.hidden = !downloads.length;
  freeList.replaceChildren(...downloads.map(downloadCard));
  for (const button of buttons.children) {
    button.setAttribute("aria-pressed", String(button.value === selected));
  }
  const count = matches.length + downloads.length;
  status.textContent = count === 1 ? "1 resource" : count + " resources";
  const sections = document.createDocumentFragment();
  for (const pillar of pillars.filter(item => selected === "all" || item.id === selected)) {
    const entries = matches.filter(resource => resource.pillar === pillar.id);
    if (!entries.length && (selected === "all" || downloads.length)) continue;
    const section = element("section", "library-pillar");
    section.id = pillar.fragment;
    section.setAttribute("aria-labelledby", pillar.id + "-heading");
    const heading = element("header", "library-pillar-heading");
    const badge = element("span", "library-pillar-icon");
    badge.append(icon(pillar.path));
    const copy = element("div");
    const title = element("h2", "", pillar.title);
    title.id = pillar.id + "-heading";
    copy.append(title, element("p", "", pillar.description));
    heading.append(badge, copy);
    section.append(heading);
    for (const type of types) {
      const items = entries.filter(resource => resource.type === type.id);
      if (!items.length) continue;
      const group = element("div", "library-group");
      const grid = element("div", "library-grid library-grid-" + type.id);
      grid.append(...items.map(resource => card(resource, type)));
      group.append(element("h3", "", type.label), grid);
      section.append(group);
    }
    sections.append(section);
  }
  if (!count) {
    const empty = element("div", "library-empty");
    empty.append(
      element("h3", "", "No matching resources"),
      element("p", "", "Try a different search term or choose All Resources to broaden your search."),
    );
    sections.append(empty);
  }
  results.replaceChildren(sections);
}

for (const pillar of [{ id: "all", label: "All Resources", fragment: "all-resources" }, ...pillars]) {
  const button = element("button", "", pillar.label);
  button.type = "button";
  button.value = pillar.id;
  button.addEventListener("click", () => {
    if (selectedPillar() !== pillar.id) history.pushState(null, "", "#" + pillar.fragment);
    render();
  });
  buttons.append(button);
}
typeFilter.append(new Option("All Resources", "all"), ...types.map(type => new Option(type.label, type.id)));
query.addEventListener("input", render);
typeFilter.addEventListener("change", render);
window.addEventListener("hashchange", render);
render();
controls.hidden = false;

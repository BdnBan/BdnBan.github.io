// Laadt automatisch al je projecten uit src/projects/<projectnaam>/project.md
// Je hoeft dit bestand niet aan te passen: zie het als een Unity package dat gewoon werkt.

// Alle project.md bestanden, als tekst
const markdownFiles = import.meta.glob("../projects/*/project.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

// Alle afbeeldingen en video's die naast een project.md staan
const mediaFiles = import.meta.glob("../projects/*/*.{png,jpg,jpeg,webp,gif,mp4,webm,PNG,JPG,JPEG,WEBP,GIF,MP4,WEBM}", {
  query: "?url",
  import: "default",
  eager: true,
});

// "Unity, C#, VR" -> ["Unity", "C#", "VR"]
function toList(value) {
  return (value || "").split(",").map((item) => item.trim()).filter(Boolean);
}

// Bestandsnaam uit de projectmap -> echte URL. Volledige links (https://...) blijven zoals ze zijn.
function toUrl(folder, file) {
  if (!file) return "";
  if (file.startsWith("http")) return file;
  const url = mediaFiles[`../projects/${folder}/${file}`];
  if (!url) console.warn(`[projects] ${folder}: bestand "${file}" niet gevonden`);
  return url || "";
}

// Elke YouTube-link (watch, youtu.be, shorts) -> embed-link. Anders: een eigen videobestand.
function toVideo(folder, value) {
  if (!value) return null;
  const youtube = value.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (youtube) return { type: "youtube", src: `https://www.youtube.com/embed/${youtube[1]}` };
  return { type: "file", src: toUrl(folder, value) };
}

// Bovenste deel tussen --- en --- (de "Inspector") en de tekst eronder
function splitFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { fields: {}, body: text };

  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon > 0) fields[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return { fields, body: match[2] };
}

// Tekst vóór de eerste "## " = beschrijving. Elke "## Titel" daarna = een mechanic.
function splitBody(folder, body) {
  const [intro, ...sections] = body.split(/^## /m);

  const mechanics = sections.map((section) => {
    const [titleLine, ...rest] = section.split(/\r?\n/);
    const text = rest.join("\n");
    const code = text.match(/```(\w*)\r?\n([\s\S]*?)\r?\n```/);
    const image = text.match(/!\[[^\]]*\]\(([^)]+)\)/);

    return {
      subtitle: titleLine.trim(),
      description: text.replace(/```[\s\S]*?```/g, "").replace(/!\[[^\]]*\]\([^)]+\)/g, "").trim(),
      code: code ? code[2] : "",
      language: code?.[1] || "csharp",
      image: image ? toUrl(folder, image[1].trim()) : "",
    };
  });

  return { description: intro.trim(), mechanics };
}

export const projects = Object.entries(markdownFiles)
  .map(([path, text]) => {
    const folder = path.split("/")[2]; // "../projects/mijn-game/project.md" -> "mijn-game"
    const { fields, body } = splitFrontmatter(text);
    const { description, mechanics } = splitBody(folder, body);

    return {
      id: folder,
      order: Number(fields.order) || 99,
      title: fields.title || folder,
      tagline: fields.tagline || "",
      thumbnail: toUrl(folder, fields.thumbnail),
      video: toVideo(folder, fields.video),
      playable: fields.playable || "",
      screenshots: toList(fields.screenshots).map((file) => toUrl(folder, file)),
      tags: toList(fields.tags),
      role: fields.role || "",
      duration: fields.duration || "",
      team: fields.team || "",
      platform: fields.platform || "",
      github: fields.github || "",
      itch: fields.itch || "",
      description,
      mechanics,
    };
  })
  .sort((a, b) => a.order - b.order);
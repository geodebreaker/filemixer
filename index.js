const $ = /** @returns {HTMLInputElement} */ x => document.querySelector(x);

let files = [];

function ready() {
  $('#files').onchange = async () => {
    let f = $('#files').files;
    for (let i = 0; i < f.length; i++) {
      let x = f[i];
      let d = new Uint8Array(await x.arrayBuffer());
      if (x.name.endsWith('.zip') && confirm('do you wanna unzip ' + x.name))
        files.push(...await unzip(d));
      else
        files.push([x.name, d, x.type]);
    }
    render();
  };
}

function render() {
  $('#list').innerHTML = '';
  $('#list').innerHTML = files.map((x, i) =>
    `<div class="file">${x[0]} - ${size(x[1].length)}<br>` +
    `<button onclick="preview(${i})">preview</button>` +
    `<button onclick="remove(${i})">remove</button></div>`
  ).join('');
}

function size(n) {
  return n + 'B';
}

function preview(i) {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([files[i][1]], { type: files[i][2] }));
  a.target = '_blank';
  a.click();
}

function remove(i) {
  if (!confirm('do you wanna delete ' + files[i][0])) return;
  files.splice(i, 1);
  render();
}

async function unzip(file) {
  let f = [];
  const reader = new zip.ZipReader(new zip.Uint8ArrayReader(file));
  const ent = await reader.getEntries();
  for (const x of ent) {
    if (x.directory) continue;
    let t = await x.getData(new zip.Uint8ArrayWriter());
    f.push([x.filename, t, mimeTypes[x.filename.replace(/^.*\.(?=\w+$)/, '')] || '']);
  }
  await reader.close();
  return f;
}

async function mzd() {
  const blobwrite = new zip.BlobWriter();
  const write = new zip.ZipWriter(blobwrite);
  files.forEach(async x =>
    await write.add(x[0].replace(/^.*(?=\.\w+$)/,
      Math.floor(Math.random() * (36 ** 8 - 1)).toString(36)),
      new zip.Uint8ArrayReader(x[1])));
  await write.close();
  let a = document.createElement('a');
  a.href = URL.createObjectURL(await blobwrite.getData());
  a.download = 'mixed.zip';
  a.click();
}

document.addEventListener('DOMContentLoaded', ready);

const mimeTypes = {
  "aac": "audio/aac",
  "abw": "application/x-abiword",
  "arc": "application/x-freearc",
  "avi": "video/x-msvideo",
  "azw": "application/vnd.amazon.ebook",
  "bin": "application/octet-stream",
  "bmp": "image/bmp",
  "bz": "application/x-bzip",
  "bz2": "application/x-bzip2",
  "cda": "application/x-cdf",
  "csh": "application/x-csh",
  "css": "text/css",
  "csv": "text/csv",
  "doc": "application/msword",
  "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "eot": "application/vnd.ms-fontobject",
  "epub": "application/epub+zip",
  "gz": "application/gzip",
  "gif": "image/gif",
  "htm": "text/html",
  "html": "text/html",
  "ico": "image/vnd.microsoft.icon",
  "ics": "text/calendar",
  "jar": "application/java-archive",
  "jpeg": "image/jpeg",
  "jpg": "image/jpeg",
  "js": "text/javascript",
  "json": "application/json",
  "jsonld": "application/ld+json",
  "mid": "audio/midi",
  "midi": "audio/midi",
  "mjs": "text/javascript",
  "mp3": "audio/mpeg",
  "mp4": "video/mp4",
  "mpeg": "video/mpeg",
  "mpkg": "application/vnd.apple.installer+xml",
  "odp": "application/vnd.oasis.opendocument.presentation",
  "ods": "application/vnd.oasis.opendocument.spreadsheet",
  "odt": "application/vnd.oasis.opendocument.text",
  "oga": "audio/ogg",
  "ogv": "video/ogg",
  "ogx": "application/ogg",
  "opus": "audio/opus",
  "otf": "font/otf",
  "png": "image/png",
  "pdf": "application/pdf",
  "php": "application/x-httpd-php",
  "ppt": "application/vnd.ms-powerpoint",
  "pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "rar": "application/vnd.rar",
  "rtf": "application/rtf",
  "sh": "application/x-sh",
  "svg": "image/svg+xml",
  "swf": "application/x-shockwave-flash",
  "tar": "application/x-tar",
  "tif": "image/tiff",
  "tiff": "image/tiff",
  "ts": "video/mp2t",
  "ttf": "font/ttf",
  "txt": "text/plain",
  "vsd": "application/vnd.visio",
  "wav": "audio/wav",
  "weba": "audio/webm",
  "webm": "video/webm",
  "webp": "image/webp",
  "woff": "font/woff",
  "woff2": "font/woff2",
  "xhtml": "application/xhtml+xml",
  "xls": "application/vnd.ms-excel",
  "xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "xml": "application/xml",
  "xul": "application/vnd.mozilla.xul+xml",
  "zip": "application/zip",
  "7z": "application/x-7z-compressed"
};
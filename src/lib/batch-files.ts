import { unzip, zip, type Zippable } from "fflate";

export type BatchEntry = { path: string; file: File };

const isZip = (f: File) =>
  f.type === "application/zip" ||
  f.type === "application/x-zip-compressed" ||
  /\.zip$/i.test(f.name);

export const isImageFile = (f: File) =>
  f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(f.name);

const mimeFromName = (name: string) => {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "gif") return "image/gif";
  if (ext === "bmp") return "image/bmp";
  if (ext === "avif") return "image/avif";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  return "application/octet-stream";
};

/** فك ضغط ملف ZIP إلى قائمة ملفات */
export async function extractZip(zipFile: File, prefix = ""): Promise<BatchEntry[]> {
  const buf = new Uint8Array(await zipFile.arrayBuffer());
  const files = await new Promise<Record<string, Uint8Array>>((res, rej) =>
    unzip(buf, (err, data) => (err ? rej(err) : res(data))),
  );
  const base = prefix || zipFile.name.replace(/\.zip$/i, "") + "/";
  return Object.entries(files)
    .filter(([path, data]) => !path.endsWith("/") && data.length > 0 && !path.includes("__MACOSX/"))
    .map(([path, data]) => ({
      path: `${base}${path}`,
      file: new File([data as unknown as BlobPart], path.split("/").pop() || path, {
        type: mimeFromName(path),
      }),
    }));
}

/** قراءة عنصر مسحوب (ملف أو مجلد بمجلداته الفرعية) */
async function readDropEntry(entry: any, prefix = ""): Promise<BatchEntry[]> {
  if (!entry) return [];
  if (entry.isFile) {
    const file: File = await new Promise((res, rej) => entry.file(res, rej));
    return [{ path: `${prefix}${file.name}`, file }];
  }
  if (entry.isDirectory) {
    const reader = entry.createReader();
    const kids: any[] = [];
    for (;;) {
      const batch: any[] = await new Promise((res, rej) => reader.readEntries(res, rej));
      if (!batch.length) break;
      kids.push(...batch);
    }
    const nested = await Promise.all(kids.map((k) => readDropEntry(k, `${prefix}${entry.name}/`)));
    return nested.flat();
  }
  return [];
}

/** توسيع أي ملفات ZIP داخل القائمة */
export async function expandArchives(entries: BatchEntry[]): Promise<BatchEntry[]> {
  const out: BatchEntry[] = [];
  for (const e of entries) {
    if (isZip(e.file)) {
      try {
        const dir = e.path.replace(/\.zip$/i, "") + "/";
        out.push(...(await extractZip(e.file, dir)));
        continue;
      } catch {
        /* أبقِ الملف كما هو إذا فشل الفك */
      }
    }
    out.push(e);
  }
  return out;
}

/** ملفات مختارة عبر input (يدعم webkitdirectory) مع فك ملفات ZIP */
export async function entriesFromFileList(list: FileList | null): Promise<BatchEntry[]> {
  if (!list?.length) return [];
  const base = Array.from(list).map((f) => ({
    path: ((f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name).replace(/^\/+/, ""),
    file: f,
  }));
  return expandArchives(base);
}

/** عناصر مسحوبة بالإفلات (ملفات، مجلدات، أرشيفات ZIP) */
export async function entriesFromDrop(dt: DataTransfer): Promise<BatchEntry[]> {
  const items = Array.from(dt.items || []);
  const dropEntries = items
    .map((it) => (typeof (it as any).webkitGetAsEntry === "function" ? (it as any).webkitGetAsEntry() : null))
    .filter(Boolean);
  let base: BatchEntry[] = [];
  if (dropEntries.length) {
    try {
      base = (await Promise.all(dropEntries.map((en: any) => readDropEntry(en)))).flat();
    } catch {
      base = [];
    }
  }
  if (!base.length) {
    base = Array.from(dt.files || []).map((f) => ({ path: f.name, file: f }));
  }
  return expandArchives(base);
}

/** تجميع نتائج المعالجة في أرشيف ZIP واحد */
export async function zipBlobs(files: { path: string; blob: Blob }[]): Promise<Blob> {
  const data: Zippable = {};
  for (const f of files) {
    data[f.path.replace(/^\/+/, "")] = [new Uint8Array(await f.blob.arrayBuffer()), { level: 6 }];
  }
  const out: Uint8Array = await new Promise((res, rej) =>
    zip(data, { level: 6 }, (err, d) => (err ? rej(err) : res(d))),
  );
  return new Blob([out as unknown as BlobPart], { type: "application/zip" });
}

export const swapExt = (path: string, ext: string) => path.replace(/\.[^./\\]+$/, "") + "." + ext;

export const fmtSize = (n: number) =>
  n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(2)} ميجابايت` : `${(n / 1024).toFixed(1)} كيلوبايت`;

export const isPdfFile = (f: File) =>
  f.type === "application/pdf" || /\.pdf$/i.test(f.name);

export const isTextFile = (f: File) =>
  f.type.startsWith("text/") ||
  /\.(txt|md|csv|json|xml|html?|css|js|ts|tsx|jsx|yml|yaml|log|srt|sql)$/i.test(f.name);

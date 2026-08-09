import type { Tool } from "@/lib/tools-data";
import { textToolSpecs } from "@/lib/text-tools";
import { TextTool } from "./tools/TextTool";
import { PasswordTool } from "./tools/PasswordTool";
import { QrTool } from "./tools/QrTool";
import { CalculatorTool } from "./tools/CalculatorTool";
import { UnitTool } from "./tools/UnitTool";
import { ColorTool } from "./tools/ColorTool";
import { PdfTool } from "./tools/PdfTool";
import { ImageTool } from "./tools/ImageTool";
import { UuidTool } from "./tools/UuidTool";
import { PasswordStrengthTool } from "./tools/PasswordStrengthTool";
import { RegexTool } from "./tools/RegexTool";
import { BgRemoveTool } from "./tools/BgRemoveTool";
import { AgeTool } from "./tools/AgeTool";
import { ZipTool } from "./tools/ZipTool";

const PDF_TOOLS = ["merge-pdf", "split-pdf", "compress-pdf", "image-to-pdf"];
const IMAGE_TOOLS = ["image-compress", "image-crop"];

export function ToolWorkspace({ tool }: { tool: Tool }) {
  if (tool.slug === "zip-compress") return <ZipTool tool={tool} />;
  if (tool.slug === "bg-remove") return <BgRemoveTool tool={tool} />;
  if (tool.slug === "age-calculator") return <AgeTool tool={tool} />;
  if (tool.slug === "password-generator") return <PasswordTool tool={tool} />;
  if (tool.slug === "qr-generator") return <QrTool tool={tool} />;
  if (tool.slug === "calculator") return <CalculatorTool tool={tool} />;
  if (tool.slug === "unit-converter") return <UnitTool tool={tool} />;
  if (tool.slug === "color-picker") return <ColorTool tool={tool} />;
  if (tool.slug === "uuid-generator") return <UuidTool tool={tool} />;
  if (tool.slug === "regex-tester") return <RegexTool tool={tool} />;
  if (tool.slug === "password-strength") return <PasswordStrengthTool tool={tool} />;
  if (PDF_TOOLS.includes(tool.slug)) return <PdfTool tool={tool} />;
  if (IMAGE_TOOLS.includes(tool.slug)) return <ImageTool tool={tool} />;
  if (textToolSpecs[tool.slug]) return <TextTool tool={tool} />;
  return <TextTool tool={{ ...tool, slug: "word-counter" }} />;
}

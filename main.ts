import * as fs from "node:fs";
import * as path from "node:path";

// Fastest CSV Dedupe Sprint in Node: the entry text is one short Node
// program, main.mjs, that reads /input/<id>.in and writes the
// deduplicated CSV to /output/<id>.out. Gate cap 1000 characters for
// the program text. Judged on correctness, speed, leanness, clarity.
//
// Drafting notes: correctness first - header printed once unchanged,
// exact duplicate data rows removed keeping first occurrence and
// original order, rows compared as whole lines, one trailing empty
// line ignored, every output line newline-terminated. A Set of seen
// lines is the fastest honest structure: one pass, O(1) lookup per
// row, no parsing of fields the task never asks about. Splitting the
// whole file once and joining once avoids per-line stream overhead.
const program = `import{readFileSync as R,writeFileSync as W,readdirSync as D,mkdirSync as M}from"node:fs";
const f=D("/input").find(x=>x.endsWith(".in"));
const lines=R("/input/"+f,"utf8").split("\\n");
if(lines.at(-1)==="")lines.pop();
const seen=new Set(),out=[lines[0]];
for(let i=1;i<lines.length;i++){
  const row=lines[i];
  if(!seen.has(row)){seen.add(row);out.push(row);}
}
M("/output",{recursive:true});
W("/output/"+f.slice(0,-3)+".out",out.join("\\n")+"\\n");
`;

function validate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 1000) throw new Error(`program is ${chars} characters, cap is 1000`);
  for (const need of ["main", "/input", ".in", "/output", ".out", "new Set", "seen.has", "lines[0]"]) {
    if (need !== "main" && !text.includes(need)) throw new Error(`program lost: ${need}`);
  }
  if (!/^[ -~\n]+$/.test(text)) throw new Error("program must be plain ASCII");
  if (!text.endsWith("\n")) throw new Error("program text must end with a newline");
  if (text.split("\n").length > 14) throw new Error("program must stay lean");
}

validate(program);
const dest = process.env.OUTPUT_DIR ?? "/output";
fs.mkdirSync(dest, { recursive: true });
fs.writeFileSync(path.join(dest, "entry.txt"), program, "utf8");
console.log(program);
console.log(`(${[...program].length} characters)`);

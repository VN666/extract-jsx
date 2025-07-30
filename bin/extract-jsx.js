#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const glob = require("glob");
const parser = require("@babel/parser");
const traverse = require("@babel/traverse").default;
const { parse: parseSFC } = require("@vue/compiler-sfc");
const minimist = require("minimist");

const argv = minimist(process.argv.slice(2), {
  alias: { o: "output" },
});

const targetDir = argv._[0] || process.cwd();
const format = argv.format || "text";
const outputPath = argv.output ? path.resolve(argv.output) : null;

const files = glob.sync(`${targetDir}/**/*.{js,jsx,ts,tsx,vue}`, {
  absolute: true,
  ignore: ["**/node_modules/**"],
});

const results = [];

files.forEach((filePath) => {
  const code = fs.readFileSync(filePath, "utf-8");
  const lineCount = code.split(/\r?\n/).length;
  let jsCodeList = [];

  if (filePath.endsWith(".vue")) {
    const { descriptor } = parseSFC(code);

    // 只解析 <script> 和 <script setup>，且 lang 支持 jsx、tsx 或无 lang
    if (descriptor.script?.content) {
      const lang = descriptor.script.lang || "js";
      if (["js", "jsx", "ts", "tsx"].includes(lang)) {
        jsCodeList.push(descriptor.script.content);
      }
    }

    if (descriptor.scriptSetup?.content) {
      const lang = descriptor.scriptSetup.lang || "js";
      if (["js", "jsx", "ts", "tsx"].includes(lang)) {
        jsCodeList.push(descriptor.scriptSetup.content);
      }
    }

    // **不解析 template 部分**
  } else {
    jsCodeList.push(code);
  }

  let hasJSX = false;

  for (const jsCode of jsCodeList) {
    try {
      const ast = parser.parse(jsCode, {
        sourceType: "module",
        plugins: ["jsx", "typescript"],
      });

      traverse(ast, {
        JSXElement(pathNode) {
          hasJSX = true;
          pathNode.stop();
        },
        JSXFragment(pathNode) {
          hasJSX = true;
          pathNode.stop();
        },
      });

      if (hasJSX) break;
    } catch {
      // 解析失败就跳过该代码片段
      continue;
    }
  }

  if (hasJSX) {
    results.push({
      file: path.relative(process.cwd(), filePath),
      hasJSX,
      lines: lineCount,
    });
  }
});

// 输出
if (format === "json") {
  const jsonOutput = JSON.stringify(results, null, 2);
  if (outputPath) {
    fs.writeFileSync(outputPath, jsonOutput, "utf-8");
    console.log(`✅ JSON 输出已保存到: ${outputPath}`);
    if (results.length === 0) {
      console.log("⚠️ 未检测到包含 JSX 的文件");
    }
  } else {
    if (results.length === 0) {
      console.log("⚠️ 未检测到包含 JSX 的文件");
    } else {
      console.log(jsonOutput);
    }    
  }
} else {
  if (results.length === 0) {
    const noResultMsg = "⚠️ 未检测到包含 JSX 的文件";
    if (outputPath) {
      fs.writeFileSync(outputPath, noResultMsg + "\n", "utf-8");
      console.log(`✅ 文本输出已保存到: ${outputPath}`);
    } else {
      console.log(noResultMsg);
    }
  } else {
    const lines = results.map((r) => `${r.file} (line:${r.lines})`).join("\n");
    if (outputPath) {
      fs.writeFileSync(outputPath, lines, "utf-8");
      console.log(`✅ 文本输出已保存到: ${outputPath}`);
    } else {
      console.log(lines);
    }
  }
}

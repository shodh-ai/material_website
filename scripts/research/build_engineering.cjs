/** Extract public engineering metadata without executing article components. */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '../..');
const cache = new Map();
function source(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  const ast = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const definitions = new Map(), imports = new Map();
  for (const statement of ast.statements) {
    if (ts.isVariableStatement(statement)) for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.initializer) definitions.set(declaration.name.text, declaration.initializer);
    }
    if (ts.isImportDeclaration(statement) && statement.importClause?.namedBindings && ts.isNamedImports(statement.importClause.namedBindings)) {
      for (const element of statement.importClause.namedBindings.elements) imports.set(element.name.text, { name: (element.propertyName || element.name).text, module: statement.moduleSpecifier.text });
    }
  }
  const data = { file, definitions, imports }; cache.set(file, data); return data;
}
function evaluate(node, context) {
  if (!node) throw new Error('Missing article metadata');
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (ts.isArrayLiteralExpression(node)) return node.elements.map((item) => evaluate(item, context));
  if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) return evaluate(node.expression, context);
  if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map((span) => evaluate(span.expression, context) + span.literal.text).join('');
  if (ts.isIdentifier(node)) {
    if (context.definitions.has(node.text)) return evaluate(context.definitions.get(node.text), context);
    const imported = context.imports.get(node.text);
    if (imported) {
      const base = path.resolve(path.dirname(context.file), imported.module);
      const file = [base + '.tsx', base + '.ts'].find(fs.existsSync);
      if (!file) throw new Error('Cannot resolve article metadata: ' + imported.module);
      const child = source(file); return evaluate(child.definitions.get(imported.name), child);
    }
  }
  throw new Error('Unsupported article metadata expression: ' + node.getText().slice(0, 90));
}
function property(object, name) {
  return object.properties.find((p) => ts.isPropertyAssignment(p) && p.name.getText().replace(/["']/g, '') === name)?.initializer;
}
const context = source(path.join(root, 'app/blog/posts/index.ts'));
const posts = context.definitions.get('blogPosts');
if (!ts.isArrayLiteralExpression(posts)) throw new Error('blogPosts must be a static array');
const layers = new Set(JSON.parse(fs.readFileSync(path.join(root, 'lib/research-layers.json'), 'utf8')).map((layer) => layer.id));
const records = posts.elements.map((post) => {
  const record = {};
  for (const field of ['slug', 'title', 'description', 'topic', 'date', 'layers']) record[field] = evaluate(property(post, field), context);
  const cover = property(post, 'cover'); record.cover = {};
  for (const field of ['src', 'alt', 'width', 'height']) record.cover[field] = evaluate(property(cover, field), context);
  if (!record.layers.length || record.layers.some((layer) => !layers.has(layer))) throw new Error('Invalid layers: ' + record.slug);
  record.url = '/engineering/' + record.slug; return record;
});
if (new Set(records.map((p) => p.slug)).size !== records.length) throw new Error('Duplicate engineering slug');
const output = path.join(root, 'public/research/library-content/engineering.json');
fs.writeFileSync(output, JSON.stringify(records, null, 2) + '\n');
console.log(`Prepared ${records.length} engineering articles from the shared post source.`);

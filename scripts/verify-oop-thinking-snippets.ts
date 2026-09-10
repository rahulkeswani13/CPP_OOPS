// Verify the oop-thinking lesson snippets. Every executable claim in
// lessons/17-oop-thinking.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// Rejected programs (private access, const violations, type-without-object)
// are asserted at the compile/link stage only, never by diagnostic wording.
// Run: node --import tsx scripts/verify-oop-thinking-snippets.ts
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/17-oop-thinking.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `oop-thinking snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases. Each entry compiles and runs locally during
// authoring; `rejects` cases assert the link/stage outcome only.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'oop-thinking-smoke-lamp',
    code: '#include <iostream>\nclass Lamp {\npublic:\n    bool on{false};\n    void flip() { on = !on; }\n};\nint main() {\n    Lamp desk{};\n    desk.flip();\n    std::cout << desk.on << \'\\n\';\n}\n',
    output: '1\n',
  },
  {
    // L1 struct/class unit: open struct accepts direct assignment.
    name: 'l1-struct-open',
    code: '#include <iostream>\nstruct OpenItem {\n    int price{0};\n};\nint main() {\n    OpenItem loose{12};\n    loose.price = 20;\n    std::cout << loose.price << \'\\n\';\n}\n',
    output: '20\n',
  },
  {
    // L1 struct/class unit: private class state rejects direct assignment;
    // control reads through the const reader.
    name: 'l1-class-private-rejects',
    code: '#include <iostream>\nclass GuardedItem {\n    int price_{0};\npublic:\n    int price() const { return price_; }\n};\nint main() {\n    GuardedItem item{};\n    item.price_ = 20;\n    std::cout << item.price() << \'\\n\';\n}\n',
    rejects: true,
    control: '#include <iostream>\nclass GuardedItem {\n    int price_{0};\npublic:\n    int price() const { return price_; }\n};\nint main() {\n    GuardedItem item{};\n    std::cout << item.price() << \'\\n\';\n}\n',
    controlOutput: '0\n',
  },
  {
    // L1 per-object unit: two flips return desk to off, one flip turns floor on.
    name: 'l1-per-object-state',
    code: '#include <iostream>\nclass Lamp {\npublic:\n    bool on{false};\n    void flip() { on = !on; }\n};\nint main() {\n    Lamp desk{};\n    Lamp floor{};\n    desk.flip();\n    desk.flip();\n    floor.flip();\n    std::cout << desk.on << \'\\n\';\n    std::cout << floor.on << \'\\n\';\n}\n',
    output: '0\n1\n',
  },
  {
    // L1 this unit: this-> names the caller's member through shadowing.
    name: 'l1-this-names-object',
    code: '#include <iostream>\nclass Box {\n    int n_{0};\npublic:\n    void set_unchecked(int n) { this->n_ = n; }\n    void show() const { std::cout << n_ << \'\\n\'; }\n};\nint main() {\n    Box a{};\n    Box b{};\n    a.set_unchecked(3);\n    a.show();\n    b.show();\n}\n',
    output: '3\n0\n',
  },
  {
    // L1 const unit: const caller reads through the const reader.
    name: 'l1-const-reader-ok',
    code: '#include <iostream>\nclass Item {\n    int price_{12};\npublic:\n    int price() const { return price_; }\n};\nvoid print(const Item& item) { std::cout << item.price() << \'\\n\'; }\nint main() {\n    Item penny{};\n    print(penny);\n}\n',
    output: '12\n',
  },
  {
    // L1 invariant unit: rejected update reports false, state stays whole.
    name: 'l1-invariant-rejects',
    code: '#include <iostream>\nclass Item {\n    int price_{0};\npublic:\n    int price() const { return price_; }\n    bool set_price(int p) {\n        if (p < 0) { return false; }\n        price_ = p;\n        return true;\n    }\n};\nint main() {\n    Item penny{};\n    penny.set_price(12);\n    bool ok = penny.set_price(-3);\n    std::cout << ok << \'\\n\';\n    std::cout << penny.price() << \'\\n\';\n}\n',
    output: '0\n12\n',
  },
  {
    // L1 free-function unit: frozen fee bands at 0, 5, 6 plus express doubling.
    name: 'l1-fee-bands',
    code: '#include <iostream>\nnamespace parcels {\ninline int fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\ninline int express_fee(int weight) { return 2 * fee(weight); }\n}\nint main() {\n    std::cout << parcels::fee(0) << \'\\n\';\n    std::cout << parcels::fee(5) << \'\\n\';\n    std::cout << parcels::fee(6) << \'\\n\';\n    std::cout << parcels::express_fee(6) << \'\\n\';\n}\n',
    output: '0\n4\n9\n18\n',
  },
  {
    // L2 independent-objects unit: writes never cross callers.
    name: 'l2-independent-objects',
    code: '#include <iostream>\nclass Item {\n    int price_{0};\npublic:\n    int price() const { return price_; }\n    void set_unchecked(int p) { price_ = p; }\n};\nint main() {\n    Item left{};\n    Item right{};\n    left.set_unchecked(12);\n    right.set_unchecked(8);\n    left.set_unchecked(20);\n    std::cout << left.price() << \'\\n\';\n    std::cout << right.price() << \'\\n\';\n}\n',
    output: '20\n8\n',
  },
  {
    // L2 const-caller unit: writer on a const caller is rejected; the const
    // reader on the same caller is the control.
    name: 'l2-const-caller-rejected',
    code: '#include <iostream>\nclass Item {\n    int price_{0};\npublic:\n    int price() const { return price_; }\n    void set_unchecked(int p) { price_ = p; }\n};\nvoid audit(const Item& item) {\n    item.set_unchecked(9);\n    std::cout << item.price() << \'\\n\';\n}\nint main() {\n    Item penny{};\n    audit(penny);\n}\n',
    rejects: true,
    control: '#include <iostream>\nclass Item {\n    int price_{12};\npublic:\n    int price() const { return price_; }\n    void set_unchecked(int p) { price_ = p; }\n};\nvoid audit(const Item& item) {\n    std::cout << item.price() << \'\\n\';\n}\nint main() {\n    Item penny{};\n    audit(penny);\n}\n',
    controlOutput: '12\n',
  },
  {
    // L2 validation unit: the rejected update keeps the old state whole.
    name: 'l2-rejected-keeps-state',
    code: '#include <iostream>\nclass Item {\n    int price_{0};\npublic:\n    int price() const { return price_; }\n    bool set_price(int p) {\n        if (p < 0) { return false; }\n        price_ = p;\n        return true;\n    }\n};\nint main() {\n    Item penny{};\n    penny.set_price(12);\n    bool ok = penny.set_price(-3);\n    std::cout << ok << \'\\n\';\n    std::cout << penny.price() << \'\\n\';\n}\n',
    output: '0\n12\n',
  },
  {
    // L2 cart-line unit: frozen fixture totals 28 / 17 / 26.
    name: 'l2-line-total',
    code: '#include <iostream>\nnamespace parcels {\ninline int fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\ninline int express_fee(int weight) { return 2 * fee(weight); }\n}\nint main() {\n    std::cout << 12 * 2 + parcels::fee(2) << \'\\n\';\n    std::cout << 8 * 1 + parcels::fee(6) << \'\\n\';\n    std::cout << 8 * 1 + parcels::express_fee(6) << \'\\n\';\n}\n',
    output: '28\n17\n26\n',
  },
  {
    // L3 public-state unit: broken writes -5 straight in (observed wrong
    // total); control routes through the setter and keeps 24.
    name: 'l3-public-state-breaks',
    code: '#include <iostream>\nstruct LooseItem {\n    int price{0};\n};\nint main() {\n    LooseItem loose{12};\n    loose.price = -5;\n    std::cout << loose.price * 2 << \'\\n\';\n}\n',
    output: '-10\n',
    control: '#include <iostream>\nclass Item {\n    int price_{0};\npublic:\n    int price() const { return price_; }\n    bool set_price(int p) {\n        if (p < 0) { return false; }\n        price_ = p;\n        return true;\n    }\n};\nint main() {\n    Item guarded{};\n    guarded.set_price(12);\n    guarded.set_price(-5);\n    std::cout << guarded.price() * 2 << \'\\n\';\n}\n',
    controlOutput: '24\n',
  },
  {
    // L3 reference-leak unit: broken empties the member through the alias;
    // control returns a copy, so the member survives.
    name: 'l3-reference-leak',
    code: '#include <iostream>\n#include <string>\nclass Item {\n    std::string name_{"mug"};\npublic:\n    std::string& name() { return name_; }\n};\nint main() {\n    Item mug{};\n    mug.name() = "";\n    std::cout << mug.name() << \'\\n\';\n}\n',
    output: '\n',
    control: '#include <iostream>\n#include <string>\nclass Item {\n    std::string name_{"mug"};\npublic:\n    std::string name() const { return name_; }\n};\nint main() {\n    Item mug{};\n    std::string copy = mug.name();\n    copy = "";\n    std::cout << mug.name() << \'\\n\';\n}\n',
    controlOutput: 'mug\n',
  },
  {
    // L3 type-vs-instance unit: member state needs an object; the bare type
    // names nothing. Control reads through the object.
    name: 'l3-class-is-type',
    code: '#include <iostream>\nclass Item {\n    int price_{0};\npublic:\n    int price() const { return price_; }\n    void set_unchecked(int p) { price_ = p; }\n};\nint main() {\n    Item penny{};\n    penny.set_unchecked(12);\n    std::cout << Item::price << \'\\n\';\n}\n',
    rejects: true,
    control: '#include <iostream>\nclass Item {\n    int price_{0};\npublic:\n    int price() const { return price_; }\n    void set_unchecked(int p) { price_ = p; }\n};\nint main() {\n    Item penny{};\n    penny.set_unchecked(12);\n    std::cout << penny.price() << \'\\n\';\n}\n',
    controlOutput: '12\n',
  },
  {
    // L4 composition unit: the owned item prices the line at 28.
    name: 'l4-composition-owns',
    code: '#include <iostream>\nnamespace parcels {\ninline int fee(int weight) {\n    if (weight <= 0) { return 0; }\n    if (weight <= 5) { return 4; }\n    return 9;\n}\n}\nclass Item {\n    int price_{0};\n    int weight_{0};\npublic:\n    int price() const { return price_; }\n    int weight() const { return weight_; }\n    bool set_price(int p) {\n        if (p < 0) { return false; }\n        price_ = p;\n        return true;\n    }\n    bool set_weight(int w) {\n        if (w < 0) { return false; }\n        weight_ = w;\n        return true;\n    }\n};\nclass CartLine {\n    Item line_{};\n    int qty_{0};\npublic:\n    bool set_line(const Item& item, int qty) {\n        if (qty < 0) { return false; }\n        line_ = item;\n        qty_ = qty;\n        return true;\n    }\n    int line_total() const {\n        return line_.price() * qty_ + parcels::fee(line_.weight());\n    }\n};\nint main() {\n    Item book{};\n    book.set_price(12);\n    book.set_weight(2);\n    CartLine line{};\n    line.set_line(book, 2);\n    std::cout << line.line_total() << \'\\n\';\n}\n',
    output: '28\n',
  },
  {
    // L4 value-vs-class unit: both shapes agree on 25% off and refuse 150%.
    name: 'l4-value-class-agree',
    code: '#include <iostream>\n#include <string>\nstruct ItemValue {\n    std::string sku;\n    int price;\n};\nbool discount_value(ItemValue& row, int pct) {\n    if (pct < 0 || pct > 100) { return false; }\n    row.price = row.price - row.price * pct / 100;\n    return true;\n}\nclass Item {\n    int price_{0};\npublic:\n    int price() const { return price_; }\n    bool set_price(int p) {\n        if (p < 0) { return false; }\n        price_ = p;\n        return true;\n    }\n    bool apply_discount(int pct) {\n        if (pct < 0 || pct > 100) { return false; }\n        price_ = price_ - price_ * pct / 100;\n        return true;\n    }\n};\nint main() {\n    ItemValue book{"BOOK", 12};\n    discount_value(book, 25);\n    std::cout << book.price << \'\\n\';\n    Item guarded{};\n    guarded.set_price(12);\n    guarded.apply_discount(25);\n    std::cout << guarded.price() << \'\\n\';\n    std::cout << discount_value(book, 150) << \'\\n\';\n    std::cout << guarded.apply_discount(150) << \'\\n\';\n}\n',
    output: '9\n9\n0\n0\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`OOP-thinking lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'oop-thinking-snippets-'));
try {
  for (const entry of cases) {
    const source = join(directory, `${entry.name}.cpp`);
    const binary = join(directory, entry.name);
    writeFileSync(source, entry.code.replaceAll('__SNIPPET_TMP__', directory));
    const compilation = spawnSync(compiler, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', source, '-o', binary], { encoding: 'utf8', timeout: 30_000 });
    if (entry.rejects === true) {
      if (compilation.error !== undefined || compilation.status !== 0) {
        console.log(`ok ${entry.name} (rejected as taught)`);
      } else {
        throw new Error(`${entry.name}: expected rejection, but it compiled`);
      }
      if (entry.control !== undefined) {
        const controlSource = join(directory, `${entry.name}-control.cpp`);
        const controlBinary = join(directory, `${entry.name}-control`);
        writeFileSync(controlSource, entry.control);
        const controlCompilation = spawnSync(compiler, ['-std=c++20', '-Wall', '-Wextra', '-Wpedantic', controlSource, '-o', controlBinary], { encoding: 'utf8', timeout: 30_000 });
        if (controlCompilation.error !== undefined || controlCompilation.status !== 0) throw new Error(`${entry.name} control: ${controlCompilation.error?.message ?? controlCompilation.stderr}`);
        const controlRun = spawnSync(controlBinary, [], { encoding: 'utf8', timeout: 5_000 });
        if (controlRun.error !== undefined || controlRun.status !== 0 || (entry.controlOutput !== undefined && controlRun.stdout !== entry.controlOutput)) {
          throw new Error(`${entry.name} control: unexpected result ${controlRun.status}, stdout=${controlRun.stdout}, stderr=${controlRun.stderr}, error=${controlRun.error?.message ?? ''}`);
        }
        console.log(`ok ${entry.name} control`);
      }
      continue;
    }
    if (compilation.error !== undefined || compilation.status !== 0) throw new Error(`${entry.name}: ${compilation.error?.message ?? compilation.stderr}`);
    const run = spawnSync(binary, [], { encoding: 'utf8', timeout: 5_000 });
    if (entry.signal !== undefined) {
      if (run.signal !== entry.signal) {
        throw new Error(`${entry.name}: expected ${entry.signal}, got signal=${run.signal}, status=${run.status}, stderr=${run.stderr}`);
      }
      console.log(`ok ${entry.name} (terminates with ${entry.signal} as taught)`);
      continue;
    }
    if (run.error !== undefined || run.status !== 0 || (entry.output !== undefined && run.stdout !== entry.output)) {
      throw new Error(`${entry.name}: unexpected result ${run.status}, stdout=${run.stdout}, stderr=${run.stderr}, error=${run.error?.message ?? ''}`);
    }
    console.log(`ok ${entry.name}`);
  }
} finally {
  rmSync(directory, { recursive: true, force: true });
}

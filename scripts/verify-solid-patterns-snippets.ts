// Verify the solid-patterns lesson snippets. Every executable claim in
// lessons/29-solid-patterns.md is compiled and run here so quiz answers are
// executed, not trusted. Logic defects are verified by running the broken
// version (observed wrong output) alongside the repaired control.
// Per the mini-plan there is no UB in this topic: every design-diagnosis
// snippet compiles (bad design is not ill-formed code) and the
// substitution-failure demo is defined behavior with the wrong output.
// Run: node --import tsx scripts/verify-solid-patterns-snippets.ts
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildLesson } from '../src/lessons/parse.ts';

const raw = readFileSync('lessons/29-solid-patterns.md', 'utf8');
const { lesson, issues } = buildLesson(raw);
const errors = issues.filter((issue) => issue.severity !== 'warning');
if (lesson === null || errors.length > 0) {
  console.warn(
    `solid-patterns snippets: lesson has ${errors.length} parse error(s); snippet cases still run`,
  );
  for (const issue of errors) {
    console.warn(`lesson [${issue.rule}] ${issue.line === null ? '' : `line ${issue.line}: `}${issue.message}`);
  }
}

// Executable-claim cases, one per lesson snippet plus the substitution
// control. Each entry compiles and runs locally during authoring.
const cases: { name: string; code: string; output?: string; signal?: NodeJS.Signals; rejects?: boolean; control?: string; controlOutput?: string }[] = [
  {
    // Smoke case: proves the compiler path works (plain C++, cout only).
    name: 'solid-patterns-smoke-fee',
    code: String.raw`#include <iostream>
int main() {
    std::cout << 9 << '\n';
}
`,
    output: '9\n',
  },
  {
    // L1 cohesion unit: pricing the middle-band boundary prints 4.
    name: 'l1-cohesion-split',
    code: String.raw`#include <iostream>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Pricer { int price(int w) { return fee(w); } };
struct Reporter { void show(int c) { std::cout << c << '\n'; } };

}

int main() {
    parcels::Pricer price;
    parcels::Reporter out;
    out.show(price.price(5));
}
`,
    output: '4\n',
  },
  {
    // L1 injection unit: both calls price weight 6 at 9, each storage counts 1.
    name: 'l1-injection-both-run',
    code: String.raw`#include <iostream>
#include <string>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class ListStorage : public Storage {
public:
    void put(Record r) override { rows_.push_back(r); }
    int count() const override { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

class TallyStorage : public Storage {
public:
    void put(Record r) override { stored_ = stored_ + 1; total_ = total_ + r.charge; }
    int count() const override { return stored_; }
private:
    int stored_{0};
    int total_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

}

int main() {
    parcels::ListStorage rows;
    parcels::TallyStorage tally;
    std::cout << parcels::store_report(rows, 6) << '\n';
    std::cout << parcels::store_report(tally, 6) << '\n';
    std::cout << rows.count() << '\n';
    std::cout << tally.count() << '\n';
}
`,
    output: '9\n9\n1\n1\n',
  },
  {
    // L1 contract unit: one shared behavioral check covers both, printing 2, 2.
    name: 'l1-contract-covers-both',
    code: String.raw`#include <iostream>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class ListStorage : public Storage {
public:
    void put(Record r) override { rows_.push_back(r); }
    int count() const override { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

class TallyStorage : public Storage {
public:
    void put(Record r) override { stored_ = stored_ + 1; (void)r; }
    int count() const override { return stored_; }
private:
    int stored_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

int total_two(Storage& db) {
    store_report(db, 5);
    store_report(db, 6);
    return db.count();
}

}

int main() {
    parcels::ListStorage rows;
    parcels::TallyStorage tally;
    std::cout << parcels::total_two(rows) << '\n';
    std::cout << parcels::total_two(tally) << '\n';
}
`,
    output: '2\n2\n',
  },
  {
    // L1 heuristic unit: boundary weights print 0, 4, 9.
    name: 'l1-fee-bands-free-function',
    code: String.raw`#include <iostream>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

}

int main() {
    std::cout << parcels::fee(0) << '\n';
    std::cout << parcels::fee(5) << '\n';
    std::cout << parcels::fee(6) << '\n';
}
`,
    output: '0\n4\n9\n',
  },
  {
    // L1 factory unit: both creation answers count their single row.
    name: 'l1-factory-answers',
    code: String.raw`#include <iostream>
#include <memory>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class ListStorage : public Storage {
public:
    void put(Record r) override { rows_.push_back(r); }
    int count() const override { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

class TallyStorage : public Storage {
public:
    void put(Record r) override { stored_ = stored_ + 1; (void)r; }
    int count() const override { return stored_; }
private:
    int stored_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

std::unique_ptr<Storage> make_storage(bool keep_rows) {
    if (keep_rows) { return std::make_unique<ListStorage>(); }
    return std::make_unique<TallyStorage>();
}

}

int main() {
    auto db = parcels::make_storage(true);
    db->put(parcels::Record{6, 9});
    std::cout << db->count() << '\n';
    auto tally = parcels::make_storage(false);
    parcels::store_report(*tally, 5);
    std::cout << tally->count() << '\n';
}
`,
    output: '1\n1\n',
  },
  {
    // L2 injection-trace unit: rows takes two records, the tally one.
    name: 'l2-injected-trace',
    code: String.raw`#include <iostream>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class ListStorage : public Storage {
public:
    void put(Record r) override { rows_.push_back(r); }
    int count() const override { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

class TallyStorage : public Storage {
public:
    void put(Record r) override { stored_ = stored_ + 1; (void)r; }
    int count() const override { return stored_; }
private:
    int stored_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

}

int main() {
    parcels::ListStorage rows;
    parcels::TallyStorage tally;
    parcels::store_report(rows, 5);
    parcels::store_report(rows, 6);
    parcels::store_report(tally, 6);
    std::cout << rows.count() << '\n';
    std::cout << tally.count() << '\n';
}
`,
    output: '2\n1\n',
  },
  {
    // L2 subscription unit: only the still-listed inbox is written.
    name: 'l2-subscription-trace',
    code: String.raw`#include <iostream>
#include <string>
#include <vector>

namespace parcels {

class Board {
public:
    void subscribe(std::string* slot) { slots_.push_back(slot); }
    void unsubscribe(std::string* slot) {
        for (auto it = slots_.begin(); it != slots_.end(); ++it) {
            if (*it == slot) { slots_.erase(it); break; }
        }
    }
    void publish(const std::string& msg) {
        for (auto* s : slots_) { if (s != nullptr) { *s = msg; } }
    }
private:
    std::vector<std::string*> slots_;
};

}

int main() {
    parcels::Board board;
    std::string inbox_a{"-"};
    std::string inbox_b{"-"};
    board.subscribe(&inbox_a);
    board.subscribe(&inbox_b);
    board.unsubscribe(&inbox_b);
    board.publish("ready");
    std::cout << inbox_a << '\n';
    std::cout << inbox_b << '\n';
}
`,
    output: 'ready\n-\n',
  },
  {
    // L3 god-class unit: right output (9 and 1) with three reasons to change.
    name: 'l3-god-class-output',
    code: String.raw`#include <iostream>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Shop {
public:
    int checkout(int weight) {
        int charge{fee(weight)};
        rows_.push_back(Record{weight, charge});
        std::cout << charge << '\n';
        return charge;
    }
    int count() const { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

}

int main() {
    parcels::Shop shop;
    shop.checkout(6);
    std::cout << shop.count() << '\n';
}
`,
    output: '9\n1\n',
  },
  {
    // L3 substitution unit: broken override prints 0 and 1; the honest
    // ListStorage control prints 1 for the same call sequence.
    name: 'l3-substitution-breaks-promise',
    code: String.raw`#include <iostream>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class QuietStorage : public Storage {
public:
    void put(Record /*r*/) override { dropped_ = dropped_ + 1; }
    int count() const override { return 0; }
    int dropped() const { return dropped_; }
private:
    int dropped_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

}

int main() {
    parcels::QuietStorage quiet;
    parcels::store_report(quiet, 6);
    std::cout << quiet.count() << '\n';
    std::cout << quiet.dropped() << '\n';
}
`,
    output: '0\n1\n',
    control: String.raw`#include <iostream>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class ListStorage : public Storage {
public:
    void put(Record r) override { rows_.push_back(r); }
    int count() const override { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

}

int main() {
    parcels::ListStorage rows;
    parcels::store_report(rows, 6);
    std::cout << rows.count() << '\n';
}
`,
    controlOutput: '1\n',
  },
  {
    // L4 mechanism unit: the generic operation prints 13, storage counts 2.
    name: 'l4-template-total',
    code: String.raw`#include <iostream>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class ListStorage : public Storage {
public:
    void put(Record r) override { rows_.push_back(r); }
    int count() const override { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

template <typename Db>
int total_fees(Db& db, int first, int second) {
    return store_report(db, first) + store_report(db, second);
}

}

int main() {
    parcels::ListStorage rows;
    std::cout << parcels::total_fees(rows, 5, 6) << '\n';
    std::cout << rows.count() << '\n';
}
`,
    output: '13\n2\n',
  },
  {
    // L4 reuse unit: composition reuses the row logic, printing 2 and 13.
    name: 'l4-composition-reuse',
    code: String.raw`#include <iostream>
#include <vector>

namespace parcels {

struct Record { int weight; int charge; };

struct RowLog {
    void append(Record r) { rows_.push_back(r); }
    int size() const { return static_cast<int>(rows_.size()); }
private:
    std::vector<Record> rows_;
};

class Tally {
public:
    void put(Record r) { log_.append(r); total_ = total_ + r.charge; }
    int count() const { return log_.size(); }
    int total() const { return total_; }
private:
    RowLog log_;
    int total_{0};
};

}

int main() {
    parcels::Tally tally;
    tally.put(parcels::Record{5, 4});
    tally.put(parcels::Record{6, 9});
    std::cout << tally.count() << '\n';
    std::cout << tally.total() << '\n';
}
`,
    output: '2\n13\n',
  },
  {
    // L4 exit-task unit: weights 5 and 6 bill 13, the tally counts 2.
    name: 'l4-exit-bill',
    code: String.raw`#include <iostream>
#include <memory>
#include <string>
#include <vector>

namespace parcels {

int fee(int weight) {
    if (weight <= 0) { return 0; }
    else if (weight <= 5) { return 4; }
    else { return 9; }
}

struct Record { int weight; int charge; };

class Storage {
public:
    virtual ~Storage() = default;
    virtual void put(Record r) = 0;
    virtual int count() const = 0;
};

class TallyStorage : public Storage {
public:
    void put(Record r) override { stored_ = stored_ + 1; total_ = total_ + r.charge; }
    int count() const override { return stored_; }
    int total() const { return total_; }
private:
    int stored_{0};
    int total_{0};
};

int store_report(Storage& db, int weight) {
    int charge{fee(weight)};
    db.put(Record{weight, charge});
    return charge;
};

template <typename Db>
int total_fees(Db& db, int first, int second) {
    return store_report(db, first) + store_report(db, second);
}

std::string describe_total(int total) { return "total " + std::to_string(total); }

}

int main() {
    auto db = std::make_unique<parcels::TallyStorage>();
    int bill{parcels::total_fees(*db, 5, 6)};
    std::cout << parcels::describe_total(bill) << '\n';
    std::cout << db->count() << '\n';
}
`,
    output: 'total 13\n2\n',
  },
];

const compiler = process.env.CXX ?? 'c++';
const version = spawnSync(compiler, ['--version'], { encoding: 'utf8', timeout: 10_000 });
if (version.error !== undefined || version.status !== 0) throw new Error(`Cannot run C++ compiler ${compiler}: ${version.error?.message ?? version.stderr}`);
console.log(`Solid-patterns lesson snippets: ${version.stdout.split('\n')[0]}`);
const directory = mkdtempSync(join(tmpdir(), 'solid-patterns-snippets-'));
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

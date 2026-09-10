# Staging for smart-pointers — verbatim donor rows from lessons/04-raii.md (do not edit donors)

### section: unique_ptr and make_unique

`std::unique_ptr` is the standard exclusive owner for heap objects: move-only, zero overhead, and self-documenting. Create it with `std::make_unique`, which binds allocation to ownership inside a single call instead of exposing a bare `new` that could leak between steps.

```cpp
auto doc = std::make_unique<Document>("index");
use(*doc);  // freed automatically, even if use throws
```

A moved-from `unique_ptr` is empty (`nullptr`): the move transfers ownership and clears the source, which is exactly the empty-state discipline from unit 1 applied by the standard library.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr.html) · [cppreference — make_unique](https://en.cppreference.com/w/cpp/memory/unique_ptr/make_unique.html)


### quiz:predict: After these two lines, what is true of p and q?
@id: l2-unique-ptr-make-unique
```cpp
auto p = std::make_unique<int>(41);
auto q = std::move(p);
```
- [ ] Both own the value, so *p and *q equal 41
- [x] q owns the value and p is empty after the move
- [ ] Both are empty; the value is lost
> explanation: unique_ptr is move-only: the move transfers ownership and empties the source.


### section: Custom deleters for C handles

`unique_ptr` can own more than `new`ed memory: its second template parameter is a deleter called at destruction. Pair a C handle with the matching release — `fclose` for `fopen`, `close` for `open` — so the standard owner manages a foreign resource.

```cpp
struct FileCloser {
    void operator()(std::FILE* f) const noexcept {
        if (f) std::fclose(f);
    }
};
using FilePtr = std::unique_ptr<std::FILE, FileCloser>;
```

The deleter is part of the type, so mismatches surface at compile time. Keep the deleter nonthrowing: destructors must not let exceptions escape.

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr.html) · [cppreference — fclose](https://en.cppreference.com/w/cpp/io/c/fclose.html)


### quiz:bugspot: This compiles but destroys wrong. Which statement names the defect?
@id: l2-custom-deleters
```cpp
void dump(const char* path) {
    std::unique_ptr<std::FILE> f{std::fopen(path, "r")};
    if (!f) return;
    emit(*f);
}
```
- [x] Default delete calls delete on a FILE* instead of fclose
- [ ] unique_ptr cannot hold a C handle type at all
- [ ] The null check makes the deleter unnecessary
> explanation: Default deletion mismatches fopen. Supply a deleter that calls fclose.



---
id: copy-move
title: "Copy and move: what duplicating really does"
order: 5
objectives:
  - Explain why copying an object needs thought, not just duplicating bits.
  - Describe move as handing over instead of copying.
---

## L1

### section: Photocopying a house key vs the house

Copying a number is trivial — but copying an object can mean two very different things. Imagine your friend admires your notebook: handing them a **photocopy** (their own separate pages) is safe, while giving them the **same notebook with two covers** means their scribbles land on your pages. That second trap is called a shallow copy: two objects secretly sharing one underlying resource, so a change through one visibly corrupts the other. C++ copies objects member-by-member by default, which is perfect for simple boxes of numbers — and dangerous the moment an object manages something shared. The lesson: always ask what a copy should own.

**Sources:** [cppreference — copy constructor](https://en.cppreference.com/w/cpp/language/copy_constructor) · [LearnCpp — classes and class members](https://www.learncpp.com/cpp-tutorial/classes-and-class-members/)

### section: Move: handing the keys over

Now picture moving apartments: instead of photocopying every piece of furniture, you hand over the keys — the old place becomes empty, the new one owns everything. That is a **move**: when the original object is temporary or no longer needed, its guts transfer straight into the new object with no expensive duplication. Copying says "now there are two, each complete"; moving says "the stuff changed hands, and the old shell is left empty but harmless". Moves make returning big objects from jobs cheap, which is why modern C++ moves quietly behind your back all the time.

```cpp
std::string name{"Ada"};
std::string copy{name};
std::string moved{std::move(name)};
```

After this, `copy` is a full independent twin of the text, while `name` has handed its contents to `moved` and sits empty. Same three lines you will see everywhere: keep one, twin one, hand one over.

**Sources:** [cppreference — move constructor](https://en.cppreference.com/w/cpp/language/move_constructor) · [cppreference — copy constructor](https://en.cppreference.com/w/cpp/language/copy_constructor)

### quiz:mcq: What is the danger of a shallow copy?

- [ ] It is too slow because it duplicates everything twice.
- [x] Two objects secretly share one resource, so one owner's change hits the other.
- [ ] It deletes the original object as soon as the copy is made.
- [ ] It makes every member public and breaks hiding.

> A safe copy gives each object its own independent resources to own.

### quiz:mcq: Pick the line where every word meaning is correct.

- [x] Copy = now there are two complete, Move = stuff changes hands, Shallow = secretly shared.
- [ ] Copy = old one empties, Move = now there are two, Shallow = fully separate.
- [ ] Copy = deletes original, Move = photocopies all, Shallow = locks everything.

> Copy twins, move hands over, shallow shares — say which you mean every time.
### quiz:matching: Match each duplicating word to its meaning

- copy => now there are two, each complete
- move => the stuff changes hands into the new shell
- shallow => two shells secretly sharing one inside

> Copy twins, move hands over, shallow shares by accident.

### quiz:fillblank: Handing over the apartment keys instead of photocopying is called a ____.

- [x] move

> The old shell sits empty but harmless; the new one owns everything.

### quiz:ordering: Put a safe hand-over in the order it happens

1. Notice the old object is no longer needed
2. Transfer its guts straight into the new object
3. Leave the old shell empty but harmless

> No photocopying: keys change hands once and cleanly.

### quiz:predict: What does `copy` hold after these lines?

```cpp
std::string name{"Ada"};
std::string copy{name};
```

- [ ] Nothing, copying empties the original
- [x] Its own full twin of the text Ada
- [ ] A shared link where edits hit both

> Copying text twins it: two complete strings, each independent.

### quiz:mcq: When is the default member-by-member copy perfectly fine?

- [ ] When objects secretly share one resource
- [x] When the object is a simple box of plain numbers
- [ ] When you plan to delete the original at once

> Plain values twin safely; shared resources need a deeper think.

### quiz:fillblank: Two covers sharing one set of notebook pages is called a ____ copy.

- [x] shallow

> Scribbles through one cover land on the other's pages too.

### quiz:matching: Match each picture to the copy idea

- photocopy => each friend owns separate pages
- two covers one notebook => edits through one hit the other
- handing over keys => the old place empties, the new owns all

> Ask what each copy should own before you duplicate.

### quiz:mcq: After `std::string moved{std::move(name)};` what is `name`?

- [ ] A full twin that still holds everything
- [x] An empty but harmless shell, its guts handed over
- [ ] Deleted and unusable forever

> Moves transfer instead of twinning, so big returns stay cheap.

---
id: smart-pointers
title: Smart Pointers
order: 11
objectives:
  - Explain owning pointers that clean up after themselves
  - Choose unique_ptr by default and share ownership only when needed
---

## L1

### section: A leash that cleans up

A library book that walks itself back to the shelf — that is a smart pointer. A `unique_ptr` owns an object, lets you use it normally, and returns the memory automatically when the owner goes away. No `delete`, no leaks, no "did I forget?".

"Unique" means one owner at a time, like one leash per dog. That single-owner rule is exactly what makes the cleanup safe and automatic.

```cpp
#include <memory>
auto dog = std::make_unique<Dog>(); // owns a Dog
dog->speak();                        // use it normally
// memory returned automatically here — no delete needed
```

**Sources:** [cppreference — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr) · [LearnCpp — smart pointers and move semantics](https://www.learncpp.com/cpp-tutorial/introduction-to-smart-pointers-move-semantics/)

### section: Sharing nicely

Sometimes several parts of the program genuinely co-own one object — like roommates sharing one lamp. A `shared_ptr` allows that: it counts the owners, and the last one out switches the lamp off by freeing the memory.

Rule of thumb: reach for `unique_ptr` first, share with `shared_ptr` only when you must, and prefer both over manual `new` and `delete`, which leave cleanup entirely on you.

```cpp
auto a = std::make_shared<Dog>();
auto b = a; // two owners, one Dog
```

**Sources:** [cppreference — shared_ptr](https://en.cppreference.com/w/cpp/memory/shared_ptr) · [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

### quiz:mcq: A unique_ptr goes out of scope. What happens to its memory?

- [ ] It leaks until the program ends
- [ ] You must call delete yourself first
- [x] It is freed automatically
- [ ] It is shared with the next pointer

> Single ownership lets the pointer clean up with zero reminders.

### quiz:matching: Match each word to its job

- unique_ptr => one owner, automatic cleanup
- shared_ptr => shared ownership, last one out cleans up
- make_unique => the safe way to create a unique_ptr
- raw new and delete => manual handling, prefer to avoid

> Default to unique ownership. Share only when the design needs it.

### quiz:mcq: A shared_ptr has three owners. One goes away. What happens?

- [ ] The memory is freed at once
- [ ] All three owners stop working
- [x] Nothing yet, two owners remain
- [ ] A new owner is created

> The count drops but the lamp stays on until the last one leaves.

### quiz:mcq: Which smart pointer should you reach for first?

- [ ] shared_ptr, sharing is always safer
- [x] unique_ptr, and share only when you must
- [ ] A raw new pointer for speed
- [ ] Whichever has the longer name

> Single ownership is the simplest safe default.

### quiz:fillblank: ____ means one owner at a time, like one leash per dog.

- [x] Unique

> One owner is exactly what makes the cleanup automatic.

### quiz:fillblank: Prefer smart pointers over manual ____ and delete.

- [x] new

> Manual handling leaves every cleanup on you.

### quiz:predict: How is the memory cleaned up?

```cpp
#include <memory>
auto dog = std::make_unique<Dog>();
dog->speak(); // cleanup is:
```

- [x] Automatic when dog goes away
- [ ] Manual, you must call delete
- [ ] Never, it leaks on purpose

> The single owner returns the memory with zero reminders.

### quiz:predict: How many owners share the one Dog?

```cpp
auto a = std::make_shared<Dog>();
auto b = a; // owners of the one Dog:
```

- [ ] 1, the copy replaces the original
- [x] 2, and the last one out cleans up
- [ ] 0, the Dog is already freed

> Sharing copies the handle, never the Dog.

### quiz:ordering: Put the life of a unique_ptr in order

1. make_unique builds the Dog and hands over ownership
2. You use the Dog normally through the pointer
3. The owner goes away and the memory returns itself

> Built once, used normally, returned automatically.

### quiz:matching: Match each sharing word to its job

- make_shared => the safe way to create a shared_ptr
- last one out => switches the lamp off and frees the memory
- roommates => several parts co-owning one object

> Count the owners, and the last one cleans up.

# Content checklist

Use this list to review content for errors. Tick each box after you check it.
The scripts catch format problems. Only a person can catch a wrong explanation, so please read carefully.

## How to use

- `npm run validate` checks the format of every content file.
- `npm run readability` checks sentence length, grade level, and hard words.
- Then read the text yourself, using the lists below.

---

## Stage 2 content (site-wide)

### `content/groups.json` — 11 groups, 97 topics

- [ ] Group order matches the plan (Foundations → … → Advanced).
- [ ] Every topic from the original request is present.
- [ ] Each topic's one-line description is correct and simple.
- [ ] Levels (basic / intermediate / advanced) feel right for a first-year student.

### `content/glossary.json` — 69 words

- [ ] Each meaning is correct.
- [ ] Each meaning is one simple line and does not use a harder word than the word it explains.
- [ ] "See also" links make sense.
- [ ] Aliases do not cause wrong tooltips (for example, a common English word that is not used in the technical sense).

### `content/patterns.json` — 28 clues

- [ ] Each clue really suggests the listed methods.
- [ ] Each "why" is correct.
- [ ] No clue is written as a strict rule. They are hints.

### `content/roadmap/plans.json` — 60, 90, 180 days

- [ ] Phase lengths feel balanced (harder groups get more days).
- [ ] The "who it is for" text is honest and makes no promises.
- [ ] Open the Roadmap page and read a few days of each plan.

### `content/site.json` — home page text

- [ ] No promise of jobs, salaries, or placements.
- [ ] Every feature described exists, or is clearly planned.

### `content/pages/start.mdx` and `content/pages/method.mdx`

- [ ] Facts are correct.
- [ ] Tooltips appear on the right words.
- [ ] The ten steps match the "Think like a genius" method in the plan.

---

## Per-lesson checklist (from Stage 3 onward)

Copy this block for each new lesson.

```
### Lesson: <title> (<id>)
- [ ] Real-life example fits the idea and is not misleading.
- [ ] Definition is correct and simple.
- [ ] "Why it exists" gives real uses.
- [ ] Animation captions are correct for every step on the default input.
- [ ] Animation works on a custom input, an empty input, and one item.
- [ ] Highlighted code line matches each step in C, Java, and Python.
- [ ] Code in all languages is correct, readable, and commented.
- [ ] Time and space complexity are correct, with a correct reason.
- [ ] Common mistakes are real mistakes students make.
- [ ] Edge cases have correct expected outputs.
- [ ] 3 to 5 interview patterns, each correct.
- [ ] Practice problems: statements are original, examples are correct.
- [ ] Hint ladders reveal help slowly (direction → pattern → outline).
- [ ] Walkthroughs follow all 10 "Think like a genius" steps.
- [ ] Quiz answers are correct, and each "why" is correct.
- [ ] Five-line summary is accurate.
- [ ] Automated tests pass in all languages (npm run check).
```

---

## Stage 3 lessons

### Lesson: Kadane's Algorithm (kadane)
- [ ] Real-life example fits the idea and is not misleading.
- [ ] Definition is correct and simple.
- [ ] "Why it exists" gives real uses.
- [ ] Animation captions are correct for every step on the default input.
- [ ] Animation works on a custom input, an empty input, and one item.
- [ ] Highlighted code line matches each step in C, Java, and Python.
- [ ] Code in all languages is correct, readable, and commented.
- [ ] Time and space complexity are correct, with a correct reason.
- [ ] Common mistakes are real mistakes students make.
- [ ] Edge cases have correct expected outputs.
- [ ] 3 to 5 interview patterns, each correct.
- [ ] Practice problems: statements are original, examples are correct (best-stretch, circular-best-sum, best-sum-one-removal).
- [ ] Hint ladders reveal help slowly (direction → pattern → outline).
- [ ] Walkthroughs follow all 10 "Think like a genius" steps.
- [ ] Quiz answers are correct, and each "why" is correct.
- [ ] Five-line summary is accurate.
- [ ] Compare mode (brute force vs Kadane) step counts make sense.
- [ ] Automated tests pass in all languages (npm run check).
- Note to check: the rule "an empty array returns 0" is our stated agreement. Many problem versions promise at least one item instead.

### Lesson: Tree Traversals (tree-traversals)
- [ ] Real-life example fits the idea and is not misleading.
- [ ] Definition is correct and simple.
- [ ] "Why it exists" gives real uses.
- [ ] Animation captions are correct for preorder, inorder, postorder, and level order on the default input.
- [ ] Animation works on a custom input, an empty tree, and one node.
- [ ] Call stack panel matches the recursion at each step.
- [ ] Highlighted code line matches each step in C, Java, and Python.
- [ ] 3D view: rotate, zoom, reset work; every node has a label; 2D fallback looks the same.
- [ ] Code in all languages is correct, readable, and commented.
- [ ] Time and space complexity are correct (O(h) for recursion, O(w) for the queue).
- [ ] Common mistakes and edge cases are correct.
- [ ] Interview patterns are correct.
- [ ] Practice problems: statements are original, examples are correct (tree-height, right-side-view, rebuild-tree).
- [ ] Hint ladders and walkthroughs are correct.
- [ ] Quiz answers are correct.
- [ ] Five-line summary is accurate.
- [ ] Automated tests pass in all languages (npm run check).

---

## Stage 5a lessons (Foundations, part 1)

### Lesson: How to Think About Problems (thinking-about-problems)
- [ ] Real-life example fits the idea and is not misleading.
- [ ] Definition is correct and simple.
- [ ] "Why it exists" gives real uses, with no promises.
- [ ] Animation captions are correct on the default input and on each sample button.
- [ ] Highlighted code line matches each step in C, Java, and Python.
- [ ] Code in all languages is correct, readable, and commented.
- [ ] Complexity values and reasons are correct.
- [ ] Mistakes, edge cases, and patterns are correct.
- [ ] Practice problems (count-above-average, first-repeat, smallest-missing-positive): statements original, examples correct, hints and walkthroughs correct.
- [ ] Quiz answers and explanations are correct.
- [ ] Five-line summary and cheat sheet are accurate.
- [ ] Automated tests pass in all languages (npm run check).

### Lesson: How a Computer Stores Data (how-data-is-stored)
- [ ] Real-life example fits the idea and is not misleading.
- [ ] Definition is correct and simple.
- [ ] "Why it exists" gives real uses, with no promises.
- [ ] Animation captions are correct on the default input and on each sample button.
- [ ] Highlighted code line matches each step in C, Java, and Python.
- [ ] Code in all languages is correct, readable, and commented.
- [ ] Complexity values and reasons are correct.
- [ ] Mistakes, edge cases, and patterns are correct.
- [ ] Practice problems (count-ones, bits-to-flip, total-ones): statements original, examples correct, hints and walkthroughs correct.
- [ ] Quiz answers and explanations are correct.
- [ ] Five-line summary and cheat sheet are accurate.
- [ ] Automated tests pass in all languages (npm run check).

### Lesson: C, Java, and Python Side by Side (syntax-side-by-side)
- [ ] Real-life example fits the idea and is not misleading.
- [ ] Definition is correct and simple.
- [ ] "Why it exists" gives real uses, with no promises.
- [ ] Animation captions are correct on the default input and on each sample button.
- [ ] Highlighted code line matches each step in C, Java, and Python.
- [ ] Code in all languages is correct, readable, and commented.
- [ ] Complexity values and reasons are correct.
- [ ] Mistakes, edge cases, and patterns are correct.
- [ ] Practice problems (count-evens, reverse-list, rotate-right): statements original, examples correct, hints and walkthroughs correct.
- [ ] Quiz answers and explanations are correct.
- [ ] Five-line summary and cheat sheet are accurate.
- [ ] Automated tests pass in all languages (npm run check).

### Lesson: Input and Output (input-output)
- [ ] Real-life example fits the idea and is not misleading.
- [ ] Definition is correct and simple.
- [ ] "Why it exists" gives real uses, with no promises.
- [ ] Animation captions are correct on the default input and on each sample button.
- [ ] Highlighted code line matches each step in C, Java, and Python.
- [ ] Code in all languages is correct, readable, and commented.
- [ ] Complexity values and reasons are correct.
- [ ] Mistakes, edge cases, and patterns are correct.
- [ ] Practice problems (reverse-print, pair-sums, transpose): statements original, examples correct, hints and walkthroughs correct.
- [ ] Quiz answers and explanations are correct.
- [ ] Five-line summary and cheat sheet are accurate.
- [ ] Automated tests pass in all languages (npm run check).
- Note to check (Input and Output): the speed advice (BufferedReader over Scanner, reading all input at once) is general guidance. I did not measure exact speed differences.

---

## Stage 5b lessons (Foundations, part 2)

### Lesson: Loops (loops)
- [ ] Real-life example fits the idea and is not misleading.
- [ ] Definition is correct and simple.
- [ ] "Why it exists" gives real uses, with no promises.
- [ ] Animation captions are correct on the default input and on each sample button.
- [ ] Highlighted code line matches each step in C, Java, and Python.
- [ ] Code in all languages is correct, readable, and commented.
- [ ] Complexity values and reasons are correct.
- [ ] Mistakes, edge cases, and patterns are correct.
- [ ] Practice problems (digit-sum, longest-run, collatz-steps): statements original, examples correct, hints and walkthroughs correct.
- [ ] Quiz answers and explanations are correct.
- [ ] Five-line summary and cheat sheet are accurate.
- [ ] Automated tests pass in all languages (npm run check).

### Lesson: Functions (functions)
- [ ] Real-life example fits the idea and is not misleading.
- [ ] Definition is correct and simple.
- [ ] "Why it exists" gives real uses, with no promises.
- [ ] Animation captions are correct on the default input and on each sample button.
- [ ] Highlighted code line matches each step in C, Java, and Python.
- [ ] Code in all languages is correct, readable, and commented.
- [ ] Complexity values and reasons are correct.
- [ ] Mistakes, edge cases, and patterns are correct.
- [ ] Practice problems (clamp-all, digital-root, next-palindrome): statements original, examples correct, hints and walkthroughs correct.
- [ ] Quiz answers and explanations are correct.
- [ ] Five-line summary and cheat sheet are accurate.
- [ ] Automated tests pass in all languages (npm run check).

### Lesson: Memory: Stack and Heap (memory)
- [ ] Real-life example fits the idea and is not misleading.
- [ ] Definition is correct and simple.
- [ ] "Why it exists" gives real uses, with no promises.
- [ ] Animation captions are correct on the default input and on each sample button.
- [ ] Highlighted code line matches each step in C, Java, and Python.
- [ ] Code in all languages is correct, readable, and commented.
- [ ] Complexity values and reasons are correct.
- [ ] Mistakes, edge cases, and patterns are correct.
- [ ] Practice problems (running-totals, remove-value, doubling-copies): statements original, examples correct, hints and walkthroughs correct.
- [ ] Quiz answers and explanations are correct.
- [ ] Five-line summary and cheat sheet are accurate.
- [ ] Automated tests pass in all languages (npm run check).

### Lesson: Pointers and References (pointers-references)
- [ ] Real-life example fits the idea and is not misleading.
- [ ] Definition is correct and simple.
- [ ] "Why it exists" gives real uses, with no promises.
- [ ] Animation captions are correct on the default input and on each sample button.
- [ ] Highlighted code line matches each step in C, Java, and Python.
- [ ] Code in all languages is correct, readable, and commented.
- [ ] Complexity values and reasons are correct.
- [ ] Mistakes, edge cases, and patterns are correct.
- [ ] Practice problems (min-max, remove-duplicates-sorted, sort-three-colours): statements original, examples correct, hints and walkthroughs correct.
- [ ] Quiz answers and explanations are correct.
- [ ] Five-line summary and cheat sheet are accurate.
- [ ] Automated tests pass in all languages (npm run check).
- Facts checked by computation (not from memory): the Collatz peak from 704511 is 56991483520 and 432 starts below one million overflow an int; the largest gap between palindromes up to the int limit is 110000.

# Build your first BranchLab

This course starts in a fresh folder. The full application is a reference. By the end of these exercises you will have a small interactive model of the first challenge.

## Set up your Mac

Open Terminal with Command+Space, type **Terminal** and press Return. A line ending in `%` is the prompt. Type only the commands that follow. Run one line at a time.

```sh
cd ~/Desktop
mkdir -p BranchLab-Practice
cd BranchLab-Practice
pwd
node --version
open -a "Visual Studio Code" .
```

1. `cd` changes the current directory, another word for folder. `~` means your home folder. The slash separates folders.
2. `mkdir` creates a folder. `-p` lets you use a folder that already exists.
3. `cd BranchLab-Practice` enters that folder. The next commands work there.
4. `pwd` prints the full path. Check it ends in `/Desktop/BranchLab-Practice`.
5. `node` runs JavaScript on your computer. `--version` asks which version is installed. Use version 22 or later.
6. `open` asks macOS to open something. `-a` chooses an application. Quotes keep the app name together. The dot means the current folder. This works even if `code .` is unavailable.

In VS Code click **New File**, type the file name, enter the example and press Command+S to save. Each lesson below uses a new file. Each numbered explanation matches a line in the example. When you run a file, Node starts at the top with a fresh memory.

## 1. Represent a repository

A repository stores a project's history. A commit records a snapshot. A branch gives a name to a commit. Let's represent just the names and the currently selected branch.

Create `lesson-01.js`.

```js
const branches = { main: "c1" }
let current = "main"
console.log("Current branch:", current)
console.log("Current commit:", branches[current])
```

1. `const` declares a name whose value cannot be reassigned. `branches` is our name. `=` assigns a value. The braces create an object, a collection of named entries. `main` is a key and `"c1"` is its text value. The colon pairs them. We use a short fictional commit ID.
2. `let` creates a name we can reassign. The first selected branch is the string `"main"`. Quotation marks mean literal text.
3. `console` provides a way to print output. The dot selects its `log` function. Parentheses call it. The comma separates the label and the value. The output is `Current branch: main`.
4. Square brackets look up an entry using the value of `current`. JavaScript evaluates `branches["main"]` and finds `"c1"`. The output is `Current commit: c1`.

```sh
node lesson-01.js
```

`node` runs the JavaScript file named after it. A successful run prints the two lines and returns to the prompt. If you see `MODULE_NOT_FOUND`, run `pwd` and `ls`. The second command lists the files in the current folder. Check the file name and save it again.

**Predict first.** What happens if you change only `"c1"` to `"c7"`? Run the file again. Only the second output changes because the selected branch keeps its name.

## 2. Create and switch

Create `lesson-02.js`.

```js
const branches = { main: "c1" }
let current = "main"
const name = "dark-mode"
branches[name] = branches[current]
console.log(current, branches)
current = name
console.log(current, branches[current])
```

1. The first branch points at commit c1.
2. The current branch name starts as main.
3. The new name contains a dash, so we keep it in a string.
4. JavaScript reads the right side first. It gets c1 from main. The assignment adds a dark-mode entry with that value on the left. A `const` object can have its entries changed. The variable still refers to the same object.
5. Print the current branch and the whole object. There are two branch names but main is still current.
6. Replace the current name with the value held by `name`. This models switching branches.
7. Print the new name and look up its commit. Expect `dark-mode c1`.

Run `node lesson-02.js`. This runs the second file the same way as the first. In BranchLab, try `git branch dark-mode` and `git switch dark-mode`. The first command creates a name. The second selects it. Neither creates a commit.

## 3. Block duplicate names

Create `lesson-03.js`.

```js
const branches = { main: "c1" }
let current = "main"
function createBranch(name) {
  if (Object.hasOwn(branches, name)) {
    return "That branch already exists."
  }
  branches[name] = branches[current]
  return "Created " + name
}
console.log(createBranch("dark-mode"))
console.log(createBranch("dark-mode"))
```

1. Make the initial branch map.
2. Remember the current branch.
3. `function` defines a reusable operation. `createBranch` names it. `name` is a parameter, a temporary name for the input. The brace starts its body. Defining a function does not run it yet.
4. `if` runs the block only when its condition is true. `Object.hasOwn` asks whether our object already contains this key. The final brace begins the conditional block.
5. `return` stops this function immediately and sends the message back to its caller. This prevents overwriting an existing branch.
6. This brace finishes the conditional block.
7. Copy the current commit ID into the new entry.
8. Return a success message. `+` joins two strings. The space after Created separates the words.
9. Finish the function definition.
10. Evaluate the inside call first. It creates the branch. The outside call prints `Created dark-mode`.
11. The second call sees the existing key and prints `That branch already exists.`

Run `node lesson-03.js`. Change the second call to use `"docs"` and predict the result before running again.

## 4. Make a commit

Create `lesson-04.js`. This exercise keeps track of a commit's parent, the previous snapshot it came from. The full version also stores files.

```js
const commits = [{ id: "c1", parent: null }]
const branches = { main: "c1", "dark-mode": "c1" }
let current = "dark-mode"
function commit(message) {
  const id = "c" + (commits.length + 1)
  const parent = branches[current]
  commits.push({ id, parent, message })
  branches[current] = id
}
commit("Light text")
console.log(branches)
console.log(commits)
```

1. Square brackets around values make an array, an ordered list. Its first entry is an object. `null` means the initial commit has no parent.
2. Two branch names share the same starting ID. A comma separates object entries.
3. Select dark-mode.
4. Define a function that accepts the commit description.
5. `.length` counts entries. Parentheses make JavaScript add the numbers first. Joining `"c"` with 2 gives `"c2"`.
6. Save the ID that the current branch points to before moving it.
7. `push` appends an item to an array. `{ id, parent, message }` is short for `{ id: id, parent: parent, message: message }`.
8. Move only the currently selected branch to the new commit.
9. Finish the function.
10. Run the function with a message.
11. Print the branch map. main stays at c1 and dark-mode advances to c2.
12. Print both snapshots. Look for c1 as the second commit's parent.

Run `node lesson-04.js`. Add another call to `commit` above the first print. The new snapshot's parent will be c2.

## 5. Read a command from a browser

Create `lesson-05.html`. HTML describes a page. JavaScript inside a `script` element makes the page respond to actions.

```html
<!doctype html>
<html lang="en">
<title>My BranchLab</title>
<h1>BranchLab</h1>
<input id="command" aria-label="Practice command">
<button id="run">Run</button>
<pre id="output"></pre>
<script>
  const branches = { main: "c1" }
  let current = "main"
  const input = document.getElementById("command")
  const output = document.getElementById("output")
  document.getElementById("run").onclick = function () {
    const words = input.value.trim().split(/\s+/)
    const name = words[2]
    if (words[0] !== "git" || words.length !== 3) {
      output.textContent = "Try git branch dark-mode"
      return
    }
    if (words[1] === "branch" && !Object.hasOwn(branches, name) && name !== "__proto__") {
      branches[name] = branches[current]
    } else if (words[1] === "switch" && Object.hasOwn(branches, name)) {
      current = name
    } else {
      output.textContent = "Check the command or branch name."
      return
    }
    output.textContent = current + " → " + branches[current]
  }
</script>
</html>
```

1. Ask the browser to use modern HTML rules.
2. Begin the page and identify its language as English.
3. Name the browser tab.
4. Show the main heading. A slash closes an element.
5. Create a typing field with an ID so our code can find it. The accessible label gives it a name for assistive technology.
6. Add a clickable Run button.
7. Reserve space for output. `pre` preserves spaces and line breaks.
8. Begin JavaScript.
9. Create the branch map from Lesson 1.
10. Select main.
11. `document` represents the page. Look up the input by its ID and remember it.
12. Remember the output element too.
13. Find the button and store a function in its click handler. The browser calls it when you click.
14. Read the typed text. `trim` removes surrounding spaces. `split` breaks it into words. The pattern `/\s+/` means one or more whitespace characters.
15. Get the third word. Array positions start at zero.
16. `!==` means different from. `||` means either test is enough. Reject commands whose first word differs from git or whose length differs from three words.
17. `textContent` displays a message as plain text.
18. Stop handling the click.
19. End the input check.
20. `===` compares values. `&&` requires each test to pass. `!` reverses a true or false value. Allow branch creation for a new name and exclude the special JavaScript property `__proto__`.
21. Point the new name at the current commit.
22. If creation did not run, try switching. Only accept existing branch names.
23. Change the current branch.
24. The `else` block handles the remaining cases.
25. Show a helpful error.
26. Finish this click without changing the display again.
27. End the decision.
28. Show the selected name and the commit it points to.
29. Finish the click handler.
30. End JavaScript.
31. Close the page.

Run `open lesson-05.html` in Terminal. `open` launches the file in your default browser. Enter `git branch dark-mode` in the webpage and click Run. Expect `main → c1`. Enter `git switch dark-mode` and click Run again. Expect `dark-mode → c1`.

**Check yourself.** Why do the commands show the same commit ID? Creating a branch copies the pointer. Switching chooses which pointer will move on the next commit. Neither command saves a new snapshot.

Continue with [the source guide](SOURCE.md).

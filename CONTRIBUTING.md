# Contributing to BranchLab

Try a lesson before choosing what to change. If a command gives a surprising result, open an issue with the lesson name, exact simulated commands, expected outcome and actual outcome. Include your browser and operating system for layout issues. Please use fictional data.

## Make a change

1. Fork the repository on GitHub. A fork is your own copy.
2. Clone your fork. In the command below, replace YOUR-LOGIN with your GitHub username.
3. Create a branch for one improvement.

```sh
git clone https://github.com/YOUR-LOGIN/BranchLab.git
cd BranchLab
git switch -c improve-hints
npm test
npm start
```

`git clone` downloads your fork. `cd` enters its folder. `git switch -c` creates and selects the new branch. `npm test` runs the tests. `npm start` serves the app on your computer. Visit http://127.0.0.1:4173/ and press Control+C in the terminal when finished.

## Add a challenge

Open `src/lessons.js`. Each lesson has a title, difficulty, description, optional setup commands, tasks and a takeaway. Each task contains the visible instruction, a hint command and a function that checks the repository. The function receives the current state and the starting state. Check the outcome so equivalent commands also work.

Append new challenges to preserve stored lesson numbers. Use fictional examples, keep commands supported by the simulator and avoid raw HTML in lesson text. Run `npm test`. The test suite plays the hint commands, checks that the start is unsolved and verifies each goal. Include a test for a tempting wrong answer. Try the lesson on a narrow screen and with keyboard navigation.

Other useful projects include multilingual lessons, an accessible text view of graph edges and file-by-file diffs. Discuss substantial changes in an issue first so other contributors can help refine the design.

## Propose your changes

```sh
git status
git add src/lessons.js test/git.test.js
git diff --staged
git commit -m "Teach a new branch exercise"
git push -u origin improve-hints
```

`git status` shows changes. `git add` selects files for the commit, so adjust those paths to your work. `git diff --staged` shows the selected edits. Review them for private information. `git commit` saves the edits with a short description. `git push -u` uploads the branch to your fork and remembers the remote branch.

Open a pull request against main. Explain what a learner can now do, what you tested and how to reproduce the change. Include screenshots for visual changes. Be respectful and patient with first-time contributors.
